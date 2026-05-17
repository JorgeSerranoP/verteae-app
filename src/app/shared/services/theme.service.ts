import { Injectable, inject } from '@angular/core';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly settings = inject(SettingsService);

  apply(enabled: boolean): void {
    const doChange = () => {
      this.settings.setDarkMode(enabled);
      document.documentElement.classList.toggle('dark', enabled);
    };

    if (!document.startViewTransition || this.settings.reduceAnimations()) {
      doChange();
      return;
    }

    document.startViewTransition(doChange);
  }
}
