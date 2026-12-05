import { TestBed } from '@angular/core/testing';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { getMondayOf, toDateKey } from '../utils/calendar.utils';
import { ProgressService } from './progress.service';

describe('ProgressService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
  });

  function createService(): ProgressService {
    TestBed.configureTestingModule({});
    return TestBed.runInInjectionContext(() => new ProgressService());
  }

  it('records the day and the duration of a finished session', () => {
    const progress = createService();

    progress.markSession('2026-12-05', 90);

    expect(progress.completedDates().has('2026-12-05')).toBe(true);
    expect(progress.storedDuration('2026-12-05')).toBe(90);
    expect(progress.storedDuration('2026-12-04')).toBe(0);
  });

  it('keeps the longer duration when a cloud session is merged and ignores zeros', () => {
    const progress = createService();
    progress.markSession('2026-12-05', 40);

    progress.mergeSessionDurations([
      { date: '2026-12-05', durationSeconds: 10 },
      { date: '2026-12-04', durationSeconds: 0 },
      { date: '2026-12-03', durationSeconds: 25 },
    ]);

    expect(progress.storedDuration('2026-12-05')).toBe(40);
    expect(progress.storedDuration('2026-12-04')).toBe(0);
    expect(progress.storedDuration('2026-12-03')).toBe(25);
  });

  it('replaces local history with the signed-in account and drops empty durations', () => {
    const progress = createService();
    progress.markSession('2026-01-01', 50);

    progress.replaceFromCloud(
      ['2026-12-01'],
      [
        { date: '2026-12-01', durationSeconds: 30 },
        { date: '2026-12-02', durationSeconds: 0 },
      ],
    );

    expect([...progress.completedDates()]).toEqual(['2026-12-01']);
    expect(progress.storedDuration('2026-12-01')).toBe(30);
    expect(progress.storedDuration('2026-01-01')).toBe(0);
  });

  it('unions cloud dates with days already stored on the device', () => {
    const progress = createService();
    progress.markSession('2026-12-01', 10);

    progress.mergeCompletedDates(['2026-12-02']);
    progress.mergeCompletedDates([]);

    expect(progress.completedDates().has('2026-12-01')).toBe(true);
    expect(progress.completedDates().has('2026-12-02')).toBe(true);
  });

  it('counts this week from the stored sessions and labels today', () => {
    const progress = createService();
    const today = new Date();
    const monday = getMondayOf(today);

    progress.markSession(toDateKey(monday), 60);
    progress.markSession(toDateKey(today), 120);

    const days = monday.toDateString() === today.toDateString() ? 1 : 2;
    expect(progress.completedThisWeek()).toBe(days);
    expect(progress.minutesThisWeek()).toBe(days === 1 ? 2 : 3);
    expect(progress.getDayState(today)).toBe('today-complete');
    expect(progress.isDayComplete(today)).toBe(true);
  });

  it('labels a past completed day as complete and a later day as future', () => {
    const progress = createService();
    const past = new Date();
    past.setDate(past.getDate() - 10);
    const future = new Date();
    future.setDate(future.getDate() + 1);

    progress.markSession(toDateKey(past), 15);

    expect(progress.getDayState(past)).toBe('complete');
    expect(progress.getDayState(future)).toBe('future');
    expect(progress.getDayState(new Date())).toBe('today');
  });

  it('reads a legacy list of dates from storage', () => {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(['2026-11-01']));

    const progress = createService();

    expect(progress.completedDates().has('2026-11-01')).toBe(true);
  });

  it('clears dates and durations', () => {
    const progress = createService();
    progress.markSession('2026-12-05', 90);

    progress.resetProgress();

    expect(progress.completedDates().size).toBe(0);
    expect(progress.storedDuration('2026-12-05')).toBe(0);
  });
});
