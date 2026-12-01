import {
  ApplicationConfig,
  ErrorHandler,
  inject,
  Injector,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';

import { routes } from './app.routes';
import { TAB_PATHS } from './shared/constants/nav-tabs.constants';
import { SETTINGS_DEEP_PATHS } from './features/settings/settings.routes';
import { GlobalErrorHandler } from './shared/error/global-error-handler';
import { LoggerService } from './shared/services/logger.service';
import { NotificationService } from './shared/services/notification.service';
import { PosthogService } from './shared/services/posthog.service';
import { ProgressService } from './shared/services/progress.service';
import { SupabaseService } from './shared/services/supabase.service';
import { UserService } from './shared/services/user.service';
import { shouldReduceMotion } from './shared/utils/media-preference.utils';

const TAB_ORDER: Record<string, number> = Object.fromEntries(TAB_PATHS.map((p, i) => [p, i]));

const getTabPath = (root: import('@angular/router').ActivatedRouteSnapshot): string =>
  root.firstChild?.url[0]?.path ?? '';

const getFullPath = (root: import('@angular/router').ActivatedRouteSnapshot): string =>
  root.firstChild?.url.map((s) => s.path).join('/') ?? '';

const CLOUD_SYNC_ERROR =
  'No se pudo sincronizar con la nube. Tus datos locales siguen disponibles.';

const PARTIAL_LOAD_ERROR =
  'No se pudieron cargar algunos datos de la nube. Tus datos locales siguen disponibles.';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    provideAppInitializer(async () => {
      const supabase = inject(SupabaseService);
      const progress = inject(ProgressService);
      const user = inject(UserService);
      const logger = inject(LoggerService);
      const notifications = inject(NotificationService);
      const posthog = inject(PosthogService);
      // inject() is invalid after the first await in this initializer.
      const injector = inject(Injector);

      try {
        // Lazy anon (ARCH-07): reuse persisted session only. First cloud write
        // creates an anonymous user via SupabaseService.ensureAnonymousSession().
        const session = await supabase.getSession();
        if (!session) return;

        const [datesResult, sessionsResult, profileResult] = await Promise.all([
          supabase.loadCompletedDates(),
          supabase.loadSessionDurations(),
          supabase.loadProfile(),
        ]);

        const loadErrors = [datesResult.error, sessionsResult.error, profileResult.error].filter(
          (error) => error !== null,
        );
        const rememberedUserId = supabase.rememberedUserId();
        const switchedAccount = rememberedUserId !== null && rememberedUserId !== session.user.id;

        if (switchedAccount) {
          if (loadErrors.length > 0) {
            logger.error('Account switch load failed', loadErrors);
            notifications.error(PARTIAL_LOAD_ERROR);
            return;
          }

          progress.replaceFromCloud(datesResult.data, sessionsResult.data);
          user.replaceFromProfile(profileResult.data);
          // Keep the routine catalog out of the initial bundle. It is only
          // needed when a persisted session belongs to a different account.
          const { RoutineService } = await import('./shared/services/routine.service');
          injector.get(RoutineService).applyRecommendation();
          await posthog.resetIdentity();
        } else {
          progress.mergeCompletedDates(datesResult.data);
          progress.mergeSessionDurations(sessionsResult.data);
          if (profileResult.data) user.hydrate(profileResult.data);

          if (loadErrors.length > 0) {
            logger.error('Partial bootstrap load failed', loadErrors);
            notifications.error(PARTIAL_LOAD_ERROR);
          }
        }

        supabase.commitRememberedUserId(session.user.id);
        if (session.user.is_anonymous === false) {
          posthog.syncSession(session);
        }
      } catch (error) {
        logger.error('Bootstrap failed', error);
        notifications.error(CLOUD_SYNC_ERROR);
      }
    }),
    provideRouter(
      routes,
      withViewTransitions({
        onViewTransitionCreated: ({ transition, from, to }) => {
          if (shouldReduceMotion()) {
            transition.skipTransition();
            return;
          }

          const toFull = getFullPath(to);

          if (toFull === 'routine/session') {
            transition.types.add('session-open');
            return;
          }

          if (
            toFull.startsWith('routine/') ||
            (SETTINGS_DEEP_PATHS as readonly string[]).includes(toFull)
          ) {
            transition.types.add('slide-up');
            return;
          }

          const fromIndex = TAB_ORDER[getTabPath(from)] ?? -1;
          const toIndex = TAB_ORDER[getTabPath(to)] ?? -1;

          if (fromIndex !== -1 && toIndex !== -1) {
            transition.types.add(toIndex > fromIndex ? 'slide-right' : 'slide-left');
          } else {
            transition.types.add('slide-right');
          }
        },
      }),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withPreloading(PreloadAllModules),
    ),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
