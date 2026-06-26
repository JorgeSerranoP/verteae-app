import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../shared/components/button/button';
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

  protected readonly step = signal<Step>('form');
  protected readonly message = signal<string>('');
  protected readonly errorMsg = signal<string | null>(null);
  protected readonly isLoading = signal<boolean>(false);

  protected readonly canSubmit = computed(() => {
    const length = this.message().trim().length;
    return length >= 10 && length <= 2000 && !this.isLoading();
  });

  protected onMessageInput(event: Event): void {
    this.message.set((event.target as HTMLTextAreaElement).value);
    this.errorMsg.set(null);
  }

  protected async submit(): Promise<void> {
    const text = this.message().trim();
    if (text.length < 10) {
      this.errorMsg.set('Escribe al menos 10 caracteres.');
      return;
    }
    if (text.length > 2000) {
      this.errorMsg.set('La sugerencia no puede superar los 2000 caracteres.');
      return;
    }

    this.isLoading.set(true);
    this.errorMsg.set(null);

    const { error } = await this.supabase.submitSuggestion(text);

    this.isLoading.set(false);

    if (error) {
      this.errorMsg.set(error);
      return;
    }

    this.step.set('success');
  }

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
