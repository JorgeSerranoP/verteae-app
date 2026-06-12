import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings-help',
  templateUrl: './help.html',
})
export class SettingsHelp {
  private readonly router = inject(Router);

  protected goToFaq(): void {
    this.router.navigate(['/settings/faq']);
  }

  protected goToFeedback(): void {
    this.router.navigate(['/settings/feedback']);
  }

  protected goToContact(): void {
    this.router.navigate(['/settings/contact']);
  }
}
