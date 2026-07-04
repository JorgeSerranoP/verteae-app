import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { AppButton } from '../button/button';
import { InstallInstructions } from '../install-instructions/install-instructions';
import { InstallService } from '../../services/install.service';

@Component({
  selector: 'app-install-sheet',
  imports: [AppButton, InstallInstructions],
  templateUrl: './install-sheet.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallSheet {
  readonly showNav = input(false);

  protected readonly install = inject(InstallService);

  protected async installApp(): Promise<void> {
    await this.install.handleInstallAction();
  }

  protected dismiss(): void {
    this.install.dismissNudge();
  }
}
