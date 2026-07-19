import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AppButton } from '../button/button';
import {
  ActionBannerActionsSlot,
  ActionBannerSubtitleSlot,
  ActionBannerTitleSlot,
  AppActionBanner,
} from '../action-banner/action-banner';
import { InstallInstructions } from '../install-instructions/install-instructions';
import { InstallService } from '../../services/install.service';

@Component({
  selector: 'app-install-sheet',
  imports: [
    AppButton,
    AppActionBanner,
    ActionBannerTitleSlot,
    ActionBannerSubtitleSlot,
    ActionBannerActionsSlot,
    InstallInstructions,
  ],
  templateUrl: './install-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallSheet {
  protected readonly install = inject(InstallService);

  protected async installApp(): Promise<void> {
    await this.install.handleInstallAction();
  }

  protected dismiss(): void {
    this.install.dismissNudge();
  }
}
