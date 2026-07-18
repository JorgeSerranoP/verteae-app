import { Component, ChangeDetectionStrategy } from '@angular/core';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';
import { SettingsLinkRow } from '../link-row/link-row';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-help',
  imports: [SettingsLinkRow],
  templateUrl: './help.html',
})
export class SettingsHelp {
  protected readonly routes = APP_ROUTES;
}
