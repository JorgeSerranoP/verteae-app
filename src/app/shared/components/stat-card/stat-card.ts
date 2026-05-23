import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  host: { class: 'block' },
  templateUrl: './stat-card.html',
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly previousValue = input<string>();
  readonly total = input<number>();
  readonly subtitle = input<string>();
}
