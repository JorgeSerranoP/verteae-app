import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';

import { routes, TAB_PATHS } from './app.routes';
import { ProgressService } from './shared/services/progress.service';
import { SupabaseService } from './shared/services/supabase.service';
import { UserService } from './shared/services/user.service';

const TAB_ORDER: Record<string, number> = Object.fromEntries(TAB_PATHS.map((p, i) => [p, i]));

const getTabPath = (root: import('@angular/router').ActivatedRouteSnapshot): string =>
  root.firstChild?.url[0]?.path ?? '';

const getFullPath = (root: import('@angular/router').ActivatedRouteSnapshot): string =>
  root.firstChild?.url.map((s) => s.path).join('/') ?? '';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(() => {
      const supabase = inject(SupabaseService);
      const progress = inject(ProgressService);
      const user = inject(UserService);
      return supabase
        .signInAnonymously()
        .then(() =>
          Promise.all([
            supabase.loadCompletedDates(),
            supabase.loadSessionDurations(),
            supabase.loadProfile(),
          ]),
        )
        .then(([dates, sessions, profile]) => {
          progress.mergeCompletedDates(dates);
          progress.mergeSessionDurations(sessions);
          if (profile) user.hydrate(profile);
        })
        .catch(() => undefined);
    }),
    provideRouter(
      routes,
      withViewTransitions({
        onViewTransitionCreated: ({ transition, from, to }) => {
          if (document.documentElement.classList.contains('reduce-animations')) {
            transition.skipTransition();
            return;
          }

          const toFull = getFullPath(to);

          if (
            toFull === 'routine/session' ||
            toFull === 'settings/account' ||
            toFull === 'settings/feedback' ||
            toFull === 'settings/contact' ||
            toFull === 'settings/faq' ||
            toFull === 'settings/privacy' ||
            toFull === 'settings/terms'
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
    ),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
