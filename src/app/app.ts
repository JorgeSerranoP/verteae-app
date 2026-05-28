import { Component, computed, effect, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { NavBar } from './shared/components/nav-bar/nav-bar';
import { SettingsService } from './shared/services/settings.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBar],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly settings = inject(SettingsService);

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
    effect(() => {
      document.documentElement.classList.toggle('dark', this.settings.darkMode());
    });
    effect(() => {
      document.documentElement.classList.toggle(
        'reduce-animations',
        this.settings.reduceAnimations(),
      );
    });
  }
}
