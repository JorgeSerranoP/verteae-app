import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { AppButton } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-settings-account',
  templateUrl: './account.html',
  imports: [AppButton],
})
export class SettingsAccount {
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);

  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());
  protected readonly userEmail = computed(() => this.supabase.userEmail());

  protected goToAccount(): void {
    this.router.navigate(['/settings/account']);
  }
}
