import { loadFileColumns } from "@/lib/column-content";
import type { ColumnPost } from "@/types/db";

const MIN_KEYWORD_LENGTH = 3;

/** ルアー名(例: ノガレ120F)が、コラムの related_lures か本文に出てくるか */
function mentionsLure(column: ColumnPost, lureName: string): boolean {
  const name = lureName.trim();
  if (!name) return false;
  if (column.body.includes(name)) return true;
  return (column.related_lures ?? []).some((keyword) => {
    const key = keyword.trim();
    return key.length >= MIN_KEYWORD_LENGTH && (name.includes(key) || key.includes(name));
  });
}

export type LureColumns = {
  /** true: このルアーが出てくるコラム。false: 出てくるものが無いので、基本のコラム */
  matched: boolean;
  columns: ColumnPost[];
};

/**
 * ルアーのページの下に出す、コラムへのリンク。
 * そのルアーが出てくるコラムを新しい順に最大limit本。無ければ pinned のコラム(無ければ新しい順)。
 * ルアー名で検索して来た人を、コラムへ案内するための導線。
 */
export function getColumnsForLure(lureName: string, limit = 3): LureColumns {
  const columns = loadFileColumns();
  const matched = columns.filter((column) => mentionsLure(column, lureName)).slice(0, limit);
  if (matched.length > 0) return { matched: true, columns: matched };

  const fallback = columns.filter((column) => column.pinned);
  return { matched: false, columns: (fallback.length > 0 ? fallback : columns).slice(0, limit) };
}
