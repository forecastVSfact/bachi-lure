export type CommentPart = { text: string; lureId?: string };

export type LureNameEntry = { id: string; name: string };

/** 他のルアー名と3文字未満の名前は、誤ってリンクしないよう対象外にする */
const MIN_NAME_LENGTH = 3;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 管理人コメント中に出てくる「他のルアーの名前」を見つけ、ルアーページへのリンク用に分割する。
 * - 長い名前を優先する(「チキチータベイビー」を、「チキチータ」より先に見つける)
 * - 自分自身の名前はリンクしない
 * - 同じルアーは、最初の1回だけリンクする
 */
export function splitCommentByLureNames(comment: string, selfId: string, lures: LureNameEntry[]): CommentPart[] {
  const self = lures.find((lure) => lure.id === selfId);
  const candidates = lures
    .filter((lure) => lure.id !== selfId && lure.name.trim().length >= MIN_NAME_LENGTH)
    .sort((a, b) => b.name.length - a.name.length);
  if (!candidates.length) return [{ text: comment }];

  // 自分の名前も検索対象に含めて、自分の名前の中に他のルアー名が埋もれて誤リンクされるのを防ぐ
  const searchable = self && self.name.trim().length >= MIN_NAME_LENGTH ? [self, ...candidates] : candidates;
  const byName = new Map(searchable.map((lure) => [lure.name, lure.id]));
  const pattern = new RegExp(
    searchable
      .map((lure) => lure.name)
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join("|"),
    "g"
  );

  const parts: CommentPart[] = [];
  const linked = new Set<string>();
  let cursor = 0;
  for (const match of Array.from(comment.matchAll(pattern))) {
    const start = match.index ?? 0;
    const id = byName.get(match[0]);
    if (!id || id === selfId || linked.has(id)) continue;
    if (start > cursor) parts.push({ text: comment.slice(cursor, start) });
    parts.push({ text: match[0], lureId: id });
    linked.add(id);
    cursor = start + match[0].length;
  }
  if (cursor < comment.length) parts.push({ text: comment.slice(cursor) });
  return parts.length ? parts : [{ text: comment }];
}
