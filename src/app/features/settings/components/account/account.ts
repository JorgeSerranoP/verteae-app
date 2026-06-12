import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';
import { ProgressService } from '../../../../shared/services/progress.service';
import { PushService } from '../../../../shared/services/push.service';
import { SettingsService } from '../../../../shared/services/settings.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';
import { SettingsDangerRow } from '../data/danger-row/danger-row';

@Component({
  selector: 'app-settings-account',
  templateUrl: './account.html',
  imports: [AppButton, SettingsDangerRow],
})
export class SettingsAccount {
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);
  private readonly progress = inject(ProgressService);
  private readonly settings = inject(SettingsService);
  private readonly user = inject(UserService);
  private readonly push = inject(PushService);

  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());
  protected readonly userEmail = computed(() => this.supabase.userEmail());
  protected readonly authMethodLabel = computed(() => {
    const provider = this.supabase.authProvider();
    if (provider === 'google') return 'Google';
    if (provider === 'email') return 'Enlace mágico';
    return 'Cuenta vinculada';
  });

  protected goToAccount(): void {
    this.router.navigate(['/settings/account']);
  }

  protected signOut(): void {
    // TODO: implementar cierre de sesión
  }

  protected async confirmDelete(): Promise<void> {
    this.progress.resetProgress();
    this.settings.resetAll();
    this.user.resetAll();

    await this.push.unsubscribe();
    await this.supabase.resetAllUserData();

    await this.router.navigateByUrl('/onboarding');
  }
}
