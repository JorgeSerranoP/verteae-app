import { Component, computed, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { TIME_PICKER_MINUTE_STEP } from '../../constants/time.constants';
import { AppButton } from '../button/button';
import { AppSheet, SheetActionsSlot, SheetTitleSlot } from '../sheet/sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-time-picker',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetActionsSlot],
  templateUrl: './time-picker.html',
})
export class TimePicker {
  readonly time = input.required<string>();
  readonly timeChange = output<string>();

  protected readonly isOpen = signal(false);

  protected readonly hours = computed(() => parseInt(this.time().split(':')[0] ?? '0', 10));
  protected readonly minutes = computed(() => parseInt(this.time().split(':')[1] ?? '0', 10));
  protected readonly triggerLabel = computed(
    () => `Hora del recordatorio, ${this.pad(this.hours())}:${this.pad(this.minutes())}`,
  );
  protected readonly liveTimeLabel = computed(
    () => `Hora seleccionada: ${this.pad(this.hours())}:${this.pad(this.minutes())}`,
  );

  protected open(): void {
    this.isOpen.set(true);
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected incrementHour(): void {
    this.emit((this.hours() + 1) % 24, this.minutes());
  }

  protected decrementHour(): void {
    this.emit((this.hours() + 23) % 24, this.minutes());
  }

  protected incrementMinute(): void {
    this.emit(this.hours(), (this.minutes() + TIME_PICKER_MINUTE_STEP) % 60);
  }

  protected decrementMinute(): void {
    this.emit(this.hours(), (this.minutes() + (60 - TIME_PICKER_MINUTE_STEP)) % 60);
  }

  protected pad(n: number): string {
    return n.toString().padStart(2, '0');
  }

  private emit(h: number, m: number): void {
    this.timeChange.emit(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  }
}
