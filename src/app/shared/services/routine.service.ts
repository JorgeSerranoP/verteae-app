import { computed, inject, Injectable, signal } from '@angular/core';
import {
  Goal,
  ROUTINE_FOCUS_LABELS,
  ROUTINE_FOCUS_ORDER,
  Routine,
  RoutineFocus,
  RoutineTimeOfDay,
} from '../models/exercise.model';
import { RoutineDataService } from './routine-data.service';
import { SettingsService } from './settings.service';
import { UserService } from './user.service';

export interface RoutineFocusGroup {
  focus: RoutineFocus;
  label: string;
  routines: Routine[];
}

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly dataService = inject(RoutineDataService);
  private readonly settings = inject(SettingsService);
  private readonly user = inject(UserService);
  private readonly _routines = signal<Routine[]>(this.dataService.getRoutines());
  readonly routines = this._routines.asReadonly();

  private readonly _selectedRoutine = signal<Routine>(this.getInitialRoutine(this._routines()));
  readonly routine = this._selectedRoutine.asReadonly();

  /** Routine that best matches the user's goal and preferred workout time. */
  readonly recommendedRoutine = computed(() => {
    return this.getRecommendedRoutine(this._routines());
  });

  readonly routinesByFocus = computed((): RoutineFocusGroup[] => {
    const routines = this._routines();
    return ROUTINE_FOCUS_ORDER.map((focus) => ({
      focus,
      label: ROUTINE_FOCUS_LABELS[focus],
      routines: routines.filter((routine) => routine.focus === focus),
    })).filter((group) => group.routines.length > 0);
  });

  selectRoutine(id: string): void {
    const found = this.findRoutine(id, this._routines());
    if (found) {
      this._selectedRoutine.set(found);
    }
  }

  private findRoutine(id: string, routines: Routine[]): Routine | undefined {
    return routines.find((routine) => routine.id === id);
  }

  private getInitialRoutine(routines: Routine[]): Routine {
    return this.findRoutine('activacion-manana', routines) ?? routines[0];
  }

  private getPreferredTimeOfDay(): RoutineTimeOfDay {
    const hour = Number(this.settings.reminderTime().split(':')[0]);
    return hour >= 14 ? 'evening' : 'morning';
  }

  private getRecommendedRoutine(routines: Routine[]): Routine {
    const goal: Goal = this.user.goal() ?? 'posture';
    const preferredTime = this.getPreferredTimeOfDay();
    const matchingGoal = routines.filter((routine) => routine.goals.includes(goal));

    if (matchingGoal.length === 0) {
      return this.getInitialRoutine(routines);
    }

    const timeMatch =
      matchingGoal.find((routine) => routine.timeOfDay === preferredTime) ??
      matchingGoal.find((routine) => routine.timeOfDay === 'any');

    return timeMatch ?? matchingGoal[0] ?? this.getInitialRoutine(routines);
  }
}
