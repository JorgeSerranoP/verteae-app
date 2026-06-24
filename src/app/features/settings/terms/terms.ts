import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-terms',
  templateUrl: './terms.html',
})
export class Terms {
  private readonly router = inject(Router);

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }

  protected goToPrivacy(): void {
    this.router.navigate(['/settings/privacy']);
  }
}
