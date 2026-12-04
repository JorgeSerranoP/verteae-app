import {
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../shared/constants/app-routes.constants';
import { Goal } from '../../shared/models/user.model';
import { NotificationService } from '../../shared/services/notification.service';
import { PosthogService } from '../../shared/services/posthog.service';
import { RoutineService } from '../../shared/services/routine.service';
import { SettingsService } from '../../shared/services/settings.service';
import { SupabaseService } from '../../shared/services/supabase.service';
import { UserService } from '../../shared/services/user.service';
import { OnboardingStepIntro } from './components/step-intro/step-intro';
import { OnboardingStepGoal } from './components/step-goal/step-goal';
import { OnboardingStepTimeOfDay } from './components/step-time-of-day/step-time-of-day';
import { OnboardingStepPreview } from './components/step-preview/step-preview';
import {
  isOnboardingProgressStep,
  nextOnboardingStep,
  ONBOARDING_PROGRESS_STEPS,
  ONBOARDING_PROGRESS_TOTAL,
  onboardingProgressIndex,
  onboardingTimeOption,
  previousOnboardingStep,
  type OnboardingStep,
} from './onboarding.constants';
import {
  slideEnterClass,
  slideLeaveClass,
  type SlideMotion,
} from '../../shared/utils/slide-motion.utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-onboarding',
  imports: [
    OnboardingStepIntro,
    OnboardingStepGoal,
    OnboardingStepTimeOfDay,
    OnboardingStepPreview,
  ],
  templateUrl: './onboarding.html',
})
export class Onboarding {
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly settings = inject(SettingsService);
  private readonly routineService = inject(RoutineService);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);
  private readonly posthog = inject(PosthogService);

  protected readonly currentStep = signal<OnboardingStep>('intro');
  protected readonly slideMotion = signal<SlideMotion>('forward');
  protected readonly cloudSaveFailed = signal<boolean>(false);
  protected readonly isConfirming = signal<boolean>(false);
  private leaveTo: 'session' | 'home' = 'session';

  protected readonly showProgress = computed(() => isOnboardingProgressStep(this.currentStep()));
  protected readonly progressIndex = computed(() => onboardingProgressIndex(this.currentStep()));
  protected readonly progressTotal = ONBOARDING_PROGRESS_TOTAL;
  protected readonly progressSteps = ONBOARDING_PROGRESS_STEPS;

  protected readonly selectedGoal = signal<Goal | null>(null);
  protected readonly reminderTime = signal<string | null>(null);

  protected readonly preview = computed(() => {
    const goal = this.selectedGoal();
    const time = this.reminderTime();
    if (!goal || !time) return null;
    return {
      goal,
      time,
      routine: this.routineService.recommendFor(goal, time),
    };
  });

  protected readonly stepEnterClass = computed(() =>
    slideEnterClass(this.slideMotion(), this.settings.animationsReduced()),
  );
  protected readonly stepLeaveClass = computed(() =>
    slideLeaveClass(this.slideMotion(), this.settings.animationsReduced()),
  );

  constructor() {
    effect(() => {
      const step = this.currentStep();
      untracked(() => this.posthog.capture('onboarding_step_viewed', { step }));
    });
  }

  protected advance(): void {
    this.slideMotion.set('forward');
    this.currentStep.update((step) => nextOnboardingStep(step));
  }

  protected back(): void {
    this.slideMotion.set('back');
    this.currentStep.update((step) => previousOnboardingStep(step));
  }

  protected onGoalSelected(goal: Goal): void {
    this.selectedGoal.set(goal);
    this.advance();
  }

  protected onTimeOfDaySelected(time: string): void {
    this.reminderTime.set(time);
    this.advance();
  }

  protected async confirm(): Promise<void> {
    const destination = this.cloudSaveFailed() ? this.leaveTo : 'session';
    await this.persistAndLeave(destination);
  }

  protected async startLater(): Promise<void> {
    await this.persistAndLeave('home');
  }

  protected async continueLocal(): Promise<void> {
    if (this.isConfirming()) return;

    this.isConfirming.set(true);

    try {
      await this.finishOnboarding(this.leaveTo, false);
    } finally {
      this.isConfirming.set(false);
    }
  }

  private async persistAndLeave(destination: 'session' | 'home'): Promise<void> {
    if (this.isConfirming()) return;

    this.isConfirming.set(true);
    this.leaveTo = destination;

    try {
      this.commitLocalOnboardingState();

      const goal = this.selectedGoal();
      const { error } = await this.supabase.saveProfile({
        name: this.userService.name() || null,
        goal: goal ?? null,
        onboarding_completed: true,
      });

      if (error) {
        this.cloudSaveFailed.set(true);
        this.notifications.supabaseError(error);
        return;
      }

      this.cloudSaveFailed.set(false);
      await this.finishOnboarding(destination, true);
    } finally {
      this.isConfirming.set(false);
    }
  }

  private commitLocalOnboardingState(): void {
    const preview = this.preview();
    const goal = preview?.goal;
    const time = preview?.time;
    const routine = preview?.routine;

    if (goal) {
      this.userService.setGoal(goal);
    }
    if (time) {
      this.settings.setReminderTime(time);
    }
    this.settings.setRemindersEnabled(false);
    if (routine) {
      this.routineService.selectRoutine(routine.id);
    }
    this.userService.completeOnboarding();
  }

  private async finishOnboarding(destination: 'session' | 'home', synced: boolean): Promise<void> {
    const goal = this.userService.goal() ?? this.selectedGoal();
    if (goal) {
      const period = onboardingTimeOption(this.settings.reminderTime())?.id;
      if (period) {
        this.posthog.capture('onboarding_completed', { goal, destination, synced, period });
      } else {
        this.posthog.capture('onboarding_completed', { goal, destination, synced });
      }
    }
    const url = destination === 'home' ? APP_ROUTES.home : APP_ROUTES.routineSession;
    await this.router.navigateByUrl(url);
  }
}
