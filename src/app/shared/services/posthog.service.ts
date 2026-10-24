import { computed, Injectable, inject, NgZone, signal } from '@angular/core';
import type { PostHog } from 'posthog-js';
import { environment } from '../../../environments/environment';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { parseStoredJson } from '../utils/storage.utils';

export type AnalyticsConsent = 'undecided' | 'granted' | 'denied';

interface AnalyticsStorage {
  consent: AnalyticsConsent;
}

const POSTHOG_DEFAULTS = '2026-01-30' as const;

@Injectable({ providedIn: 'root' })
export class PosthogService {
  private readonly ngZone = inject(NgZone);
  private client: PostHog | null = null;
  private loadPromise: Promise<PostHog | null> | null = null;

  private readonly _consent = signal<AnalyticsConsent>(this.readConsent());

  readonly consent = this._consent.asReadonly();
  readonly isConfigured = environment.posthogKey.trim().length > 0;
  readonly needsConsent = computed(() => this.isConfigured && this._consent() === 'undecided');
  readonly isEnabled = computed(() => this._consent() === 'granted');

  constructor() {
    if (this._consent() === 'granted') {
      void this.loadClient();
    }
  }

  accept(): void {
    this.setConsent('granted');
  }

  decline(): void {
    this.setConsent('denied');
  }

  setEnabled(enabled: boolean): void {
    this.setConsent(enabled ? 'granted' : 'denied');
  }

  /** Clears the PostHog distinct id after a data wipe or an account switch. Consent is kept. */
  async resetIdentity(): Promise<void> {
    if (this._consent() !== 'granted') return;
    const client = await this.loadClient();
    if (!client || this._consent() !== 'granted') return;
    this.ngZone.runOutsideAngular(() => {
      client.reset();
    });
  }

  private setConsent(consent: Exclude<AnalyticsConsent, 'undecided'>): void {
    this._consent.set(consent);
    this.persistConsent(consent);

    if (consent === 'granted') {
      void this.loadClient().then((client) => {
        if (this._consent() !== 'granted' || !client) return;
        this.ngZone.runOutsideAngular(() => {
          client.opt_in_capturing();
        });
      });
      return;
    }

    const client = this.client;
    if (client) {
      this.ngZone.runOutsideAngular(() => {
        client.opt_out_capturing();
      });
    }
  }

  private loadClient(): Promise<PostHog | null> {
    if (this.client) return Promise.resolve(this.client);
    if (this.loadPromise) return this.loadPromise;
    if (!this.isConfigured || typeof window === 'undefined') {
      return Promise.resolve(null);
    }

    this.loadPromise = this.ngZone.runOutsideAngular(async () => {
      const { default: posthog } = await import('posthog-js');
      if (this._consent() !== 'granted') {
        this.loadPromise = null;
        return null;
      }

      posthog.init(environment.posthogKey, {
        api_host: environment.posthogHost,
        defaults: POSTHOG_DEFAULTS,
        persistence: 'localStorage+cookie',
        person_profiles: 'identified_only',
        disable_session_recording: true,
      });
      this.client = posthog;
      return posthog;
    });

    return this.loadPromise;
  }

  private readConsent(): AnalyticsConsent {
    if (typeof localStorage === 'undefined') return 'undecided';
    const data = parseStoredJson<AnalyticsStorage>(localStorage.getItem(STORAGE_KEYS.analytics));
    if (data?.consent === 'granted' || data?.consent === 'denied') {
      return data.consent;
    }
    return 'undecided';
  }

  private persistConsent(consent: Exclude<AnalyticsConsent, 'undecided'>): void {
    const payload: AnalyticsStorage = { consent };
    localStorage.setItem(STORAGE_KEYS.analytics, JSON.stringify(payload));
  }
}
