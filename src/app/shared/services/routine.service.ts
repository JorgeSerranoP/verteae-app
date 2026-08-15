import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { type Goal } from '../models/user.model';
import {
  ROUTINE_FOCUS_LABELS,
  ROUTINE_FOCUS_ORDER,
  Routine,
  RoutineFocusGroup,
  RoutineTimeOfDay,
} from '../models/routine.model';
import { RoutineDataService } from './routine-data.service';
import { SettingsService } from './settings.service';
import { UserService } from './user.service';
import { parseStoredJson } from '../utils/storage.utils';

interface RoutineStorage {
  selectedId?: string;
}

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly dataService = inject(RoutineDataService);
  private readonly settings = inject(SettingsService);
  private readonly user = inject(UserService);
  private readonly _routines = signal<Routine[]>(this.dataService.getRoutines());
  readonly routines = this._routines.asReadonly();

  /** Defaults to stored pick, else the goal/time recommendation. */
  private readonly _selectedRoutine = signal<Routine>(this.resolveInitialRoutine());
  readonly routine = this._selectedRoutine.asReadonly();

  /** Routine that best matches the user's goal and preferred workout time. */
  readonly recommendedRoutine = computed(() => {
    return this.getRecommendedRoutine(
      this._routines(),
      this.user.goal(),
      this.settings.reminderTime(),
    );
  });

  constructor() {
    effect(() => {
      localStorage.setItem(
        STORAGE_KEYS.routine,
        JSON.stringify({ selectedId: this._selectedRoutine().id }),
      );
    });
  }

  /** Same matching as `recommendedRoutine`, from draft onboarding values. */
  recommendFor(goal: Goal | null, reminderTime: string): Routine {
    return this.getRecommendedRoutine(this._routines(), goal, reminderTime);
  }

  readonly routinesByFocus = computed((): RoutineFocusGroup[] => {
    const routines = this._routines();
    return ROUTINE_FOCUS_ORDER.map((focus) => ({
      focus,
      label: ROUTINE_FOCUS_LABELS[focus],
      routines: routines.filter((routine) => routine.focus === focus),
    })).filter((group) => group.routines.length > 0);
  });

  routineById(id: string): Routine | undefined {
    return this.findRoutine(id, this._routines());
  }

  selectRoutine(id: string): void {
    const found = this.findRoutine(id, this._routines());
    if (found) {
      this._selectedRoutine.set(found);
    }
  }

  /** Points the current pick at the goal/time recommendation. */
  applyRecommendation(): void {
    this._selectedRoutine.set(this.recommendedRoutine());
  }

  private resolveInitialRoutine(): Routine {
    const routines = this._routines();
    const stored = parseStoredJson<RoutineStorage>(localStorage.getItem(STORAGE_KEYS.routine));
    const fromStore = stored?.selectedId
      ? this.findRoutine(stored.selectedId, routines)
      : undefined;
    if (fromStore) return fromStore;

    return this.getRecommendedRoutine(routines, this.user.goal(), this.settings.reminderTime());
  }

  private findRoutine(id: string, routines: Routine[]): Routine | undefined {
    return routines.find((routine) => routine.id === id);
  }

  private getFallbackRoutine(routines: Routine[]): Routine {
    const preferred = this.findRoutine('activacion-manana', routines);
    if (preferred) return preferred;

    const fallback = routines[0];
    if (!fallback) {
      throw new Error('RoutineService: no routines available');
    }
    return fallback;
  }

  private getPreferredTimeOfDay(reminderTime: string): RoutineTimeOfDay {
    const hour = Number(reminderTime.split(':')[0]);
    return hour >= 14 ? 'evening' : 'morning';
  }

  private getRecommendedRoutine(
    routines: Routine[],
    goal: Goal | null,
    reminderTime: string,
  ): Routine {
    const resolvedGoal: Goal = goal ?? 'posture';
    const preferredTime = this.getPreferredTimeOfDay(reminderTime);
    const matchingGoal = routines.filter((routine) => routine.goals.includes(resolvedGoal));

    if (matchingGoal.length === 0) {
      return this.getFallbackRoutine(routines);
    }

    const timeMatch =
      matchingGoal.find((routine) => routine.timeOfDay === preferredTime) ??
      matchingGoal.find((routine) => routine.timeOfDay === 'any');

    return timeMatch ?? matchingGoal[0] ?? this.getFallbackRoutine(routines);
  }
}
