import { Location } from '@angular/common';
import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { AppButton } from '../../../shared/components/button/button';
import { RoutineFicha } from '../../../shared/components/routine-ficha/routine-ficha';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { NotificationService } from '../../../shared/services/notification.service';
import { RoutineService } from '../../../shared/services/routine.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-routine-preview',
  imports: [AppButton, RoutineFicha],
  templateUrl: './preview.html',
})
export class RoutinePreview {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly routines = inject(RoutineService);
  private readonly notifications = inject(NotificationService);

  private readonly routineId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('routineId'))),
    { initialValue: this.route.snapshot.paramMap.get('routineId') },
  );

  protected readonly routine = computed(() => {
    const id = this.routineId();
    return id ? (this.routines.routineById(id) ?? null) : null;
  });

  protected readonly isSelected = computed(() => {
    const routine = this.routine();
    return routine !== null && routine.id === this.routines.routine().id;
  });

  protected readonly badge = computed(() => {
    if (this.isSelected()) return 'Hoy';
    if (this.routine()?.id === this.routines.recommendedRoutine().id) return 'Recomendada';
    return null;
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('routineId');
    if (!id || !this.routines.routineById(id)) {
      void this.router.navigateByUrl(APP_ROUTES.routine);
    }
  }

  protected goBack(): void {
    if (history.state?.['from'] === 'home') {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl(APP_ROUTES.routine);
  }

  protected useToday(): void {
    const routine = this.routine();
    if (!routine) return;
    this.routines.selectRoutine(routine.id);
    this.notifications.success('Será tu rutina de hoy.');
  }

  protected start(): void {
    const routine = this.routine();
    if (!routine) return;
    this.routines.selectRoutine(routine.id);
    void this.router.navigateByUrl(APP_ROUTES.routineSession);
  }
}
