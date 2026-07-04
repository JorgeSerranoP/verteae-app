import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type ButtonVariant } from '../button/button';

@Component({
  selector: 'app-button-link',
  imports: [RouterLink],
  templateUrl: './button-link.html',
})
export class AppButtonLink {
  readonly variant = input<ButtonVariant>('primary');
  readonly link = input.required<string | readonly string[]>();
}
