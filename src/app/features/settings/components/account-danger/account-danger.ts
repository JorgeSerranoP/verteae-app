import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressService } from '../../../../shared/services/progress.service';
import { PushService } from '../../../../shared/services/push.service';
import { SettingsService } from '../../../../shared/services/settings.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';
import { SettingsDangerRow } from './danger-row/danger-row';

@Component({
  selector: 'app-settings-account-danger',
  templateUrl: './account-danger.html',
  imports: [SettingsDangerRow],
})
export class SettingsAccountDanger {
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);
  private readonly progress = inject(ProgressService);
  private readonly settings = inject(SettingsService);
  private readonly user = inject(UserService);
  private readonly push = inject(PushService);

  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());

  protected async signOut(): Promise<void> {
    await this.push.unsubscribe();
    await this.supabase.signOut();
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
