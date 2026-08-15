import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-option-card',
  templateUrl: './option-card.html',
})
export class OptionCard {
  readonly label = input.required<string>();
  readonly description = input<string>('');
  readonly badge = input<string>('');
  readonly selected = input.required<boolean>();
  /** Surface fill without shadow — for cards sitting on `bg-card` (sheets). */
  readonly flush = input(false);

  readonly optionSelect = output<void>();
}
