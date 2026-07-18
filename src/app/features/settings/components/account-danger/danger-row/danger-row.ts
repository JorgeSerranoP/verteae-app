import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { AppButton } from '../../../../../shared/components/button/button';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-danger-row',
  imports: [AppButton],
  templateUrl: './danger-row.html',
})
export class SettingsDangerRow {
  readonly label = input.required<string>();
  readonly triggerLabel = input.required<string>();
  readonly confirmationText = input.required<string>();
  readonly confirmLabel = input.required<string>();

  readonly confirmed = output<void>();

  protected readonly confirming = signal(false);

  protected request(): void {
    this.confirming.set(true);
  }

  protected cancel(): void {
    this.confirming.set(false);
  }

  protected confirm(): void {
    this.confirmed.emit();
    this.confirming.set(false);
  }
}
