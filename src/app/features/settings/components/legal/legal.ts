import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings-legal',
  templateUrl: './legal.html',
})
export class SettingsLegal {
  private readonly router = inject(Router);

  protected goToPrivacy(): void {
    this.router.navigate(['/settings/privacy']);
  }

  protected goToTerms(): void {
    this.router.navigate(['/settings/terms']);
  }
}
