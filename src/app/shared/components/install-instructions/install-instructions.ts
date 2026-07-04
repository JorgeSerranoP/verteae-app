import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { AppButton } from '../button/button';
import { InstallService } from '../../services/install.service';
import { focusFirstElement, handleDialogKeydown } from '../../utils/dialog.utils';

@Component({
  selector: 'app-install-instructions',
  imports: [AppButton],
  templateUrl: './install-instructions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallInstructions {
  protected readonly install = inject(InstallService);

  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');

  protected readonly isIos = computed(() => this.install.platform() === 'ios');

  private savedFocus: HTMLElement | null = null;
  private wasOpen = false;
  private readonly onDocumentKeydown = (event: KeyboardEvent) => this.handleKeydown(event);

  constructor() {
    effect((onCleanup) => {
      if (!this.install.instructionsOpen()) return;

      document.addEventListener('keydown', this.onDocumentKeydown);
      onCleanup(() => document.removeEventListener('keydown', this.onDocumentKeydown));
    });

    effect(() => {
      const isOpen = this.install.instructionsOpen();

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
    this.install.closeInstructions();
  }

  private handleKeydown(event: KeyboardEvent): void {
    const panel = this.dialogPanel()?.nativeElement;
    if (!panel) return;

    handleDialogKeydown(event, panel, () => this.close());
  }
}
