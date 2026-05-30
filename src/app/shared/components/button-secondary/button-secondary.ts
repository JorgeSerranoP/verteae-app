import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-button-secondary',
  templateUrl: './button-secondary.html',
})
export class AppButtonSecondary {
  readonly label = input.required<string>();
  readonly disabled = input<boolean>(false);

  readonly clicked = output<void>();
}
