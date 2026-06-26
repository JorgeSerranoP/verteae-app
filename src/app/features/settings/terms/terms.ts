import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  selector: 'app-settings-terms',
  imports: [SettingsSubpageShell],
  templateUrl: './terms.html',
})
export class SettingsTerms {
  private readonly router = inject(Router);

  protected goToPrivacy(): void {
    this.router.navigate(['/settings/privacy']);
  }
}
