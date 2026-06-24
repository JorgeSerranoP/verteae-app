import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.html',
})
export class Privacy {
  private readonly router = inject(Router);

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
