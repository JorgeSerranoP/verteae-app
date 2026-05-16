import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-home-greeting',
  templateUrl: './greeting.html',
})
export class HomeGreeting {
  private readonly now = signal(new Date());

  protected readonly greeting = computed(() => {
    const hour = this.now().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  });

  // TODO: pull from user profile
  protected readonly userName = 'Carlos';

  protected readonly dateLabel = computed(() => {
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(this.now());
  });
}
