import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from '../../../../shared/constants/app-routes.constants';
import { NotificationService } from '../../../../shared/services/notification.service';
import { PosthogService } from '../../../../shared/services/posthog.service';
import { ProgressService } from '../../../../shared/services/progress.service';
import { PushService } from '../../../../shared/services/push.service';
import { RoutineService } from '../../../../shared/services/routine.service';
import { SettingsService } from '../../../../shared/services/settings.service';
import { SupabaseService } from '../../../../shared/services/supabase.service';
import { UserService } from '../../../../shared/services/user.service';
import { SettingsDangerRow } from './danger-row/danger-row';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-account-danger',
  templateUrl: './account-danger.html',
  imports: [SettingsDangerRow],
})
export class SettingsAccountDanger {
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);
  private readonly progress = inject(ProgressService);
  private readonly settings = inject(SettingsService);
  private readonly routines = inject(RoutineService);
  private readonly user = inject(UserService);
  private readonly push = inject(PushService);
  private readonly notifications = inject(NotificationService);
  private readonly posthog = inject(PosthogService);

  protected readonly isAnonymous = computed(() => this.supabase.isAnonymous());

  protected async signOut(): Promise<void> {
    await this.push.unsubscribe({ notify: false });
    const { error } = await this.supabase.signOut();
    if (error) {
      this.notifications.supabaseError(error);
      return;
    }

    await this.posthog.resetIdentity();
    this.notifications.success('Sesión cerrada.');
  }

  protected async confirmDelete(): Promise<void> {
    await this.push.unsubscribe({ notify: false });

    const { error } = await this.supabase.resetAllUserData();
    if (error) {
      this.notifications.supabaseError(error);
      return;
    }

    this.clearLocalState();
    await this.router.navigateByUrl(APP_ROUTES.onboarding);
  }

  protected async confirmDeleteLocal(): Promise<void> {
    try {
      const session = await this.supabase.getSession();
      if (session) {
        const { error } = await this.supabase.resetAllUserData();
        if (error) {
          this.notifications.supabaseError(error);
          return;
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch';
      this.notifications.supabaseError({ message });
      return;
    }

    await this.push.unsubscribe({ notify: false });
    this.clearLocalState();
    await this.router.navigateByUrl(APP_ROUTES.onboarding);
  }

  private clearLocalState(): void {
    this.progress.resetProgress();
    this.settings.resetAll();
    this.user.resetAll();
    this.routines.applyRecommendation();
    this.posthog.resetIdentity();
  }
}
