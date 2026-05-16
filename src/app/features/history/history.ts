import { Component } from '@angular/core';
import { HistoryHeader } from './components/header/header';
import { HistoryStats } from './components/stats/stats';
import { HistoryMonthCalendar } from './components/month-calendar/month-calendar';

@Component({
    selector: 'app-history',
    imports: [HistoryHeader, HistoryStats, HistoryMonthCalendar],
    templateUrl: './history.html',
})
export class History { }
