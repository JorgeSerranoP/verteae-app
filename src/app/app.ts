import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, tap } from 'rxjs';
import { InstallSheet } from './shared/components/install-sheet/install-sheet';
import { NavBar } from './shared/components/nav-bar/nav-bar';
import { ToastHost } from './shared/components/toast-host/toast-host';
import { UpdateSheet } from './shared/components/update-sheet/update-sheet';
import { InstallService } from './shared/services/install.service';
import { SeoService } from './shared/services/seo.service';
import { ThemeService } from './shared/services/theme.service';
import { UpdateService } from './shared/services/update.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBar, ToastHost, UpdateSheet, InstallSheet],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly install = inject(InstallService);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => (e as NavigationEnd).urlAfterRedirects),
      tap((url) => this.install.consumePendingNudge(url)),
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
    inject(UpdateService);
    inject(InstallService);
  }
}
