import { Injectable, signal } from '@angular/core';
import {
  AuthError,
  AuthImplicitGrantRedirectError,
  type AuthChangeEvent,
  Session,
  User,
} from '@supabase/auth-js';
import { PostgrestError } from '@supabase/postgrest-js';
import { environment } from '../../../environments/environment';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import type { Goal } from '../models/user.model';
import {
  createSupabaseLiteClient,
  type SupabaseLiteClient,
} from '../utils/create-supabase-lite-client';
import { SUPABASE_ERROR_NO_SESSION, type SupabaseFailure } from '../utils/supabase-error.utils';

const AUTH_REDIRECT_ERROR_KEYS = ['error', 'error_code', 'error_description'] as const;

export interface ProfileData {
  name: string | null;
  goal: Goal | null;
  onboarding_completed: boolean;
}

export interface SaveSessionData {
  date: string; // 'YYYY-MM-DD'
  routineId: string;
  durationSeconds: number;
}

export type AuthProvider = 'google' | 'email';

export interface PushSubscriptionData {
  endpoint: string;
  p256dh: string;
  auth: string;
  reminderTime: string; // 'HH:MM'
  remindersEnabled: boolean;
  activeDays: boolean[]; // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
  timezone: string; // IANA, e.g. 'Europe/Madrid'
}

export interface LoadResult<T> {
  data: T;
  error: SupabaseFailure | null;
}

