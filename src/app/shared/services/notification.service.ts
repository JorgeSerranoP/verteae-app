import { Injectable, signal } from '@angular/core';
import {
  type SupabaseErrorPayload,
  toUserFacingSupabaseError,
} from '../utils/supabase-error.utils';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

const DEFAULT_DURATIONS: Record<ToastType, number> = {
  success: 4000,
  error: 6000,
  info: 4000,
};

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  private nextId = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  success(message: string, duration = DEFAULT_DURATIONS.success): void {
    this.show(message, 'success', duration);
  }

  error(message: string, duration = DEFAULT_DURATIONS.error): void {
    this.show(message, 'error', duration);
  }

  /** Shows a user-facing error from a SupabaseService `{ error }` payload. */
  supabaseError(error: SupabaseErrorPayload, duration = DEFAULT_DURATIONS.error): void {
    const message = toUserFacingSupabaseError(error);
    if (message) this.error(message, duration);
  }

  info(message: string, duration = DEFAULT_DURATIONS.info): void {
    this.show(message, 'info', duration);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this._toasts.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  private show(message: string, type: ToastType, duration: number): void {
    const id = ++this.nextId;
    const toast: Toast = { id, message, type, duration };

    this._toasts.update((toasts) => [...toasts, toast]);

    const timer = setTimeout(() => this.dismiss(id), duration);
    this.timers.set(id, timer);
  }
}
