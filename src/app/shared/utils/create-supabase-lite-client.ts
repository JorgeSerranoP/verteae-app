import { AuthClient } from '@supabase/auth-js';
import { PostgrestClient } from '@supabase/postgrest-js';

export interface SupabaseLiteAuthOptions {
  persistSession?: boolean;
  autoRefreshToken?: boolean;
  detectSessionInUrl?: boolean;
}

export interface SupabaseLiteClient {
  auth: InstanceType<typeof AuthClient>;
  from: PostgrestClient['from'];
}

/** Auth + PostgREST only — omits Realtime, Storage and Edge Functions (PERF-05). */
export function createSupabaseLiteClient(
  supabaseUrl: string,
  supabaseKey: string,
  options: { auth?: SupabaseLiteAuthOptions } = {},
): SupabaseLiteClient {
  const baseUrl = new URL(supabaseUrl.endsWith('/') ? supabaseUrl : `${supabaseUrl}/`);
  const authUrl = new URL('auth/v1', baseUrl).href;
  const restUrl = new URL('rest/v1', baseUrl).href;
  const storageKey = `sb-${baseUrl.hostname.split('.')[0]}-auth-token`;

  const headers = {
    Authorization: `Bearer ${supabaseKey}`,
    apikey: supabaseKey,
  };

  const auth = new AuthClient({
    url: authUrl,
    headers,
    storageKey,
    autoRefreshToken: options.auth?.autoRefreshToken ?? true,
    persistSession: options.auth?.persistSession ?? true,
    detectSessionInUrl: options.auth?.detectSessionInUrl ?? true,
  });

  const getAccessToken = async (): Promise<string> => {
    const { data } = await auth.getSession();
    return data.session?.access_token ?? supabaseKey;
  };

  const fetchWithAuth: typeof fetch = async (input, init) => {
    const accessToken = await getAccessToken();
    const requestHeaders = new Headers(init?.headers);
    if (!requestHeaders.has('apikey')) requestHeaders.set('apikey', supabaseKey);
    if (!requestHeaders.has('Authorization')) {
      requestHeaders.set('Authorization', `Bearer ${accessToken}`);
    }
    return fetch(input, { ...init, headers: requestHeaders });
  };

  const rest = new PostgrestClient(restUrl, { headers, fetch: fetchWithAuth });

  return {
    auth,
    from: rest.from.bind(rest),
  };
}
