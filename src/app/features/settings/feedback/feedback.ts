import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../shared/components/button/button';
import { NotificationService } from '../../../shared/services/notification.service';
import { SupabaseService } from '../../../shared/services/supabase.service';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

type Step = 'form' | 'success';

@Component({
  selector: 'app-settings-feedback',
  imports: [AppButton, SettingsSubpageShell],
  templateUrl: './feedback.html',
})
export class SettingsFeedback {
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly step = signal<Step>('form');
  protected readonly message = signal<string>('');
  protected readonly isLoading = signal<boolean>(false);

  protected readonly canSubmit = computed(() => {
    const length = this.message().trim().length;
    return length >= 10 && length <= 2000 && !this.isLoading();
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

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
