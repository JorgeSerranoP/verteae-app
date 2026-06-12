import { Component, inject } from '@angular/core';
import { ProgressService } from '../../../../shared/services/progress.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { SettingsDangerRow } from './danger-row/danger-row';

@Component({
  selector: 'app-settings-data',
  imports: [SettingsDangerRow],
  templateUrl: './data.html',
})
export class SettingsData {
  private readonly progress = inject(ProgressService);
  private readonly supabase = inject(SupabaseService);

  protected confirmReset(): void {
    this.progress.resetProgress();
    this.supabase.deleteAllSessions().catch(() => undefined);
  }
}
