import { computed, Injectable, inject, NgZone, signal } from '@angular/core';
import type { Session, User } from '@supabase/auth-js';
import type { PostHog } from 'posthog-js';
import { environment } from '../../../environments/environment';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { parseStoredJson } from '../utils/storage.utils';
import { SupabaseService } from './supabase.service';

export type AnalyticsConsent = 'undecided' | 'granted' | 'denied';

interface AnalyticsStorage {
  consent: AnalyticsConsent;
}

type LinkedProvider = 'google' | 'email';

const POSTHOG_DEFAULTS = '2026-01-30' as const;

@Injectable({ providedIn: 'root' })
export class PosthogService {
  private readonly ngZone = inject(NgZone);
  private readonly supabase = inject(SupabaseService);
  private client: PostHog | null = null;
  private loadPromise: Promise<PostHog | null> | null = null;
  private identifiedUserId: string | null = null;

  private readonly _consent = signal<AnalyticsConsent>(this.readConsent());

  readonly consent = this._consent.asReadonly();
  readonly isConfigured = environment.posthogKey.trim().length > 0;
  readonly needsConsent = computed(() => this.isConfigured && this._consent() === 'undecided');
  readonly isEnabled = computed(() => this._consent() === 'granted');

  constructor() {
    this.supabase.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') return;
      this.syncSession(session);
    });

    if (this.isConfigured) void this.loadClient();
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

  capture(event: 'onboarding_completed' | 'session_completed'): void {
    if (this._consent() !== 'granted') return;
    void this.loadClient().then((client) => {
      if (!client || this._consent() !== 'granted') return;
      this.ngZone.runOutsideAngular(() => {
        client.capture(event);
      });
    });
  }

  syncSession(session: Session | null): void {
    const user = session?.user;
    if (user && user.is_anonymous === false) {
      this.identify(user.id, linkedAuthProvider(user));
      return;
    }

    // An anonymous boot keeps the distinct id shared with the landing cookie.
    if (this.identifiedUserId) void this.resetIdentity();
  }

  /** Clears the PostHog distinct id after sign-out, a data wipe, or an account switch. Consent is kept. */
  async resetIdentity(): Promise<void> {
    this.identifiedUserId = null;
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

    void this.loadClient().then((client) => {
      if (!client || this._consent() !== consent) return;
      this.ngZone.runOutsideAngular(() => {
        if (consent === 'granted') client.opt_in_capturing();
        else client.opt_out_capturing();
      });
      if (consent === 'granted') void this.identifyCurrentSession();
    });
  }

  private loadClient(): Promise<PostHog | null> {
    if (this.client) return Promise.resolve(this.client);
    if (this.loadPromise) return this.loadPromise;
    if (!this.isConfigured || typeof window === 'undefined') {
      return Promise.resolve(null);
    }

    this.loadPromise = this.ngZone.runOutsideAngular(async () => {
      const { default: posthog } = await import('posthog-js');

      posthog.init(environment.posthogKey, {
        api_host: environment.posthogHost,
        defaults: POSTHOG_DEFAULTS,
        opt_out_capturing_by_default: true,
        opt_out_capturing_persistence_type: 'cookie',
        persistence: 'localStorage+cookie',
        person_profiles: 'identified_only',
        __preview_cookie_wins_on_conflict: true,
        cross_subdomain_cookie: true,
        disable_session_recording: true,
        disable_surveys: true,
        capture_exceptions: false,
        capture_dead_clicks: false,
        capture_performance: false,
        capture_heatmaps: false,
      });
      this.client = posthog;
      this.reconcileConsent(posthog);
      return posthog;
    });

    return this.loadPromise;
  }

  private reconcileConsent(client: PostHog): void {
    const explicit = client.get_explicit_consent_status();

    if (explicit === 'granted' || explicit === 'denied') {
      this._consent.set(explicit);
      this.persistConsent(explicit);
      this.ngZone.runOutsideAngular(() => {
        if (explicit === 'granted') client.opt_in_capturing();
        else client.opt_out_capturing();
      });
    } else {
      const local = this._consent();
      if (local === 'granted' || local === 'denied') {
        this.ngZone.runOutsideAngular(() => {
          if (local === 'granted') client.opt_in_capturing();
          else client.opt_out_capturing();
        });
      }
    }

    if (this._consent() === 'granted') void this.identifyCurrentSession();
  }

  private async identifyCurrentSession(): Promise<void> {
    const session = await this.supabase.getSession();
    this.syncSession(session);
  }

  private identify(userId: string, provider: LinkedProvider | null): void {
    if (this._consent() !== 'granted') return;
    if (this.identifiedUserId === userId) return;

    this.identifiedUserId = userId;
    void this.loadClient().then((client) => {
      if (!client || this._consent() !== 'granted' || this.identifiedUserId !== userId) {
        if (this.identifiedUserId === userId) this.identifiedUserId = null;
        return;
      }
      this.ngZone.runOutsideAngular(() => {
        client.identify(userId, provider ? { auth_provider: provider } : undefined);
      });
    });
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

function linkedAuthProvider(user: User): LinkedProvider | null {
  const linkedIdentity = user.identities?.find((identity) => identity.provider !== 'anonymous');
  const provider = linkedIdentity?.provider ?? user.app_metadata?.provider;
  if (provider === 'google' || provider === 'email') return provider;
  return null;
}
