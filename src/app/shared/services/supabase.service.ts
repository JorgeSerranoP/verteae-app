import { Injectable } from '@angular/core';
import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import type { Goal } from './user.service';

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

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly client: SupabaseClient = createClient(
    environment.supabaseUrl,
    environment.supabaseKey,
    { auth: { persistSession: true, autoRefreshToken: true } },
  );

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

  /**
   * Paso 1: vincula un email a la cuenta anónima.
   * Supabase envía un correo de verificación al usuario.
   * Requiere "Manual Linking" habilitado en Auth > Providers del dashboard.
   */
  async linkEmail(email: string): Promise<{ error: string | null }> {
    const { error } = await this.client.auth.updateUser({ email });
    return { error: error?.message ?? null };
  }

  /**
   * Paso 2: establece la contraseña DESPUÉS de que el usuario haya
   * verificado su email (clic en el enlace o código OTP).
   */
  async setAccountPassword(password: string): Promise<{ error: string | null }> {
    const { error } = await this.client.auth.updateUser({ password });
    return { error: error?.message ?? null };
  }

  // ─── Profile ─────────────────────────────────────────────────────────────────

  async loadProfile(): Promise<ProfileData | null> {
    const { data, error } = await this.client
      .from('profiles')
      .select('name, goal, onboarding_completed')
      .single();

    if (error || !data) return null;
    return data as ProfileData;
  }

  async saveProfile(profile: Partial<ProfileData>): Promise<{ error: string | null }> {
    const userId = (await this.getSession())?.user.id;
    if (!userId) return { error: 'No active session' };

    const { error } = await this.client
      .from('profiles')
      .update({ ...profile, updated_at: new Date().toISOString() })
      .eq('id', userId);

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
    const { data, error } = await this.client
      .from('sessions')
      .select('date')
      .order('date', { ascending: false });

    if (error || !data) return [];
    return data.map((row: { date: string }) => row.date);
  }
}
