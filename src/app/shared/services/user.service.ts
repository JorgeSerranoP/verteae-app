import { Injectable, signal } from '@angular/core';

export type Goal = 'posture' | 'mobility' | 'stress' | 'habits';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly _name = signal<string>('Carlos');
  private readonly _goal = signal<Goal | null>(null);
  private readonly _onboardingCompleted = signal<boolean>(false);

  readonly name = this._name.asReadonly();
  readonly goal = this._goal.asReadonly();
  readonly onboardingCompleted = this._onboardingCompleted.asReadonly();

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
}
