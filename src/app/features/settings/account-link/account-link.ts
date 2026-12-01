import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { disabled, email, FormField, form, required, submit } from '@angular/forms/signals';
import { AppButton } from '../../../shared/components/button/button';
import { AppButtonLink } from '../../../shared/components/button-link/button-link';
import {
  AppSheet,
  SheetActionsSlot,
  SheetSubtitleSlot,
  SheetTitleSlot,
} from '../../../shared/components/sheet/sheet';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import { NotificationService } from '../../../shared/services/notification.service';
import {
  clearAccountLinkPending,
  markAccountLinkPending,
} from '../../../shared/services/posthog.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { isExistingAccountError } from '../../../shared/utils/supabase-error.utils';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

type Step = 'form' | 'pending';
type PendingIntent = 'link' | 'sign-in';
type AccountProvider = 'google' | 'email';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-account-link',
  imports: [
    AppButton,
    AppButtonLink,
    AppSheet,
    FormField,
    SettingsSubpageShell,
    SheetActionsSlot,
    SheetSubtitleSlot,
    SheetTitleSlot,
  ],
  templateUrl: './account-link.html',
})
export class SettingsAccountLink {
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routes = APP_ROUTES;

  /** La cuenta ya está vinculada (no anónima): muestra el estado de éxito. */
  protected readonly isLinked = computed(() => !this.supabase.isAnonymous());

  protected readonly step = signal<Step>('form');
  protected readonly pendingIntent = signal<PendingIntent>('link');
  protected readonly isLoading = signal<boolean>(false);
  protected readonly existingAccountOpen = signal(false);
  private readonly pendingProvider = signal<AccountProvider | null>(null);

  constructor() {
    void this.captureAuthRedirect();
  }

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
    markAccountLinkPending();
    const { error } = await this.supabase.linkWithGoogle();
    if (!error) return;

    clearAccountLinkPending();

    this.isLoading.set(false);
    if (isExistingAccountError(error.code)) {
      this.openExistingAccount('google');
      return;
    }
    this.notifications.supabaseError(error);
  }

  protected sendMagicLink(): void {
    void submit(this.magicLinkForm, async () => {
      const address = this.model().email.trim();
      this.isLoading.set(true);
      markAccountLinkPending();
      const { error } = await this.supabase.linkWithMagicLink(address);
      this.isLoading.set(false);
      if (error) {
        clearAccountLinkPending();
        if (isExistingAccountError(error.code)) {
          this.openExistingAccount('email');
          return;
        }
        this.notifications.supabaseError(error);
        return;
      }
      this.pendingIntent.set('link');
      this.step.set('pending');
    });
  }

  protected resend(): void {
    if (this.pendingIntent() === 'sign-in') {
      void this.sendSignInLink();
      return;
    }
    this.sendMagicLink();
  }

  protected dismissExistingAccount(): void {
    this.existingAccountOpen.set(false);
    this.pendingProvider.set(null);
  }

  protected async confirmExistingAccount(): Promise<void> {
    const provider = this.pendingProvider();
    this.existingAccountOpen.set(false);
    this.isLoading.set(true);

    if (provider === 'email') {
      await this.sendSignInLink();
      return;
    }

    markAccountLinkPending();
    const { error } = await this.supabase.signInWithGoogle();
    if (error) {
      clearAccountLinkPending();
      this.notifications.supabaseError(error);
      this.isLoading.set(false);
    }
  }

  private async captureAuthRedirect(): Promise<void> {
    const failure = await this.supabase.consumeAuthRedirect();
    if (!failure) return;
    clearAccountLinkPending();
    if (isExistingAccountError(failure.code)) {
      this.openExistingAccount('google');
      return;
    }
    this.notifications.supabaseError(failure);
  }

  private openExistingAccount(provider: AccountProvider): void {
    this.pendingProvider.set(provider);
    this.existingAccountOpen.set(true);
  }

  private async sendSignInLink(): Promise<void> {
    const address = this.model().email.trim();
    this.isLoading.set(true);
    markAccountLinkPending();
    const { error } = await this.supabase.signInWithMagicLink(address);
    this.isLoading.set(false);
    if (error) {
      clearAccountLinkPending();
      this.notifications.supabaseError(error);
      return;
    }
    this.pendingIntent.set('sign-in');
    this.step.set('pending');
  }
}
