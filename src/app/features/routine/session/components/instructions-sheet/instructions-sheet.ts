import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Exercise } from '../../../../../shared/models/exercise.model';
import { AppButton } from '../../../../../shared/components/button/button';
import {
  focusFirstElement,
  handleDialogKeydown,
} from '../../../../../shared/utils/dialog.utils';

@Component({
  selector: 'app-routine-session-instructions-sheet',
  imports: [AppButton],
  templateUrl: './instructions-sheet.html',
})
export class RoutineSessionInstructionsSheet {
  readonly exercise = input<Exercise | null>(null);
  readonly open = input<boolean>(false);

  readonly closed = output<void>();

  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');

  private savedFocus: HTMLElement | null = null;
  private wasOpen = false;
  private readonly onDocumentKeydown = (event: KeyboardEvent) => this.handleKeydown(event);

  protected readonly initials = computed(() => {
    const name = this.exercise()?.name ?? '';
    return name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  });

  protected readonly typeLabel = computed(() => {
    const ex = this.exercise();
    if (!ex) return '';
    return ex.type === 'duration' ? `${ex.durationSeconds} segundos` : `${ex.reps} repeticiones`;
  });

  constructor() {
    effect((onCleanup) => {
      if (!this.open()) return;

      document.addEventListener('keydown', this.onDocumentKeydown);
      onCleanup(() => document.removeEventListener('keydown', this.onDocumentKeydown));
    });

    effect(() => {
      const isOpen = this.open();

      if (isOpen && !this.wasOpen) {
        this.savedFocus = document.activeElement as HTMLElement | null;
        queueMicrotask(() => {
          const panel = this.dialogPanel()?.nativeElement;
          if (panel) focusFirstElement(panel);
        });
      } else if (!isOpen && this.wasOpen) {
        queueMicrotask(() => {
          this.savedFocus?.focus();
          this.savedFocus = null;
        });
      }

      this.wasOpen = isOpen;
    });
  }

  protected close(): void {
    this.closed.emit();
  }

  private handleKeydown(event: KeyboardEvent): void {
    const panel = this.dialogPanel()?.nativeElement;
    if (!panel) return;

    handleDialogKeydown(event, panel, () => this.close());
  }
}
