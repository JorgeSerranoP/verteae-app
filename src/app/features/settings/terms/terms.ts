import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-terms',
  imports: [RouterLink, SettingsSubpageShell],
  templateUrl: './terms.html',
})
export class SettingsTerms {
  protected readonly routes = APP_ROUTES;
}
