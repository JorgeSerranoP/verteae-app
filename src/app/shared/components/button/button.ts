import { Component, input, ChangeDetectionStrategy } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-button',
  templateUrl: './button.html',
})
export class AppButton {
  readonly variant = input<ButtonVariant>('primary');
  readonly disabled = input<boolean>(false);
  readonly type = input<'button' | 'submit'>('button');
}
