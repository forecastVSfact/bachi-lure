import { unstable_cache } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase-public";
import type { ColumnPost } from "@/types/db";

/** この回数より閲覧が少ないうちは、順位が安定しないので、pinned(仮の3本)を出す */
const MIN_TOTAL_VIEWS = 100;

export function displayTitle(column: Pick<ColumnPost, "title" | "short_title">): string {
  return column.short_title?.trim() || column.title;
}

/** 閲覧数の多い順のコラムID。表がまだ無い・読めないときは空。順位は1時間ごとの更新で十分なのでキャッシュする */
const loadViewRanking = unstable_cache(async (): Promise<{ ids: string[]; total: number }> => {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("column_views")
      .select("column_id, views")
      .order("views", { ascending: false })
      .limit(50);
    if (error || !data) return { ids: [], total: 0 };
    const rows = data as { column_id: string; views: number | string }[];
    return {
      ids: rows.map((row) => row.column_id),
      total: rows.reduce((sum, row) => sum + Number(row.views), 0)
    };
  } catch {
    return { ids: [], total: 0 };
  }
}, ["column-view-ranking"], { revalidate: 3600 });

/**
 * トップの「よく読まれているコラム」。閲覧数の多い順に limit 本。
 * 閲覧数が少ないうちは、frontmatter の pinned: true のコラムを、新しい順に出す。
 */
export async function getPopularColumns(columns: ColumnPost[], limit = 3): Promise<ColumnPost[]> {
  const byId = new Map(columns.map((column) => [column.id, column]));
  const { ids, total } = await loadViewRanking();

  const picked: ColumnPost[] = [];
  const add = (column: ColumnPost | undefined) => {
    if (column && !picked.some((p) => p.id === column.id) && picked.length < limit) picked.push(column);
  };

  if (total >= MIN_TOTAL_VIEWS) {
    for (const id of ids) add(byId.get(id));
  }
  for (const column of columns.filter((c) => c.pinned)) add(column);
  for (const column of columns) add(column);
  return picked;
}
