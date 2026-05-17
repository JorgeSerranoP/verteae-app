import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-home-routine-card',
  imports: [AppButton],
  templateUrl: './routine-card.html',
})
export class HomeRoutineCard {
  private readonly router = inject(Router);

  // TODO: connect to routine service for real progress
  protected readonly completedExercises = 0;
  protected readonly totalExercises = 7;
  protected readonly progressPercent = 0;

  protected navigate(): void {
    this.router.navigate(['/routine']);
  }
}
