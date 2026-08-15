import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type Goal } from '../../models/user.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-goal-icon',
  templateUrl: './goal-icon.html',
})
export class GoalIcon {
  readonly goal = input.required<Goal>();
}
