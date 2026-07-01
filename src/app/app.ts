import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { SwUpdate } from '@angular/service-worker';
import { NavBar } from './shared/components/nav-bar/nav-bar';
import { ToastHost } from './shared/components/toast-host/toast-host';
import { SeoService } from './shared/services/seo.service';
import { SettingsService } from './shared/services/settings.service';
import { ThemeService } from './shared/services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBar, ToastHost],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly settings = inject(SettingsService);
  private readonly swUpdate = inject(SwUpdate, { optional: true });

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => (e as NavigationEnd).urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly showNav = computed(
    () =>
      !this.currentUrl().startsWith('/onboarding') &&
      !this.currentUrl().startsWith('/routine/session'),
  );

  constructor() {
    inject(SeoService);
    inject(ThemeService);

    this.swUpdate?.versionUpdates
      .pipe(filter((e) => e.type === 'VERSION_READY'))
      .subscribe(() => window.location.reload());
  }
}
