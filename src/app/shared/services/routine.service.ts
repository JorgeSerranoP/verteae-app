import { computed, inject, Injectable, signal } from '@angular/core';
import { Routine } from '../models/exercise.model';
import { RoutineDataService } from './routine-data.service';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly dataService = inject(RoutineDataService);
  private readonly settings = inject(SettingsService);
  private readonly _routines = signal<Routine[]>(this.dataService.getRoutines());
  readonly routines = this._routines.asReadonly();

  private readonly _selectedRoutine = signal<Routine>(this.getInitialRoutine(this._routines()));
  readonly routine = this._selectedRoutine.asReadonly();

  /** Routine that best matches the user's preferred workout time. */
  readonly recommendedRoutine = computed(() => {
    return this.getRecommendedRoutine(this._routines());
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
    return this.findRoutine('morning', routines) ?? routines[0];
  }

  private getRecommendedRoutine(routines: Routine[]): Routine {
    const hour = Number(this.settings.reminderTime().split(':')[0]);
    const preferredRoutineId = hour >= 14 ? 'evening' : 'morning';
    return this.findRoutine(preferredRoutineId, routines) ?? this.getInitialRoutine(routines);
  }
}
