import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home-greeting',
  templateUrl: './greeting.html',
})
export class HomeGreeting {
  private readonly supabase = inject(SupabaseService);
  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());
  private readonly now = signal(new Date());
  private readonly user = inject(UserService);

  protected readonly greeting = computed(() => {
    const hour = this.now().getHours();
    const salutation = hour < 12 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches';
    const name = this.user.name();
    return name ? `${salutation}, ${name}` : salutation;
  });

  protected readonly dateLabel = computed(() => {
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(this.now());
  });
}
