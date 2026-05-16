import { Component } from '@angular/core';

@Component({
    selector: 'app-history-stats',
    templateUrl: './stats.html',
})
export class HistoryStats {
    // TODO: connect to history service for real data
    protected readonly daysThisWeek = 0;
    protected readonly totalDaysThisWeek = 7;
    protected readonly daysThisMonth = 0;
    protected readonly totalDaysThisMonth = 31;
}
