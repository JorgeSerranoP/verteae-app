import { Injectable, signal } from '@angular/core';
import { createClient, Session, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import type { Goal } from '../models/user.model';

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

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly client: SupabaseClient = createClient(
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
    this.client.auth.onAuthStateChange((_event, session) => {
      this.syncAuthState(session?.user ?? null);
    });
  }

  private syncAuthState(user: User | null): void {
    this._isAnonymous.set(user?.is_anonymous ?? true);
    this._userEmail.set(user?.email ?? null);
    this._authProvider.set(resolveAuthProvider(user));
  }

  // ─── Auth ────────────────────────────────────────────────────────────────────

  async signInAnonymously(): Promise<void> {
    const { data } = await this.client.auth.getSession();
    if (data.session) return; // ya hay sesión activa
    await this.client.auth.signInAnonymously();
  }

  getSession(): Promise<Session | null> {
    return this.client.auth.getSession().then(({ data }) => data.session);
  }

  onAuthStateChange(callback: (session: Session | null) => void): void {
    this.client.auth.onAuthStateChange((_event, session) => callback(session));
  }

  async linkWithGoogle(): Promise<{ error: string | null }> {
    const { error } = await this.client.auth.linkIdentity({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/settings/account` },
    });
    return { error: error?.message ?? null };
  }

  async linkWithMagicLink(email: string): Promise<{ error: string | null }> {
    const { error } = await this.client.auth.updateUser({ email });
    return { error: error?.message ?? null };
  }

  /** Signs out the linked account and starts a fresh anonymous session. */
  async signOut(): Promise<void> {
    await this.client.auth.signOut().catch(() => undefined);
    await this.signInAnonymously().catch(() => undefined);
  }

  // ─── Profile ─────────────────────────────────────────────────────────────────

  async loadProfile(): Promise<ProfileData | null> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return null;

    const { data, error } = await this.client
      .from('profiles')
      .select('name, goal, onboarding_completed')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return data as ProfileData;
  }

  async saveProfile(profile: Partial<ProfileData>): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client
      .from('profiles')
      .upsert(
        { id: userId, ...profile, updated_at: new Date().toISOString() },
        { onConflict: 'id' },
      );

    return { error: error?.message ?? null };
  }

  // ─── Sessions ────────────────────────────────────────────────────────────────

  async saveSession(data: SaveSessionData): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client.from('sessions').upsert(
      {
        user_id: userId,
        date: data.date,
        routine_id: data.routineId,
        duration_seconds: data.durationSeconds,
        completed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,date' },
    );

    return { error: error?.message ?? null };
  }

  async loadCompletedDates(): Promise<string[]> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return [];

    const { data, error } = await this.client
      .from('sessions')
      .select('date')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error || !data) return [];
    return data.map((row: { date: string }) => row.date);
  }

  async loadSessionDurations(): Promise<SaveSessionData[]> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return [];

    const { data, error } = await this.client
      .from('sessions')
      .select('date, routine_id, duration_seconds')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error || !data) return [];
    return data.map(
      (row: { date: string; routine_id: string; duration_seconds: number | null }) => ({
        date: row.date,
        routineId: row.routine_id,
        durationSeconds: row.duration_seconds ?? 0,
      }),
    );
  }

  async deleteAllSessions(): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client.from('sessions').delete().eq('user_id', userId);
    return { error: error?.message ?? null };
  }

  async resetProfile(): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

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
    return { error: error?.message ?? null };
  }

  // ─── Suggestions ─────────────────────────────────────────────────────────────

  async submitSuggestion(message: string): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client.from('suggestions').insert({
      user_id: userId,
      message,
    });

    return { error: error?.message ?? null };
  }

  // ─── Push subscriptions ───────────────────────────────────────────────────────

  async savePushSubscription(data: PushSubscriptionData): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client.from('push_subscriptions').upsert(
      {
        user_id: userId,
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

    return { error: error?.message ?? null };
  }

  async updatePushSubscriptionSettings(
    settings: Pick<PushSubscriptionData, 'reminderTime' | 'remindersEnabled' | 'activeDays'>,
  ): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client
      .from('push_subscriptions')
      .update({
        reminder_time: settings.reminderTime,
        reminders_enabled: settings.remindersEnabled,
        active_days: settings.activeDays,
      })
      .eq('user_id', userId);

    return { error: error?.message ?? null };
  }

  async deletePushSubscriptions(): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client.from('push_subscriptions').delete().eq('user_id', userId);

    return { error: error?.message ?? null };
  }

  /** Deletes all cloud user data, signs out, and starts a fresh anonymous session. */
  async resetAllUserData(): Promise<void> {
    await Promise.all([
      this.deleteAllSessions(),
      this.deletePushSubscriptions(),
      this.resetProfile(),
    ]).catch(() => undefined);

    await this.signOut();
  }
}

function resolveAuthProvider(user: User | null): AuthProvider | null {
  if (!user || user.is_anonymous) return null;

  const linkedIdentity = user.identities?.find((identity) => identity.provider !== 'anonymous');
  const provider = linkedIdentity?.provider ?? user.app_metadata?.provider;

  if (provider === 'google') return 'google';
  if (provider === 'email') return 'email';
  return null;
}
