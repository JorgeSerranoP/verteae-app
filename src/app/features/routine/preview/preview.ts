import { Location } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  untracked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { AppButton } from '../../../shared/components/button/button';
import { RoutineDetail } from '../../../shared/components/routine-detail/routine-detail';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { RoutineService } from '../../../shared/services/routine.service';
import { getEstimatedMinutes } from '../../../shared/utils/exercise.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-preview',
  imports: [AppButton, RoutineDetail],
  templateUrl: './preview.html',
})
export class RoutinePreview {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly routines = inject(RoutineService);

  private readonly routineId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('routineId'))),
    { initialValue: this.route.snapshot.paramMap.get('routineId') },
  );

  protected readonly routine = computed(() => {
    const id = this.routineId();
    return id ? (this.routines.routineById(id) ?? null) : null;
  });

  protected readonly estimatedMinutes = computed(() => {
    const routine = this.routine();
    return routine ? getEstimatedMinutes(routine.exercises) : 0;
  });

  constructor() {
    effect(() => {
      if (this.routine()) return;
      untracked(() => void this.router.navigateByUrl(APP_ROUTES.routine));
    });
  }

  protected goBack(): void {
    if (history.state?.['from'] === 'home') {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl(APP_ROUTES.routine);
  }

  protected start(): void {
    const routine = this.routine();
    if (!routine) return;
    this.routines.selectRoutine(routine.id);
    void this.router.navigateByUrl(APP_ROUTES.routineSession);
  }
}
