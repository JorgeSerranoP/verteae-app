import { Component, computed, inject, signal } from '@angular/core';
import { AppButton } from '../../../shared/components/button/button';
import { AppButtonLink } from '../../../shared/components/button-link/button-link';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { EMAIL_REGEX } from '../../../shared/constants/validation.constants';
import { NotificationService } from '../../../shared/services/notification.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

type Step = 'form' | 'pending';

@Component({
  selector: 'app-settings-account-link',
  imports: [AppButton, AppButtonLink, SettingsSubpageShell],
  templateUrl: './account-link.html',
})
export class SettingsAccountLink {
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routes = APP_ROUTES;

  /** La cuenta ya está vinculada (no anónima): muestra el estado de éxito. */
  protected readonly isLinked = computed(() => !this.supabase.isAnonymous());

  protected readonly step = signal<Step>('form');
  protected readonly email = signal<string>('');
  protected readonly isLoading = signal<boolean>(false);

  protected readonly canSendMagicLink = computed(
    () => EMAIL_REGEX.test(this.email()) && !this.isLoading(),
  );

  protected onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value.trim());
  }

  protected async signInWithGoogle(): Promise<void> {
    this.isLoading.set(true);
    const { error } = await this.supabase.linkWithGoogle();
    if (error) {
      this.notifications.supabaseError(error);
      this.isLoading.set(false);
    }
  }

  protected async sendMagicLink(): Promise<void> {
    if (!this.canSendMagicLink()) return;

    const email = this.email();
    this.isLoading.set(true);
    const { error } = await this.supabase.linkWithMagicLink(email);
    this.isLoading.set(false);
    if (error) {
      this.notifications.supabaseError(error);
    } else {
      this.step.set('pending');
    }
  }

  protected async resend(): Promise<void> {
    await this.sendMagicLink();
  }
}
