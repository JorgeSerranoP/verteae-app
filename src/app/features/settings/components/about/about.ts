import { Component, inject, ChangeDetectionStrategy } from '@angular/core';

import { APP_VERSION } from '../../../../shared/constants/version';
import { InstallService } from '../../../../shared/services/install.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-about',
  templateUrl: './about.html',
})
export class SettingsAbout {
  protected readonly version = APP_VERSION;
  protected readonly install = inject(InstallService);

  protected async onInstallClick(): Promise<void> {
    await this.install.handleInstallAction();
  }
}
