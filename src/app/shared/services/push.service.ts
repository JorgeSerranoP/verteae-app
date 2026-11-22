import { effect, inject, Injectable, Signal, signal } from '@angular/core';
import { SwPush } from '@angular/service-worker';
import { environment } from '../../../environments/environment';
import { PushPermissionState } from '../models/push.model';
import type { SupabaseFailure } from '../utils/supabase-error.utils';
import { LoggerService } from './logger.service';
import { NotificationService } from './notification.service';
import { SettingsService } from './settings.service';
import { SupabaseService } from './supabase.service';

export type PushSubscribeResult = 'granted' | 'denied' | 'unsupported';

const SYNC_ERROR_DEBOUNCE_MS = 1000;

@Injectable({ providedIn: 'root' })
export class PushService {
  private readonly swPush = inject(SwPush);
  private readonly supabase = inject(SupabaseService);
  private readonly settings = inject(SettingsService);
  private readonly notifications = inject(NotificationService);
  private readonly logger = inject(LoggerService);

  readonly isSupported: boolean = this.swPush.isEnabled && typeof Notification !== 'undefined';

  private readonly _permissionState = signal<PushPermissionState>(
    this.isSupported ? Notification.permission : 'unsupported',
  );
  readonly permissionState: Signal<PushPermissionState> = this._permissionState.asReadonly();

  private syncErrorTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const remindersEnabled = this.settings.remindersEnabled();
      const reminderTime = this.settings.reminderTime();
      const activeDays = this.settings.activeDays();

      if (this._permissionState() !== 'granted') return;

      void this.syncSubscriptionSettings({ remindersEnabled, reminderTime, activeDays });
    });
  }

  /**
   * Requests notification permission from the OS, subscribes to the push
   * service with the VAPID key, and persists the subscription to Supabase.
   */
  async requestAndSubscribe(): Promise<PushSubscribeResult> {
    if (!this.isSupported) {
      this.notifications.info('Los recordatorios push no están disponibles en este entorno.');
      return 'unsupported';
    }

    try {
      const sub = await this.swPush.requestSubscription({
        serverPublicKey: environment.vapidPublicKey,
      });

      this._permissionState.set('granted');

      const { endpoint, keys } = sub.toJSON() as {
        endpoint: string;
        keys: { p256dh: string; auth: string };
      };

      const { error } = await this.supabase.savePushSubscription({
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        reminderTime: this.settings.reminderTime(),
        remindersEnabled: this.settings.remindersEnabled(),
        activeDays: this.settings.activeDays(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });

      if (error) {
        this.logger.error('savePushSubscription failed', error);
        this.notifications.supabaseError(error);
        return 'denied';
      }

      this.notifications.success('Recordatorios activados.');
      return 'granted';
    } catch (err) {
      this.logger.warn('requestAndSubscribe failed', err);
      const current = Notification.permission as NotificationPermission;
      this._permissionState.set(current);

      if (current === 'denied') {
        this.notifications.error(
          'Activa las notificaciones en los ajustes del sistema para recibir recordatorios.',
        );
      } else {
        this.notifications.error('No se pudieron activar los recordatorios.');
      }

      return 'denied';
    }
  }

  async unsubscribe(options?: { notify?: boolean }): Promise<{ error: SupabaseFailure | null }> {
    const notify = options?.notify ?? true;
    if (!this.isSupported) return { error: null };

    try {
      await this.swPush.unsubscribe();
    } catch (err) {
      this.logger.warn('SwPush unsubscribe failed', err);
    }

    const { error } = await this.supabase.deletePushSubscriptions();
    if (error) {
      this.logger.error('deletePushSubscriptions failed', error);
      if (notify) {
        this.notifications.supabaseError(error);
      }
      return { error };
    }

    return { error: null };
  }

  private async syncSubscriptionSettings(settings: {
    remindersEnabled: boolean;
    reminderTime: string;
    activeDays: boolean[];
  }): Promise<void> {
    const { error } = await this.supabase.updatePushSubscriptionSettings(settings);
    if (error) {
      this.logger.error('updatePushSubscriptionSettings failed', error);
      this.scheduleSyncErrorToast();
    }
  }

  private scheduleSyncErrorToast(): void {
    if (this.syncErrorTimer) {
      clearTimeout(this.syncErrorTimer);
    }

    this.syncErrorTimer = setTimeout(() => {
      this.notifications.error('No se han guardado los recordatorios. Inténtalo de nuevo.');
      this.syncErrorTimer = null;
    }, SYNC_ERROR_DEBOUNCE_MS);
  }
}
