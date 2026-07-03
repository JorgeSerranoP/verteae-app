import { effect, Injectable, inject } from '@angular/core';
import { THEME_COLOR_DARK, THEME_COLOR_LIGHT } from '../constants/theme-colors.constants';
import { prefersReducedMotion } from '../utils/media-preference.utils';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly settings = inject(SettingsService);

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

    effect(() => {
      const color = this.settings.darkMode() ? THEME_COLOR_DARK : THEME_COLOR_LIGHT;
      document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
        meta.content = color;
      });
    });
  }

  apply(enabled: boolean): void {
    const root = document.documentElement;
    const transitionClass = enabled ? 'theme-transition-to-dark' : 'theme-transition-to-light';
    const doChange = () => {
      this.settings.setDarkMode(enabled);
      root.classList.toggle('dark', enabled);
    };

    if (
      !document.startViewTransition ||
      this.settings.reduceAnimations() ||
      prefersReducedMotion()
    ) {
      doChange();
      return;
    }

    // Remove nav-bar from named captures so it's swept by the root S-curve
    // instead of animating as an independent pseudo-element with wrong coordinates.
    const navEl = document.querySelector<HTMLElement>('nav');
    if (navEl) navEl.style.removeProperty('view-transition-name');

    root.classList.remove('theme-transition-to-dark', 'theme-transition-to-light');
    root.classList.add(transitionClass);

    const vt = document.startViewTransition(doChange);
    vt.finished.finally(() => {
      root.classList.remove(transitionClass);
      if (navEl) navEl.style.setProperty('view-transition-name', 'nav-bar');
    });
  }
}
