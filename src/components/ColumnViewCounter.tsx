"use client";

import { useEffect } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

/**
 * コラムの閲覧数を1つ数える(同じタブでは1回だけ)。
 * 自分の端末では、localStorage に bachi-no-count を入れておくと数えない。
 */
export function ColumnViewCounter({ columnId }: { columnId: string }) {
  useEffect(() => {
    try {
      if (window.localStorage.getItem("bachi-no-count")) return;
      const key = `column-view:${columnId}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // ストレージが使えない環境では、数えずに終わる
      return;
    }
    const supabase = createSupabaseBrowserClient();
    // rpc() は .then() を呼ばれて初めて送信される。結果は使わないので、失敗も黙って捨てる
    supabase.rpc("increment_column_view", { p_id: columnId }).then(
      () => undefined,
      () => undefined
    );
  }, [columnId]);

  return null;
}
