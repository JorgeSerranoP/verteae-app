import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';
import { NotificationService } from '../../../../shared/services/notification.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';

@Component({
  selector: 'app-settings-profile',
  templateUrl: './profile.html',
  imports: [AppButton],
})
export class SettingsProfile {
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);
  protected readonly user = inject(UserService);

  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());
  protected readonly userEmail = computed(() => this.supabase.userEmail());
  protected readonly authMethodLabel = computed(() => {
    const provider = this.supabase.authProvider();
    if (provider === 'google') return 'Google';
    if (provider === 'email') return 'Enlace mágico';
    return 'Cuenta vinculada';
  });

  protected onNameChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.user.setName(value);
  }

  protected async onNameCommit(event: Event): Promise<void> {
    const value = (event.target as HTMLInputElement).value;
    this.user.setName(value);

    const { error } = await this.supabase.saveProfile({ name: this.user.name() || null });
    if (error) {
      this.notifications.supabaseError(error);
      return;
    }

    this.notifications.success('Nombre guardado.');
  }

  protected goToAccountLink(): void {
    this.router.navigate(['/settings/account']);
  }
}
