import { effect, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { GOAL_VALUES, type Goal } from '../models/user.model';
import { parseStoredJson } from '../utils/storage.utils';

const VALID_GOALS: readonly Goal[] = GOAL_VALUES;

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _name = signal<string>('');
  private readonly _goal = signal<Goal | null>(null);
  private readonly _onboardingCompleted = signal<boolean>(false);

  readonly name = this._name.asReadonly();
  readonly goal = this._goal.asReadonly();
  readonly onboardingCompleted = this._onboardingCompleted.asReadonly();

  constructor() {
    const data = parseStoredJson<{
      name?: string;
      goal?: Goal;
      onboardingCompleted?: boolean;
    }>(localStorage.getItem(STORAGE_KEYS.user));
    if (data) {
      if (data.name) this._name.set(data.name);
      if (data.goal && VALID_GOALS.includes(data.goal)) this._goal.set(data.goal);
      if (typeof data.onboardingCompleted === 'boolean') {
        this._onboardingCompleted.set(data.onboardingCompleted);
      }
    }

    effect(() => {
      localStorage.setItem(
        STORAGE_KEYS.user,
        JSON.stringify({
          name: this._name(),
          goal: this._goal(),
          onboardingCompleted: this._onboardingCompleted(),
        }),
      );
    });
  }

  /**
   * Replaces local profile with the signed-in account.
   * A missing cloud profile clears the name, goal and onboarding flag.
   */
  replaceFromProfile(
    profile: {
      name: string | null;
      goal: Goal | null;
      onboarding_completed: boolean;
    } | null,
  ): void {
    const goal = profile?.goal;
    this._name.set(profile?.name?.trim() ?? '');
    this._goal.set(goal && VALID_GOALS.includes(goal) ? goal : null);
    this._onboardingCompleted.set(profile?.onboarding_completed ?? false);
  }

  /** Hydrates local state from cloud profile data. Cloud values win over local defaults. */
  hydrate(profile: {
    name: string | null;
    goal: Goal | null;
    onboarding_completed: boolean;
  }): void {
    if (profile.name) this._name.set(profile.name);
    if (profile.goal && VALID_GOALS.includes(profile.goal)) this._goal.set(profile.goal);
    if (profile.onboarding_completed) this._onboardingCompleted.set(true);
  }

  setName(name: string): void {
    this._name.set(name.trim());
  }

  setGoal(goal: Goal): void {
    this._goal.set(goal);
  }

  completeOnboarding(): void {
    this._onboardingCompleted.set(true);
  }

  resetOnboarding(): void {
    this._onboardingCompleted.set(false);
  }

  resetAll(): void {
    this._name.set('');
    this._goal.set(null);
    this._onboardingCompleted.set(false);
  }
}
