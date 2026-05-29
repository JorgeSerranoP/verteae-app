import { computed, effect, Injectable, signal } from '@angular/core';
import { DayState } from '../models/progress.model';
import { getDaysInMonth, getMondayOf } from '../utils/calendar.utils';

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
      if (completed.has(this.toKey(day))) count++;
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
      if (completed.has(this.toKey(new Date(year, month, d)))) count++;
    }
    return count;
  });

  isDayComplete(date: Date): boolean {
    return this._completedDates().has(this.toKey(date));
  }

  getDayState(date: Date): Exclude<DayState, 'empty'> {
    const todayKey = this.toKey(new Date());
    const dateKey = this.toKey(date);
    if (dateKey === todayKey) return this.isDayComplete(date) ? 'today-complete' : 'today';
    if (dateKey < todayKey) return this.isDayComplete(date) ? 'complete' : 'pending';
    return 'future';
  }

  markToday(): void {
    const key = this.toKey(new Date());
    this._completedDates.update((prev) => new Set([...prev, key]));
  }

  mergeCompletedDates(cloudDates: string[]): void {
    if (cloudDates.length === 0) return;
    this._completedDates.update((prev) => new Set([...prev, ...cloudDates]));
  }

  resetProgress(): void {
    this._completedDates.set(new Set());
  }

  private toKey(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
