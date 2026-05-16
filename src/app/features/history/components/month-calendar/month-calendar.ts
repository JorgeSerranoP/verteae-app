import { Component, computed, signal } from '@angular/core';

interface MonthDay {
    dateNum: number;
    state: 'complete' | 'today' | 'pending' | 'empty';
}

const WEEK_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

@Component({
    selector: 'app-history-month-calendar',
    templateUrl: './month-calendar.html',
})
export class HistoryMonthCalendar {
    private readonly now = signal(new Date());

    protected readonly weekLabels = WEEK_LABELS;

    protected readonly monthLabel = computed(() => {
        return new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(this.now());
    });

    // TODO: connect to history service for real completion data
    protected readonly monthDays = computed<MonthDay[]>(() => {
        const today = this.now();
        const todayTime = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

        const year = today.getFullYear();
        const month = today.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Offset so the grid starts on Monday (0=Mon … 6=Sun)
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        const leadingEmpties = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

        const days: MonthDay[] = Array.from({ length: leadingEmpties }, () => ({
            dateNum: 0,
            state: 'empty' as const,
        }));

        for (let d = 1; d <= daysInMonth; d++) {
            const dayTime = new Date(year, month, d).getTime();
            const state: MonthDay['state'] =
                dayTime < todayTime ? 'complete' : dayTime === todayTime ? 'today' : 'pending';
            days.push({ dateNum: d, state });
        }

        return days;
    });
}
