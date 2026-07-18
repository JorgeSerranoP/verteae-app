import {
  Component,
  computed,
  effect,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { AppButtonLink } from '../../../../shared/components/button-link/button-link';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';
import { NotificationService } from '../../../../shared/services/notification.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-profile',
  templateUrl: './profile.html',
  imports: [AppButtonLink, FormField],
})
export class SettingsProfile {
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);
  protected readonly user = inject(UserService);

  protected readonly routes = APP_ROUTES;

  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());
  protected readonly userEmail = computed(() => this.supabase.userEmail());
  protected readonly authMethodLabel = computed(() => {
    const provider = this.supabase.authProvider();
    if (provider === 'google') return 'Google';
    if (provider === 'email') return 'Enlace mágico';
    return 'Cuenta vinculada';
  });

  protected readonly model = signal({ name: this.user.name() });
  protected readonly profileForm = form(this.model);

  constructor() {
    effect(() => {
      this.user.setName(this.model().name);
    });
  }

  protected onNameCommit(): void {
    void submit(this.profileForm, async () => {
      const name = this.model().name;
      this.user.setName(name);

      const { error } = await this.supabase.saveProfile({ name: name || null });
      if (error) {
        this.notifications.supabaseError(error);
        return;
      }

      this.notifications.success('Nombre guardado.');
    });
  }
}
