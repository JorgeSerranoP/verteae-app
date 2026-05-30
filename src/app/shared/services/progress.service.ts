import { computed, effect, Injectable, signal } from '@angular/core';
import { DayState } from '../models/progress.model';
import { getDaysInMonth, getMondayOf, toDateKey } from '../utils/calendar.utils';

const STORAGE_KEY = 'align.progress';

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly _completedDates = signal<ReadonlySet<string>>(new Set());

  readonly completedDates = this._completedDates.asReadonly();

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) this._completedDates.set(new Set(data));
      }
    } catch {}

    effect(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this._completedDates()]));
    });
  }

  readonly completedThisWeek = computed(() => {
    const completed = this._completedDates();
    const monday = getMondayOf(new Date());
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      if (completed.has(toDateKey(day))) count++;
    }
    return count;
  });

  readonly completedThisMonth = computed(() => {
    const completed = this._completedDates();
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    let count = 0;
    for (let d = 1; d <= getDaysInMonth(today); d++) {
      if (completed.has(toDateKey(new Date(year, month, d)))) count++;
    }
    return count;
  });

  isDayComplete(date: Date): boolean {
    return this._completedDates().has(toDateKey(date));
  }

  getDayState(date: Date): Exclude<DayState, 'empty'> {
    const todayKey = toDateKey(new Date());
    const dateKey = toDateKey(date);
    if (dateKey === todayKey) return this.isDayComplete(date) ? 'today-complete' : 'today';
    if (dateKey < todayKey) return this.isDayComplete(date) ? 'complete' : 'pending';
    return 'future';
  }

  markToday(): void {
    const key = toDateKey(new Date());
    this._completedDates.update((prev) => new Set([...prev, key]));
  }

  mergeCompletedDates(cloudDates: string[]): void {
    if (cloudDates.length === 0) return;
    this._completedDates.update((prev) => new Set([...prev, ...cloudDates]));
  }

  resetProgress(): void {
    this._completedDates.set(new Set());
  }
}
