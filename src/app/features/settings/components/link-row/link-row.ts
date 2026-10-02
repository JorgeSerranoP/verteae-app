import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-link-row',
  imports: [RouterLink],
  templateUrl: './link-row.html',
})
export class SettingsLinkRow {
  readonly label = input.required<string>();
  /** In-app route. Mutually exclusive with `href`. */
  readonly routerLink = input<string | readonly string[]>();
  /** External URL. Opens in a new tab. Mutually exclusive with `routerLink`. */
  readonly href = input<string>();
  readonly borderTop = input<boolean>(false);
}
