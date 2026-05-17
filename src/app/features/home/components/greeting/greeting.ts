import { Component, computed, inject, signal } from '@angular/core';
import { UserService } from '../../../../shared/services/user.service';

@Component({
  selector: 'app-home-greeting',
  templateUrl: './greeting.html',
})
export class HomeGreeting {
  private readonly now = signal(new Date());
  private readonly user = inject(UserService);

  protected readonly greeting = computed(() => {
    const hour = this.now().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  });

  protected readonly userName = this.user.name;

  protected readonly dateLabel = computed(() => {
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(this.now());
  });
}
