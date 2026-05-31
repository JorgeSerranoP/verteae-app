import { Component, computed, effect, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { SwUpdate } from '@angular/service-worker';
import { NavBar } from './shared/components/nav-bar/nav-bar';
import { ProgressService } from './shared/services/progress.service';
import { SettingsService } from './shared/services/settings.service';
import { SupabaseService } from './shared/services/supabase.service';
import { UserService } from './shared/services/user.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBar],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly progress = inject(ProgressService);
  private readonly settings = inject(SettingsService);
  private readonly supabase = inject(SupabaseService);
  private readonly user = inject(UserService);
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
    this.supabase
      .signInAnonymously()
      .then(() => Promise.all([this.supabase.loadCompletedDates(), this.supabase.loadProfile()]))
      .then(([dates, profile]) => {
        this.progress.mergeCompletedDates(dates);
        if (profile) this.user.hydrate(profile);
      })
      .catch(() => undefined);

    effect(() => {
      document.documentElement.classList.toggle('dark', this.settings.darkMode());
    });
    effect(() => {
      document.documentElement.classList.toggle(
        'reduce-animations',
        this.settings.reduceAnimations(),
      );
    });

    this.swUpdate?.versionUpdates
      .pipe(filter((e) => e.type === 'VERSION_READY'))
      .subscribe(() => window.location.reload());
  }
}
