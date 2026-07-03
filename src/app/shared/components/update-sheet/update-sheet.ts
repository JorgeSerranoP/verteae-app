import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { AppButton } from '../button/button';
import { UpdateService } from '../../services/update.service';
import { focusFirstElement, trapFocusInContainer } from '../../utils/dialog.utils';

@Component({
  selector: 'app-update-sheet',
  imports: [AppButton],
  templateUrl: './update-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateSheet {
  readonly showNav = input(false);

  protected readonly updates = inject(UpdateService);

  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');

  protected readonly showCompact = computed(
    () => this.updates.updateAvailable() && !this.updates.unrecoverable(),
  );
  protected readonly showModal = computed(() => this.updates.unrecoverable());

  private savedFocus: HTMLElement | null = null;
  private wasModalOpen = false;
  private readonly onDocumentKeydown = (event: KeyboardEvent) => this.handleKeydown(event);

  constructor() {
    effect((onCleanup) => {
      if (!this.showModal()) return;

      document.addEventListener('keydown', this.onDocumentKeydown);
      onCleanup(() => document.removeEventListener('keydown', this.onDocumentKeydown));
    });

    effect(() => {
      const isOpen = this.showModal();

      if (isOpen && !this.wasModalOpen) {
        this.savedFocus = document.activeElement as HTMLElement | null;
        queueMicrotask(() => {
          const panel = this.dialogPanel()?.nativeElement;
          if (panel) focusFirstElement(panel);
        });
      } else if (!isOpen && this.wasModalOpen) {
        queueMicrotask(() => {
          this.savedFocus?.focus();
          this.savedFocus = null;
        });
      }

      this.wasModalOpen = isOpen;
    });
  }

  protected dismiss(): void {
    this.updates.dismissUpdate();
  }

  protected async applyUpdate(): Promise<void> {
    await this.updates.applyUpdate();
  }

  protected reloadApp(): void {
    this.updates.reloadApp();
  }

  private handleKeydown(event: KeyboardEvent): void {
    const panel = this.dialogPanel()?.nativeElement;
    if (!panel) return;

    trapFocusInContainer(event, panel);
  }
}
