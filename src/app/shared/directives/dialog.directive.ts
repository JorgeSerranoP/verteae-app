import { Directive, effect, ElementRef, inject, input, output } from '@angular/core';
import { focusFirstElement, handleDialogKeydown } from '../utils/dialog.utils';

/**
 * Focus trap + Escape + restore focus for modal / bottom-sheet panels.
 * Bind on the element with `role="dialog"` (the panel, not the backdrop overlay).
 *
 * @example
 * ```html
 * <div
 *   role="dialog"
 *   aria-modal="true"
 *   aria-labelledby="title-id"
 *   [appDialog]="isOpen()"
 *   (appDialogClosed)="close()"
 * >
 * ```
 */
@Directive({
  selector: '[appDialog]',
})
export class AppDialog {
  /** Whether the dialog panel is open. */
  readonly open = input.required<boolean>({ alias: 'appDialog' });
  /** Emitted on Escape (caller should set open to false). */
  readonly closed = output<void>({ alias: 'appDialogClosed' });

  private readonly el = inject(ElementRef<HTMLElement>);
  private savedFocus: HTMLElement | null = null;
  private wasOpen = false;

  constructor() {
    effect((onCleanup) => {
      if (!this.open()) return;

      const onKeydown = (event: KeyboardEvent) => {
        handleDialogKeydown(event, this.el.nativeElement, () => this.closed.emit());
      };
      document.addEventListener('keydown', onKeydown);
      onCleanup(() => document.removeEventListener('keydown', onKeydown));
    });

    effect(() => {
      const isOpen = this.open();

      if (isOpen && !this.wasOpen) {
        this.savedFocus = document.activeElement as HTMLElement | null;
        queueMicrotask(() => focusFirstElement(this.el.nativeElement));
      } else if (!isOpen && this.wasOpen) {
        queueMicrotask(() => {
          this.savedFocus?.focus();
          this.savedFocus = null;
        });
      }

      this.wasOpen = isOpen;
    });
  }
}
