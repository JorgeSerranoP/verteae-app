import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import {
  disabled,
  FormField,
  form,
  maxLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-feedback',
  imports: [AppButton, AppButtonLink, FormField, SettingsSubpageShell],
  templateUrl: './feedback.html',
})
export class SettingsFeedback {
  private readonly supabase = inject(SupabaseService);
  private readonly notifications = inject(NotificationService);

  protected readonly routes = APP_ROUTES;
  protected readonly maxLength = FEEDBACK_MAX_LENGTH;
  protected readonly minLength = FEEDBACK_MIN_LENGTH;

  protected readonly step = signal<Step>('form');
  protected readonly isLoading = signal<boolean>(false);

  protected readonly model = signal({ message: '' });
  protected readonly feedbackForm = form(this.model, (p) => {
    required(p.message, { message: 'Escribe tu sugerencia' });
    maxLength(p.message, FEEDBACK_MAX_LENGTH, {
      message: `Máximo ${FEEDBACK_MAX_LENGTH} caracteres`,
    });
    validate(p.message, ({ value }) => {
      const length = value().trim().length;
      if (length > 0 && length < FEEDBACK_MIN_LENGTH) {
        return { kind: 'minLength', message: `Mínimo ${FEEDBACK_MIN_LENGTH} caracteres` };
      }
      return undefined;
    });
    disabled(p.message, () => this.isLoading());
  });

  protected readonly canSubmit = computed(() => this.feedbackForm().valid() && !this.isLoading());

  protected readonly messageLength = computed(() => this.model().message.trim().length);

  protected readonly messageError = computed(() => {
    const field = this.feedbackForm.message();
    if (!field.touched() || field.valid()) return null;
    return field.errors()[0]?.message ?? 'Revisa tu mensaje';
  });

  protected onSubmit(): void {
    void submit(this.feedbackForm, async () => {
      const text = this.model().message.trim();
      this.isLoading.set(true);
      const { error } = await this.supabase.submitSuggestion(text);
      this.isLoading.set(false);

      if (error) {
        this.notifications.supabaseError(error);
        return;
      }

      this.step.set('success');
    });
  }
}
