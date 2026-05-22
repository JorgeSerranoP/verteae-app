import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-settings-danger-row',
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
