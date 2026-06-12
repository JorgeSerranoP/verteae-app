import { effect, Injectable, signal } from '@angular/core';
import type { Goal } from '../models/exercise.model';

export type { Goal } from '../models/exercise.model';

const VALID_GOALS: Goal[] = ['posture', 'mobility', 'stress', 'habits'];

const STORAGE_KEY = 'align.user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _name = signal<string>('');
  private readonly _goal = signal<Goal | null>(null);
  private readonly _onboardingCompleted = signal<boolean>(false);

  readonly name = this._name.asReadonly();
  readonly goal = this._goal.asReadonly();
  readonly onboardingCompleted = this._onboardingCompleted.asReadonly();

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.name) this._name.set(data.name);
        if (VALID_GOALS.includes(data.goal)) this._goal.set(data.goal);
        if (typeof data.onboardingCompleted === 'boolean') {
          this._onboardingCompleted.set(data.onboardingCompleted);
        }
      }
    } catch {}

    effect(() => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          name: this._name(),
          goal: this._goal(),
          onboardingCompleted: this._onboardingCompleted(),
        }),
      );
    });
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
