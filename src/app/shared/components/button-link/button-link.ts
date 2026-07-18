import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type ButtonVariant } from '../button/button';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-button-link',
  imports: [RouterLink],
  templateUrl: './button-link.html',
})
export class AppButtonLink {
  readonly variant = input<ButtonVariant>('primary');
  readonly link = input.required<string | readonly string[]>();
}
