import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { disabled, email, FormField, form, required, submit } from '@angular/forms/signals';
import { AppButton } from '../../../shared/components/button/button';
import { AppButtonLink } from '../../../shared/components/button-link/button-link';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { NotificationService } from '../../../shared/services/notification.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

type Step = 'form' | 'pending';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-account-link',
  imports: [AppButton, AppButtonLink, FormField, SettingsSubpageShell],
  templateUrl: './account-link.html',
})
export class SettingsAccountLink {
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routes = APP_ROUTES;

  /** La cuenta ya está vinculada (no anónima): muestra el estado de éxito. */
  protected readonly isLinked = computed(() => !this.supabase.isAnonymous());

  protected readonly step = signal<Step>('form');
  protected readonly isLoading = signal<boolean>(false);

  protected readonly model = signal({ email: '' });
  protected readonly magicLinkForm = form(this.model, (p) => {
    required(p.email, { message: 'Introduce tu correo' });
    email(p.email, { message: 'Introduce un correo válido' });
    disabled(p.email, () => this.isLoading());
  });

  protected readonly canSendMagicLink = computed(
    () => this.magicLinkForm().valid() && !this.isLoading(),
  );

  protected readonly emailError = computed(() => {
    const field = this.magicLinkForm.email();
    if (!field.touched() || field.valid()) return null;
    return field.errors()[0]?.message ?? 'Correo no válido';
  });

  protected async signInWithGoogle(): Promise<void> {
    this.isLoading.set(true);
    const { error } = await this.supabase.linkWithGoogle();
    if (error) {
      this.notifications.supabaseError(error);
      this.isLoading.set(false);
    }
  }

  protected sendMagicLink(): void {
    void submit(this.magicLinkForm, async () => {
      const address = this.model().email.trim();
      this.isLoading.set(true);
      const { error } = await this.supabase.linkWithMagicLink(address);
      this.isLoading.set(false);
      if (error) {
        this.notifications.supabaseError(error);
        return;
      }
      this.step.set('pending');
    });
  }

  protected resend(): void {
    this.sendMagicLink();
  }
}
