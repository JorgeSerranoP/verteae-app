import { Component } from '@angular/core';

import { APP_VERSION } from '../../../../shared/constants/version';

@Component({
  selector: 'app-settings-about',
  templateUrl: './about.html',
})
export class SettingsAbout {
  protected readonly version = APP_VERSION;
}
