import { createClient } from "@supabase/supabase-js";

/**
 * 公開データの読み取り専用クライアント（cookieを使わない）。
 * cookieを使うクライアントはページを毎回動的にし、キャッシュできないため、
 * 誰にでも見せてよいデータの取得には、こちらを使い unstable_cache で包む。
 */
export function createSupabasePublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}
