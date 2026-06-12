import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
})
export class Contact {
  private readonly router = inject(Router);

  protected readonly email = 'hola@align.app';

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
