import { Component } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { HistoryStats } from './components/stats/stats';
import { HistoryMonthCalendar } from './components/month-calendar/month-calendar';

@Component({
    selector: 'app-history',
    imports: [PageHeader, HistoryStats, HistoryMonthCalendar],
    templateUrl: './history.html',
})
export class History { }
