import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppButton } from '../button/button';
import { AppSheet, SheetActionsSlot, SheetTitleSlot } from '../sheet/sheet';
import { InstallService } from '../../services/install.service';

@Component({
  selector: 'app-install-instructions',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetActionsSlot],
  templateUrl: './install-instructions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallInstructions {
  protected readonly install = inject(InstallService);

  protected readonly isIos = computed(() => this.install.platform() === 'ios');

  protected close(): void {
    this.install.closeInstructions();
  }
}
