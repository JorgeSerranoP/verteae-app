import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressService } from '../../../../shared/services/progress.service';
import { SettingsService } from '../../../../shared/services/settings.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';
import { SettingsDangerRow } from './danger-row/danger-row';

@Component({
  selector: 'app-settings-data',
  imports: [SettingsDangerRow],
  templateUrl: './data.html',
})
export class SettingsData {
  private readonly progress = inject(ProgressService);
  private readonly settings = inject(SettingsService);
  private readonly user = inject(UserService);
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  protected confirmReset(): void {
    this.progress.resetProgress();
    this.supabase.deleteAllSessions().catch(() => undefined);
  }

  protected confirmDelete(): void {
    this.progress.resetProgress();
    this.settings.resetAll();
    this.user.setName('');
    this.user.resetOnboarding();
    this.supabase.deleteAllSessions().catch(() => undefined);
    this.supabase.resetProfile().catch(() => undefined);
    this.router.navigateByUrl('/onboarding');
  }
}
