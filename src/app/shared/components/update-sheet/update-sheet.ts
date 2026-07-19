import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppButton } from '../button/button';
import {
  ActionBannerActionsSlot,
  ActionBannerSubtitleSlot,
  ActionBannerTitleSlot,
  AppActionBanner,
} from '../action-banner/action-banner';
import { AppSheet, SheetActionsSlot, SheetTitleSlot } from '../sheet/sheet';
import { UpdateService } from '../../services/update.service';

@Component({
  selector: 'app-update-sheet',
  imports: [
    AppButton,
    AppActionBanner,
    ActionBannerTitleSlot,
    ActionBannerSubtitleSlot,
    ActionBannerActionsSlot,
    AppSheet,
    SheetTitleSlot,
    SheetActionsSlot,
  ],
  templateUrl: './update-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateSheet {
  protected readonly updates = inject(UpdateService);

  protected readonly showCompact = computed(
    () => this.updates.updateAvailable() && !this.updates.unrecoverable(),
  );
  protected readonly showModal = computed(() => this.updates.unrecoverable());

  protected dismiss(): void {
    this.updates.dismissUpdate();
  }

  protected async applyUpdate(): Promise<void> {
    await this.updates.applyUpdate();
  }

  protected reloadApp(): void {
    this.updates.reloadApp();
  }
}
