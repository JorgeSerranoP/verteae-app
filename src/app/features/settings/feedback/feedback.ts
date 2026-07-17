import { Component, computed, inject, signal } from '@angular/core';
import { AppButton } from '../../../shared/components/button/button';
import { AppButtonLink } from '../../../shared/components/button-link/button-link';
import { APP_ROUTES } from '../../../shared/constants/app-routes.constants';
import {
  FEEDBACK_MAX_LENGTH,
  FEEDBACK_MIN_LENGTH,
} from '../../../shared/constants/validation.constants';
import { NotificationService } from '../../../shared/services/notification.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

type Step = 'form' | 'success';

@Component({
  selector: 'app-settings-feedback',
  imports: [AppButton, AppButtonLink, SettingsSubpageShell],
  templateUrl: './feedback.html',
})
export class SettingsFeedback {
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routes = APP_ROUTES;
  protected readonly maxLength = FEEDBACK_MAX_LENGTH;

  protected readonly step = signal<Step>('form');
  protected readonly message = signal<string>('');
  protected readonly isLoading = signal<boolean>(false);

  protected readonly canSubmit = computed(() => {
    const length = this.message().trim().length;
    return length >= FEEDBACK_MIN_LENGTH && length <= FEEDBACK_MAX_LENGTH && !this.isLoading();
  });

  protected onMessageInput(event: Event): void {
    this.message.set((event.target as HTMLTextAreaElement).value);
  }

  protected async submit(): Promise<void> {
    if (!this.canSubmit()) return;

    const text = this.message().trim();
    this.isLoading.set(true);

    const { error } = await this.supabase.submitSuggestion(text);

    this.isLoading.set(false);

    if (error) {
      this.notifications.supabaseError(error);
      return;
    }

    this.step.set('success');
  }
}
