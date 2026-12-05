import { TestBed } from '@angular/core/testing';
import type { Goal } from '../models/user.model';
import { UserService } from './user.service';

describe('UserService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
  });

  function createService(): UserService {
    TestBed.configureTestingModule({});
    return TestBed.runInInjectionContext(() => new UserService());
  }

  it('trims the name, stores the goal and marks onboarding done', () => {
    const user = createService();

    user.setName('  Ana  ');
    user.setGoal('posture');
    user.completeOnboarding();

    expect(user.name()).toBe('Ana');
    expect(user.goal()).toBe('posture');
    expect(user.onboardingCompleted()).toBe(true);
  });

  it('keeps the local profile when the cloud hydrate has nothing new', () => {
    const user = createService();
    user.setName('Ana');
    user.setGoal('mobility');
    user.completeOnboarding();

    user.hydrate({ name: null, goal: null, onboarding_completed: false });

    expect(user.name()).toBe('Ana');
    expect(user.goal()).toBe('mobility');
    expect(user.onboardingCompleted()).toBe(true);
  });

  it('ignores a goal that is not one of the account options', () => {
    const user = createService();

    user.hydrate({
      name: 'Ana',
      goal: 'nope' as Goal,
      onboarding_completed: true,
    });

    expect(user.name()).toBe('Ana');
    expect(user.goal()).toBeNull();
    expect(user.onboardingCompleted()).toBe(true);
  });

  it('replaces the device profile with the signed-in account', () => {
    const user = createService();
    user.setName('Ana');
    user.setGoal('stress');
    user.completeOnboarding();

    user.replaceFromProfile({
      name: 'Luis',
      goal: 'habits',
      onboarding_completed: false,
    });

    expect(user.name()).toBe('Luis');
    expect(user.goal()).toBe('habits');
    expect(user.onboardingCompleted()).toBe(false);
  });

  it('clears the device profile when the signed-in account has none', () => {
    const user = createService();
    user.setName('Ana');
    user.completeOnboarding();

    user.replaceFromProfile(null);

    expect(user.name()).toBe('');
    expect(user.goal()).toBeNull();
    expect(user.onboardingCompleted()).toBe(false);
  });
});
