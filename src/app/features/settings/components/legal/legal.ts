import { Component } from '@angular/core';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';
import { SettingsLinkRow } from '../link-row/link-row';

@Component({
  selector: 'app-settings-legal',
  imports: [SettingsLinkRow],
  templateUrl: './legal.html',
})
export class SettingsLegal {
  protected readonly routes = APP_ROUTES;
}
