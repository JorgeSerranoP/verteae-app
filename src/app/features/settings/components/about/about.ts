import { Component, inject } from '@angular/core';

import { APP_VERSION } from '../../../../shared/constants/version';
import { InstallService } from '../../../../shared/services/install.service';

@Component({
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
