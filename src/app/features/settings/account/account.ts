import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton } from '../../../shared/components/button/button';
import { AppButtonSecondary } from '../../../shared/components/button-secondary/button-secondary';
import { SupabaseService } from '../../../shared/services/supabase.service';

type Step = 'form' | 'pending';

@Component({
  selector: 'app-account',
  imports: [AppButton, AppButtonSecondary],
  templateUrl: './account.html',
})
export class Account {
  private readonly router = inject(Router);
  protected readonly supabase = inject(SupabaseService);

  /** La cuenta ya está vinculada (no anónima): muestra el estado de éxito. */
  protected readonly isLinked = computed(() => !this.supabase.isAnonymous());

  protected readonly step = signal<Step>('form');
  protected readonly email = signal<string>('');
  protected readonly errorMsg = signal<string | null>(null);
  protected readonly isLoading = signal<boolean>(false);

  protected onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value.trim());
    this.errorMsg.set(null);
  }

  protected async signInWithGoogle(): Promise<void> {
    this.isLoading.set(true);
    this.errorMsg.set(null);
    const { error } = await this.supabase.linkWithGoogle();
    // Si hay error la redirección no ocurre, mostramos el mensaje
    if (error) {
      this.errorMsg.set(error);
      this.isLoading.set(false);
    }
    // Si no hay error, la redirección OAuth está en curso — no hacemos nada más
  }

  protected async sendMagicLink(): Promise<void> {
    const email = this.email();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      this.errorMsg.set('Introduce un email válido.');
      return;
    }
    this.isLoading.set(true);
    this.errorMsg.set(null);
    const { error } = await this.supabase.linkWithMagicLink(email);
    this.isLoading.set(false);
    if (error) {
      this.errorMsg.set(error);
    } else {
      this.step.set('pending');
    }
  }

  protected async resend(): Promise<void> {
    await this.sendMagicLink();
  }

  protected goToSettings(): void {
    this.router.navigate(['/settings']);
  }
}
