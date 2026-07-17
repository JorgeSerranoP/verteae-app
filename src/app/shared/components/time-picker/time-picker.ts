import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TIME_PICKER_MINUTE_STEP } from '../../constants/time.constants';
import { focusFirstElement, handleDialogKeydown } from '../../utils/dialog.utils';

@Component({
  selector: 'app-time-picker',
  templateUrl: './time-picker.html',
})
export class TimePicker {
  readonly time = input.required<string>();
  readonly timeChange = output<string>();

  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');
  private readonly triggerBtn = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');

  protected readonly isOpen = signal(false);

  private savedFocus: HTMLElement | null = null;
  private readonly onDocumentKeydown = (event: KeyboardEvent) => this.handleKeydown(event);

  protected readonly hours = computed(() => parseInt(this.time().split(':')[0] ?? '0', 10));
  protected readonly minutes = computed(() => parseInt(this.time().split(':')[1] ?? '0', 10));
  protected readonly triggerLabel = computed(
    () => `Hora del recordatorio, ${this.pad(this.hours())}:${this.pad(this.minutes())}`,
  );
  protected readonly liveTimeLabel = computed(
    () => `Hora seleccionada: ${this.pad(this.hours())}:${this.pad(this.minutes())}`,
  );

  constructor() {
    effect((onCleanup) => {
      if (!this.isOpen()) return;

      document.addEventListener('keydown', this.onDocumentKeydown);
      onCleanup(() => document.removeEventListener('keydown', this.onDocumentKeydown));
    });

    effect(() => {
      if (!this.isOpen()) return;

      queueMicrotask(() => {
        const panel = this.dialogPanel()?.nativeElement;
        if (panel) focusFirstElement(panel);
      });
    });
  }

  protected open(): void {
    this.savedFocus = document.activeElement as HTMLElement | null;
    this.isOpen.set(true);
  }

  protected close(): void {
    this.isOpen.set(false);
    queueMicrotask(() => {
      const restore = this.savedFocus ?? this.triggerBtn()?.nativeElement;
      restore?.focus();
      this.savedFocus = null;
    });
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

  private handleKeydown(event: KeyboardEvent): void {
    const panel = this.dialogPanel()?.nativeElement;
    if (!panel) return;

    handleDialogKeydown(event, panel, () => this.close());
  }

  private emit(h: number, m: number): void {
    this.timeChange.emit(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
  }
}
