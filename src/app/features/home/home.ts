import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HomeGreeting } from './components/greeting/greeting';
import { HomeRoutineCard } from './components/routine-card/routine-card';
import { HomeWeekCalendar } from './components/week-calendar/week-calendar';
import { HomeWeekInsight } from './components/week-insight/week-insight';
import { HomeQuoteCard } from './components/quote-card/quote-card';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home',
  imports: [HomeGreeting, HomeRoutineCard, HomeWeekCalendar, HomeWeekInsight, HomeQuoteCard],
  templateUrl: './home.html',
})
export class Home {}
