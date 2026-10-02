import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LEGAL_URLS } from '../../../../shared/constants/legal-urls.constants';
import { SettingsLinkRow } from '../link-row/link-row';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-legal',
  imports: [SettingsLinkRow],
  templateUrl: './legal.html',
})
export class SettingsLegal {
  protected readonly legalUrls = LEGAL_URLS;
}
