import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  contentChild,
  input,
  output,
} from '@angular/core';
import { AppDialog } from '../../directives/dialog.directive';

@Directive({ selector: '[appSheetTitle]' })
export class SheetTitleSlot {}

@Directive({ selector: '[appSheetSubtitle]' })
export class SheetSubtitleSlot {}

@Directive({ selector: '[appSheetActions]' })
export class SheetActionsSlot {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-sheet',
  imports: [AppDialog],
  templateUrl: './sheet.html',
})
export class AppSheet {
  readonly open = input(true);
  readonly dismissOnBackdrop = input(true);
  readonly closeOnEscape = input(true);
  readonly titleId = input('sheet-title');
  readonly subtitleId = input('sheet-subtitle');

  readonly closed = output<void>();

  protected readonly hasTitle = contentChild(SheetTitleSlot);
  protected readonly hasSubtitle = contentChild(SheetSubtitleSlot);
  protected readonly hasActions = contentChild(SheetActionsSlot);

  protected onBackdropClick(): void {
    if (this.dismissOnBackdrop()) {
      this.closed.emit();
    }
  }

  protected onDialogClosed(): void {
    this.closed.emit();
  }
}
