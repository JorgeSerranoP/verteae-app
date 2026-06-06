import { Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-time-picker',
  templateUrl: './time-picker.html',
})
export class TimePicker {
  readonly time = input.required<string>();
  readonly timeChange = output<string>();

  protected readonly isOpen = signal(false);

  protected readonly hours = computed(() => parseInt(this.time().split(':')[0], 10));
  protected readonly minutes = computed(() => parseInt(this.time().split(':')[1], 10));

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
    this.emit(this.hours(), (this.minutes() + 5) % 60);
  }

  protected decrementMinute(): void {
    this.emit(this.hours(), (this.minutes() + 55) % 60);
  }

  protected pad(n: number): string {
    return n.toString().padStart(2, '0');
  }

  private emit(h: number, m: number): void {
    this.timeChange.emit(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  }
}
