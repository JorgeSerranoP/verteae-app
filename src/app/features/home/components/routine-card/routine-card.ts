import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-routine-card',
  imports: [RouterLink],
  templateUrl: './routine-card.html',
})
export class HomeRoutineCard {
  // TODO: connect to routine service for real progress
  protected readonly completedExercises = 0;
  protected readonly totalExercises = 7;
  protected readonly progressPercent = 0;
}
