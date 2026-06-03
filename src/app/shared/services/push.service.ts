import { inject, Injectable, Signal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SwPush } from '@angular/service-worker';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';

export type PushPermissionState = NotificationPermission | 'unsupported';

@Injectable({ providedIn: 'root' })
export class PushService {
  private readonly swPush = inject(SwPush);

  readonly isSupported: boolean = this.swPush.isEnabled && typeof Notification !== 'undefined';

  private readonly _permissionState = signal<PushPermissionState>(
    this.isSupported ? Notification.permission : 'unsupported',
  );
  readonly permissionState: Signal<PushPermissionState> = this._permissionState.asReadonly();

  /**
   * Requests notification permission from the OS and subscribes to the push
   * service using the configured VAPID public key.
   */
  async requestAndSubscribe(): Promise<'granted' | 'denied' | 'unsupported'> {
    if (!this.isSupported) return 'unsupported';

    try {
      const sub = await this.swPush.requestSubscription({
        serverPublicKey: environment.vapidPublicKey,
      });

      this._permissionState.set('granted');

      // Log subscription JSON for backend integration (Phase 2).
      console.info('[PushService] Subscription created — send to backend:', sub.toJSON());

      return 'granted';
    } catch {
      // Read the real permission state so the UI signal stays accurate.
      // Could be 'denied' (user blocked) or 'default' (user dismissed the dialog).
      const current = Notification.permission as NotificationPermission;
      this._permissionState.set(current);
      return 'denied';
    }
  }

  async unsubscribe(): Promise<void> {
    if (!this.isSupported) return;

    try {
      await this.swPush.unsubscribe();
    } catch (err) {
      console.warn('[PushService] unsubscribe failed:', err);
    }
  }
}
