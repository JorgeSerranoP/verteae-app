import { effect, inject, Injectable, Signal, signal } from '@angular/core';
import { SwPush } from '@angular/service-worker';
import { environment } from '../../../environments/environment';
import { SettingsService } from './settings.service';
import { SupabaseService } from './supabase.service';

export type PushPermissionState = NotificationPermission | 'unsupported';

@Injectable({ providedIn: 'root' })
export class PushService {
  private readonly swPush = inject(SwPush);
  private readonly supabase = inject(SupabaseService);
  private readonly settings = inject(SettingsService);

  readonly isSupported: boolean = this.swPush.isEnabled && typeof Notification !== 'undefined';

  private readonly _permissionState = signal<PushPermissionState>(
    this.isSupported ? Notification.permission : 'unsupported',
  );
  readonly permissionState: Signal<PushPermissionState> = this._permissionState.asReadonly();

  constructor() {
    effect(() => {
      const remindersEnabled = this.settings.remindersEnabled();
      const reminderTime = this.settings.reminderTime();
      const activeDays = this.settings.activeDays();

      if (this._permissionState() !== 'granted') return;

      this.supabase.updatePushSubscriptionSettings({ remindersEnabled, reminderTime, activeDays });
    });
  }

  /**
   * Requests notification permission from the OS, subscribes to the push
   * service with the VAPID key, and persists the subscription to Supabase.
   */
  async requestAndSubscribe(): Promise<'granted' | 'denied' | 'unsupported'> {
    if (!this.isSupported) return 'unsupported';

    try {
      const sub = await this.swPush.requestSubscription({
        serverPublicKey: environment.vapidPublicKey,
      });

      this._permissionState.set('granted');

      const { endpoint, keys } = sub.toJSON() as {
        endpoint: string;
        keys: { p256dh: string; auth: string };
      };

      await this.supabase.savePushSubscription({
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        reminderTime: this.settings.reminderTime(),
        remindersEnabled: this.settings.remindersEnabled(),
        activeDays: this.settings.activeDays(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      return 'granted';
    } catch {
      const current = Notification.permission as NotificationPermission;
      this._permissionState.set(current);
      return 'denied';
    }
  }

  async unsubscribe(): Promise<void> {
    if (!this.isSupported) return;

    try {
      await this.swPush.unsubscribe();
      await this.supabase.deletePushSubscriptions();
    } catch (err) {
      console.warn('[PushService] unsubscribe failed:', err);
    }
  }
}
