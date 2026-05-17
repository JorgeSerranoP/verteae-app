import { Component, inject } from '@angular/core';
import { Toggle } from '../../../../shared/components/toggle/toggle';
import { SettingsService } from '../../../../shared/services/settings.service';
import { ThemeService } from '../../../../shared/services/theme.service';

@Component({
  selector: 'app-settings-appearance',
  imports: [Toggle],
  templateUrl: './appearance.html',
})
export class SettingsAppearance {
  protected readonly settings = inject(SettingsService);
  protected readonly theme = inject(ThemeService);

  protected applyDarkMode(enabled: boolean): void {
    this.theme.apply(enabled);
  }
}
