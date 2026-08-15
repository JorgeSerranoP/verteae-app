import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { GoalIcon } from '../../../../shared/components/goal-icon/goal-icon';
import { OptionCard } from '../../../../shared/components/option-card/option-card';
import {
  AppSheet,
  SheetSubtitleSlot,
  SheetTitleSlot,
} from '../../../../shared/components/sheet/sheet';
import {
  GOAL_DESCRIPTIONS,
  GOAL_LABELS,
  GOAL_OPTIONS,
  type Goal,
} from '../../../../shared/models/user.model';
import { NotificationService } from '../../../../shared/services/notification.service';
import { RoutineService } from '../../../../shared/services/routine.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-goal',
  imports: [AppSheet, SheetTitleSlot, SheetSubtitleSlot, OptionCard, GoalIcon],
  templateUrl: './goal.html',
})
export class SettingsGoal {
  private readonly notifications = inject(NotificationService);
  private readonly routines = inject(RoutineService);
  private readonly supabase = inject(SupabaseService);
  private readonly user = inject(UserService);

  protected readonly options = GOAL_OPTIONS;
  protected readonly pickerOpen = signal(false);
  protected readonly selectedGoal = this.user.goal;
  private saveSeq = 0;

  protected readonly currentLabel = computed(() => {
    const goal = this.user.goal();
    return goal ? GOAL_LABELS[goal] : 'Elige un objetivo';
  });

  protected readonly currentDescription = computed(() => {
    const goal = this.user.goal();
    return goal ? GOAL_DESCRIPTIONS[goal] : '';
  });

  protected openPicker(): void {
    this.pickerOpen.set(true);
  }

  protected closePicker(): void {
    this.pickerOpen.set(false);
  }

  protected async onSelect(goal: Goal): Promise<void> {
    this.pickerOpen.set(false);
    if (this.user.goal() === goal) return;

    this.user.setGoal(goal);
    this.routines.applyRecommendation();

    const seq = ++this.saveSeq;
    const { error } = await this.supabase.saveProfile({ goal });
    if (seq !== this.saveSeq) return;

    if (error) {
      this.notifications.supabaseError(error);
      return;
    }

    this.notifications.success('Objetivo actualizado.');
  }
}
