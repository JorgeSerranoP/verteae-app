import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-subpage-shell',
  imports: [RouterLink],
  templateUrl: './subpage-shell.html',
})
export class SettingsSubpageShell {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();

  protected readonly routes = APP_ROUTES;
}
