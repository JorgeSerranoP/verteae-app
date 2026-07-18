import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-link-row',
  imports: [RouterLink],
  templateUrl: './link-row.html',
})
export class SettingsLinkRow {
  readonly label = input.required<string>();
  readonly routerLink = input.required<string | readonly string[]>();
  readonly borderTop = input<boolean>(false);
}
