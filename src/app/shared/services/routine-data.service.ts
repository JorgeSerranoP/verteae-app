import { Injectable } from '@angular/core';
import { Routine } from '../models/exercise.model';
import { ROUTINES } from '../data/routines.data';

@Injectable({ providedIn: 'root' })
export class RoutineDataService {
  getRoutines(): Routine[] {
    return ROUTINES;
  }
}
