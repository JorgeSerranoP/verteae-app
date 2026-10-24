/** Internal marker returned by SupabaseService when there is no auth session. */
export const SUPABASE_ERROR_NO_SESSION =
  'No hay sesión activa. Reinicia la app e inténtalo de nuevo.';

export const GENERIC_SUPABASE_ERROR = 'No se pudo completar la operación. Inténtalo de nuevo.';

const LEGACY_NO_SESSION = 'No active session';

const INTERNAL_MESSAGES = new Set<string>([SUPABASE_ERROR_NO_SESSION, 'No se pudo cerrar sesión.']);

/** Structured failure from SupabaseService (Auth / PostgREST). */
export interface SupabaseFailure {
  message: string;
  code?: string;
}

export type SupabaseErrorPayload = SupabaseFailure | string | null;

/** GoTrue error codes — https://supabase.com/docs/guides/auth/debugging/error-codes */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  over_email_send_rate_limit:
    'Has pedido demasiados enlaces. Espera unos minutos e inténtalo de nuevo.',
  email_exists: 'Este correo ya está registrado en otra cuenta.',
  email_address_not_authorized: 'No podemos enviar correos a esta dirección. Contacta con soporte.',
  otp_disabled: 'El inicio con enlace mágico no está disponible ahora mismo.',
  provider_disabled: 'El inicio con Google no está disponible ahora mismo.',
  identity_already_exists: 'Esta cuenta ya está vinculada a otro usuario.',
  manual_linking_disabled: 'La vinculación de cuentas no está habilitada.',
  over_request_rate_limit: 'Demasiadas peticiones. Inténtalo en unos minutos.',
  request_timeout: 'La conexión tardó demasiado. Inténtalo de nuevo.',
  session_not_found: 'Tu sesión ha expirado. Reinicia la app.',
  refresh_token_not_found: 'Tu sesión ha expirado. Reinicia la app.',
  unexpected_failure: 'El servicio no está disponible. Inténtalo más tarde.',
  validation_failed: 'Los datos no son válidos. Revísalos e inténtalo de nuevo.',
  user_not_found: 'Tu cuenta ya no existe. Reinicia la app.',
  conflict: 'Demasiadas peticiones simultáneas. Inténtalo de nuevo en unos segundos.',
};

/** PostgREST / Postgres error codes used by the app. */
const POSTGREST_ERROR_MESSAGES: Record<string, string> = {
  '42501': 'No tienes permiso para realizar esta acción.',
  '23505': 'Este registro ya existe.',
  PGRST301: 'Sin conexión. Comprueba tu red e inténtalo de nuevo.',
};

const EXISTING_ACCOUNT_CODES = new Set(['email_exists', 'identity_already_exists']);

/** True when Google or the email already belongs to another Supabase user. */
export function isExistingAccountError(code: string | undefined): boolean {
  return code !== undefined && EXISTING_ACCOUNT_CODES.has(code);
}

function isNetworkError(message: string): boolean {
  return /failed to fetch|network error|networkrequestfailed|fetch failed|timeout/i.test(message);
}

function normalizeFailure(error: SupabaseErrorPayload): SupabaseFailure | null {
  if (!error) return null;
  return typeof error === 'string' ? { message: error } : error;
}

/** Maps SupabaseService failures to user-facing copy (es-ES). */
export function toUserFacingSupabaseError(error: SupabaseErrorPayload): string | null {
  const failure = normalizeFailure(error);
  if (!failure) return null;

  if (
    failure.message === LEGACY_NO_SESSION ||
    failure.message === SUPABASE_ERROR_NO_SESSION ||
    failure.code === 'no_session'
  ) {
    return SUPABASE_ERROR_NO_SESSION;
  }

  if (failure.code) {
    const authMessage = AUTH_ERROR_MESSAGES[failure.code];
    if (authMessage) return authMessage;
  }

  if (failure.code) {
    const postgrestMessage = POSTGREST_ERROR_MESSAGES[failure.code];
    if (postgrestMessage) return postgrestMessage;
  }

  if (INTERNAL_MESSAGES.has(failure.message)) {
    return failure.message;
  }

  if (isNetworkError(failure.message)) {
    return 'Sin conexión. Comprueba tu red e inténtalo de nuevo.';
  }

  return GENERIC_SUPABASE_ERROR;
}
