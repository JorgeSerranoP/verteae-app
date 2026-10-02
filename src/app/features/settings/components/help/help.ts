import { ChangeDetectionStrategy, Component } from '@angular/core';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';
import { LEGAL_URLS } from '../../../../shared/constants/legal-urls.constants';
import { SettingsLinkRow } from '../link-row/link-row';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-help',
  imports: [SettingsLinkRow],
  templateUrl: './help.html',
})
export class SettingsHelp {
  protected readonly routes = APP_ROUTES;
  protected readonly legalUrls = LEGAL_URLS;
}