export interface MutationResult {
  error: SupabaseFailure | null;
}

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly client: SupabaseLiteClient = createSupabaseLiteClient(
    environment.supabaseUrl,
    environment.supabaseKey,
    { auth: { persistSession: true, autoRefreshToken: true } },
  );

  private readonly _isAnonymous = signal<boolean>(true);
  readonly isAnonymous = this._isAnonymous.asReadonly();

  private readonly _userEmail = signal<string | null>(null);
  readonly userEmail = this._userEmail.asReadonly();

  private readonly _authProvider = signal<AuthProvider | null>(null);
  readonly authProvider = this._authProvider.asReadonly();

  constructor() {
    this.client.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      this.syncAuthState(session?.user ?? null);
    });
  }

  private syncAuthState(user: User | null): void {
    this._isAnonymous.set(user?.is_anonymous ?? true);
    this._userEmail.set(user?.email ?? null);
    this._authProvider.set(resolveAuthProvider(user));
  }

  // ─── Auth ────────────────────────────────────────────────────────────────────

  /**
   * Lazy anonymous sign-in: reuses an existing session, otherwise creates one.
   * Call only before the first cloud write (or account link) — not on every boot.
   */
  async ensureAnonymousSession(): Promise<MutationResult> {
    const { data } = await this.client.auth.getSession();
    if (data.session) {
      this.noteAccountUserId(data.session.user.id);
      return { error: null };
    }

    const { data: created, error } = await this.client.auth.signInAnonymously();
    if (created.session) this.noteAccountUserId(created.session.user.id);
    return { error: mapAuthError(error) };
  }

  getSession(): Promise<Session | null> {
    return this.client.auth.getSession().then(({ data }) => data.session);
  }

  onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void): void {
    this.client.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) =>
      callback(event, session),
    );
  }

  async linkWithGoogle(): Promise<MutationResult> {
    const ensured = await this.ensureAnonymousSession();
    if (ensured.error) return ensured;

    const { error } = await this.client.auth.linkIdentity({
      provider: 'google',
      options: { redirectTo: accountRedirect() },
    });
    return { error: mapAuthError(error) };
  }

  /** Signs into an existing Google account. Does not attach the identity to the anonymous user. */
  async signInWithGoogle(): Promise<MutationResult> {
    const { error } = await this.client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: accountRedirect() },
    });
    return { error: mapAuthError(error) };
  }

  async linkWithMagicLink(email: string): Promise<MutationResult> {
    const ensured = await this.ensureAnonymousSession();
    if (ensured.error) return ensured;

    const { error } = await this.client.auth.updateUser(
      { email },
      { emailRedirectTo: accountRedirect() },
    );
    return { error: mapAuthError(error) };
  }

  /** Sends a magic link that signs into an existing email account. */
  async signInWithMagicLink(email: string): Promise<MutationResult> {
    const { error } = await this.client.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: accountRedirect(),
      },
    });
    return { error: mapAuthError(error) };
  }

  /**
   * Reads an OAuth or magic-link error left in the redirect URL.
   * Clears those params so a refresh does not surface the same error again.
   */
  async consumeAuthRedirect(): Promise<SupabaseFailure | null> {
    const { error } = await this.client.auth.initialize();
    const code = authErrorCode(error) ?? readAuthRedirectErrorCode();
    if (!error && !code) return null;

    stripAuthRedirectError();
    if (!code) return error ? { message: error.message } : null;
    return { message: error?.message ?? '', code };
  }

  /** User id from the last bootstrap that applied this account's cloud data. */
  rememberedUserId(): string | null {
    return localStorage.getItem(STORAGE_KEYS.authUser);
  }

  commitRememberedUserId(userId: string): void {
    localStorage.setItem(STORAGE_KEYS.authUser, userId);
  }

  /** Records the anonymous user id once, before a later sign-in can replace the session. */
  private noteAccountUserId(userId: string): void {
    if (localStorage.getItem(STORAGE_KEYS.authUser)) return;
    localStorage.setItem(STORAGE_KEYS.authUser, userId);
  }

  /** Signs out the linked account. Next cloud write creates a fresh anonymous session. */
  async signOut(): Promise<MutationResult> {
    try {
      const { error: signOutError } = await this.client.auth.signOut();
      if (signOutError) return { error: mapAuthError(signOutError) };
      return { error: null };
    } catch {
      return { error: { message: 'No se pudo cerrar sesión.', code: 'sign_out_failed' } };
    }
  }

  // ─── Profile ─────────────────────────────────────────────────────────────────

  async loadProfile(): Promise<LoadResult<ProfileData | null>> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { data: null, error: null };

    const { data, error } = await this.client
      .from('profiles')
      .select('name, goal, onboarding_completed')
      .eq('id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return { data: null, error: null };
      return { data: null, error: mapPostgrestError(error) };
    }

    return { data: data as ProfileData, error: null };
  }

  async saveProfile(profile: Partial<ProfileData>): Promise<MutationResult> {
    const auth = await this.requireUserId();
    if (!auth.ok) return { error: auth.error };

    const { error } = await this.client
      .from('profiles')
      .upsert(
        { id: auth.userId, ...profile, updated_at: new Date().toISOString() },
        { onConflict: 'id' },
      );

    return { error: mapPostgrestError(error) };
  }

  // ─── Sessions ────────────────────────────────────────────────────────────────

  async saveSession(data: SaveSessionData): Promise<MutationResult> {
    const auth = await this.requireUserId();
    if (!auth.ok) return { error: auth.error };

    const { error } = await this.client.from('sessions').upsert(
      {
        user_id: auth.userId,
        date: data.date,
        routine_id: data.routineId,
        duration_seconds: data.durationSeconds,
        completed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,date' },
    );

    return { error: mapPostgrestError(error) };
  }

  async loadCompletedDates(): Promise<LoadResult<string[]>> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { data: [], error: null };

    const { data, error } = await this.client
      .from('sessions')
      .select('date')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error || !data) return { data: [], error: mapPostgrestError(error) };
    return { data: data.map((row: { date: string }) => row.date), error: null };
  }

  async loadSessionDurations(): Promise<LoadResult<SaveSessionData[]>> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { data: [], error: null };

    const { data, error } = await this.client
      .from('sessions')
      .select('date, routine_id, duration_seconds')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error || !data) return { data: [], error: mapPostgrestError(error) };
    return {
      data: data.map(
        (row: { date: string; routine_id: string; duration_seconds: number | null }) => ({
          date: row.date,
          routineId: row.routine_id,
          durationSeconds: row.duration_seconds ?? 0,
        }),
      ),
      error: null,
    };
  }

  async deleteAllSessions(): Promise<MutationResult> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: null };

    const { error } = await this.client.from('sessions').delete().eq('user_id', userId);
    return { error: mapPostgrestError(error) };
  }

  async resetProfile(): Promise<MutationResult> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: null };

    const { error } = await this.client.from('profiles').upsert(
      {
        id: userId,
        name: null,
        goal: null,
        onboarding_completed: false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );
    return { error: mapPostgrestError(error) };
  }

  // ─── Suggestions ─────────────────────────────────────────────────────────────

  async submitSuggestion(message: string): Promise<MutationResult> {
    const auth = await this.requireUserId();
    if (!auth.ok) return { error: auth.error };

    const { error } = await this.client.from('suggestions').insert({
      user_id: auth.userId,
      message,
    });

    return { error: mapPostgrestError(error) };
  }

  // ─── Push subscriptions ───────────────────────────────────────────────────────

  async savePushSubscription(data: PushSubscriptionData): Promise<MutationResult> {
    const auth = await this.requireUserId();
    if (!auth.ok) return { error: auth.error };

    const { error } = await this.client.from('push_subscriptions').upsert(
      {
        user_id: auth.userId,
        endpoint: data.endpoint,
        p256dh: data.p256dh,
        auth: data.auth,
        reminder_time: data.reminderTime,
        reminders_enabled: data.remindersEnabled,
        active_days: data.activeDays,
        timezone: data.timezone,
      },
      { onConflict: 'user_id,endpoint' },
    );

    return { error: mapPostgrestError(error) };
  }

  async updatePushSubscriptionSettings(
    settings: Pick<PushSubscriptionData, 'reminderTime' | 'remindersEnabled' | 'activeDays'>,
  ): Promise<MutationResult> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: null };

    const { error } = await this.client
      .from('push_subscriptions')
      .update({
        reminder_time: settings.reminderTime,
        reminders_enabled: settings.remindersEnabled,
        active_days: settings.activeDays,
      })
      .eq('user_id', userId);

    return { error: mapPostgrestError(error) };
  }

  async deletePushSubscriptions(): Promise<MutationResult> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: null };

    const { error } = await this.client.from('push_subscriptions').delete().eq('user_id', userId);

    return { error: mapPostgrestError(error) };
  }

  /** Deletes all cloud user data and signs out (no new anonymous session until next write). */
  async resetAllUserData(): Promise<MutationResult> {
    const [sessionsResult, pushResult, profileResult] = await Promise.all([
      this.deleteAllSessions(),
      this.deletePushSubscriptions(),
      this.resetProfile(),
    ]);

    const error = sessionsResult.error ?? pushResult.error ?? profileResult.error ?? null;
    if (error) {
      return { error };
    }

    return this.signOut();
  }

  /** Ensures anonymous (or existing) session and returns the user id for writes. */
  private async requireUserId(): Promise<
    { ok: true; userId: string } | { ok: false; error: SupabaseFailure }
  > {
    const ensured = await this.ensureAnonymousSession();
    if (ensured.error) return { ok: false, error: ensured.error };

    const userId = (await this.getSession())?.user.id;
    if (!userId) return { ok: false, error: noSessionFailure() };
    return { ok: true, userId };
  }
}

