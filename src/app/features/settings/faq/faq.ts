import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-faq',
  templateUrl: './faq.html',
})
export class Faq {
  private readonly router = inject(Router);

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
