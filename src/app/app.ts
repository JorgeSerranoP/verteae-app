import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, tap } from 'rxjs';
import { AnalyticsConsentSheet } from './shared/components/analytics-consent-sheet/analytics-consent-sheet';
import { InstallSheet } from './shared/components/install-sheet/install-sheet';
import { NavBar } from './shared/components/nav-bar/nav-bar';
import { ToastHost } from './shared/components/toast-host/toast-host';
import { UpdateSheet } from './shared/components/update-sheet/update-sheet';
import { APP_ROUTES } from './shared/constants/app-routes.constants';
import { InstallService } from './shared/services/install.service';
import { PosthogService } from './shared/services/posthog.service';
import { SeoService } from './shared/services/seo.service';
import { ThemeService } from './shared/services/theme.service';
import { UpdateService } from './shared/services/update.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, NavBar, ToastHost, UpdateSheet, InstallSheet, AnalyticsConsentSheet],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly install = inject(InstallService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  /** Skip focus move on the first NavigationEnd (initial load / redirect). */
  private skipNextFocus = true;

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => (e as NavigationEnd).urlAfterRedirects),
      tap((url) => {
        this.install.consumePendingNudge(url);
        this.moveFocusAfterNavigation();
      }),
    ),
    { initialValue: this.router.url },
  );

  protected readonly showNav = computed(() => {
    const url = this.currentUrl();
    return !url.startsWith(APP_ROUTES.onboarding) && !url.startsWith(`${APP_ROUTES.routine}/`);
  });

  constructor() {
    inject(SeoService);
    inject(ThemeService);
    inject(UpdateService);
    inject(InstallService);
    inject(PosthogService);
  }

  private moveFocusAfterNavigation(): void {
    if (this.skipNextFocus) {
      this.skipNextFocus = false;
      return;
    }

    afterNextRender(
      () => {
        const main = this.document.getElementById('main-content');
        if (!main) {
          return;
        }

        const heading = main.querySelector<HTMLElement>('h1');
        const target = heading ?? main;
        if (heading) {
          heading.tabIndex = -1;
        }
        target.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }
}