function noSessionFailure(): SupabaseFailure {
  return { message: SUPABASE_ERROR_NO_SESSION, code: 'no_session' };
}

function accountRedirect(): string {
  return `${window.location.origin}/settings/account`;
}

function authErrorCode(error: AuthError | null): string | undefined {
  if (!error) return undefined;
  if (error.code) return error.code;
  if (error instanceof AuthImplicitGrantRedirectError) return error.details?.code;
  return undefined;
}

function mapAuthError(error: AuthError | null): SupabaseFailure | null {
  if (!error) return null;
  const code = authErrorCode(error);
  if (code) return { message: error.message, code };
  return { message: error.message };
}

function readAuthRedirectErrorCode(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const url = new URL(window.location.href);
  const fromQuery = url.searchParams.get('error_code');
  if (fromQuery) return fromQuery;
  if (url.hash.length <= 1) return undefined;
  return new URLSearchParams(url.hash.slice(1)).get('error_code') ?? undefined;
}

function stripAuthRedirectError(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  for (const key of AUTH_REDIRECT_ERROR_KEYS) url.searchParams.delete(key);
  if (url.hash.length > 1) {
    const hashParams = new URLSearchParams(url.hash.slice(1));
    for (const key of AUTH_REDIRECT_ERROR_KEYS) hashParams.delete(key);
    const next = hashParams.toString();
    url.hash = next ? `#${next}` : '';
  }
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

function mapPostgrestError(error: PostgrestError | null): SupabaseFailure | null {
  if (!error) return null;
  return { message: error.message, code: error.code };
}

function resolveAuthProvider(user: User | null): AuthProvider | null {
  if (!user || user.is_anonymous) return null;

  const linkedIdentity = user.identities?.find((identity) => identity.provider !== 'anonymous');
  const provider = linkedIdentity?.provider ?? user.app_metadata?.provider;

  if (provider === 'google') return 'google';
  if (provider === 'email') return 'email';
  return null;
}
