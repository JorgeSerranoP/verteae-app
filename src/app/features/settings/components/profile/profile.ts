import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';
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

  protected goToAccountLink(): void {
    this.router.navigate(['/settings/account']);
  }
}
