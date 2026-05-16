import { Component, computed, signal } from '@angular/core';

interface WeekDay {
  label: string;
  dateNum: number;
  state: 'complete' | 'today' | 'pending';
}

const WEEK_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

@Component({
  selector: 'app-home-week-calendar',
  templateUrl: './week-calendar.html',
})
export class HomeWeekCalendar {
  private readonly now = signal(new Date());

  // TODO: connect to history service for real completion data
  protected readonly weekDays = computed<WeekDay[]>(() => {
    const today = this.now();
    const todayTime = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const dayOfWeek = today.getDay(); // 0=Sun
    const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + offsetToMonday);

    return WEEK_LABELS.map((label, i) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      const dayTime = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
      const state: WeekDay['state'] =
        dayTime < todayTime ? 'complete' : dayTime === todayTime ? 'today' : 'pending';
      return { label, dateNum: day.getDate(), state };
    });
  });
}
