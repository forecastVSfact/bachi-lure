import { unstable_cache } from "next/cache";
import { getFileColumnById, loadFileColumns, mergeColumns } from "@/lib/column-content";
import { pickPrimaryImageUrl } from "@/lib/lure-image";
import { createSupabasePublicClient } from "@/lib/supabase-public";
import type { ColumnPost, Lure, LureImage } from "@/types/db";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Supabaseへの問い合わせ結果を共有キャッシュする秒数。管理画面で更新したときはタグで即時に破棄する */
const CACHE_SECONDS = 3600;

function cacheDb<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, tag: "lures" | "columns") {
  return unstable_cache(fn, [key], { revalidate: CACHE_SECONDS, tags: [tag] });
}

const LURE_SELECT = "*, lure_bachi_types(bachi_type), lure_images(id, external_url, storage_path, sort_order)";

type LureRowWithRelations = Omit<Lure, "bachi_types" | "image_url"> & {
  lure_bachi_types?: Array<{ bachi_type: string }>;
  lure_images?: Array<Pick<LureImage, "id" | "external_url" | "storage_path" | "sort_order">>;
};

function toLure(row: LureRowWithRelations): Lure {
  const bachi_types = (row.lure_bachi_types ?? []).map((item) => item.bachi_type).filter(Boolean) as Lure["bachi_types"];
  const lure_images = row.lure_images ?? [];
  const { lure_bachi_types: _bachi, lure_images: _images, ...base } = row;
  return {
    ...base,
    bachi_types,
    image_url: pickPrimaryImageUrl(lure_images as LureImage[])
  };
}

const fetchTopStats = cacheDb(async () => {
  const supabase = createSupabasePublicClient();
  const [{ count: lureCount }, { count: fishedCount }] = await Promise.all([
    supabase.from("lures").select("id", { count: "exact", head: true }),
    // 評価（rating）あり＝管理人が実釣したルアー。未評価は掲載のみで実釣インプレ対象外。
    supabase.from("lures").select("id", { count: "exact", head: true }).not("rating", "is", null)
  ]);

  return {
    lureCount: lureCount ?? 0,
    fishedCount: fishedCount ?? 0
  };
}, "top-stats", "lures");

export async function getTopStats() {
  return fetchTopStats();
}

const fetchRecommendedLures = cacheDb(async () => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("lures").select(LURE_SELECT).eq("rating", 5);
  return ((data ?? []) as LureRowWithRelations[]).map(toLure);
}, "recommended-lures", "lures");

export async function getRecommendedLures(limit = 5) {
  // 候補の取得だけキャッシュし、毎回のランダムな並べ替えは今までどおり行う
  return shuffle(await fetchRecommendedLures()).slice(0, limit);
}

/** 実釣評価の高い順（同点は名前順）。コラムから個別ルアーページへ内部リンクを張るために使う */
const fetchTopRatedLures = cacheDb(async (limit: number) => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("lures")
    .select(LURE_SELECT)
    .not("rating", "is", null)
    .order("rating", { ascending: false })
    .order("name", { ascending: true })
    .limit(limit);
  return ((data ?? []) as LureRowWithRelations[]).map(toLure);
}, "top-rated-lures", "lures");

export async function getTopRatedLures(limit = 6) {
  return fetchTopRatedLures(limit);
}

/** 名前の一部(例: "ミドルアッパー")ごとに最初に見つかった1本を、指定順に返す。コラムの「紹介したルアー」用 */
const fetchLuresByName = cacheDb(async () => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("lures").select(LURE_SELECT).order("name", { ascending: true });
  return ((data ?? []) as LureRowWithRelations[]).map(toLure);
}, "lures-by-name", "lures");

export async function getLuresByNameKeywords(keywords: string[]) {
  const lures = await fetchLuresByName();
  const picked: typeof lures = [];
  for (const keyword of keywords) {
    const hit = lures.find((lure) => lure.name.includes(keyword) && !picked.some((p) => p.id === lure.id));
    if (hit) picked.push(hit);
  }
  return picked;
}

export const getLures = cacheDb(async (filters?: {
  bachi?: string;
  type?: string;
  speed?: string;
  casting?: string;
  q?: string;
}) => {
  const supabase = createSupabasePublicClient();
  let query = supabase.from("lures").select(LURE_SELECT).order("updated_at", { ascending: false });

  if (filters?.bachi && filters.bachi !== "all") {
    const { data: matches } = await supabase.from("lure_bachi_types").select("lure_id").eq("bachi_type", filters.bachi);
    const lureIds = (matches ?? []).map((row) => row.lure_id);
    if (!lureIds.length) return [];
    query = query.in("id", lureIds);
  }
  if (filters?.type && filters.type !== "all") query = query.eq("lure_type", filters.type);
  if (filters?.speed && filters.speed !== "all") {
    const speed = filters.speed;
    query = query.or(`speed_range.eq.${speed},speed_range.eq.all,speed_range.ilike.%${speed}%`);
  }
  if (filters?.casting && filters.casting !== "all") query = query.eq("casting_distance", filters.casting);
  if (filters?.q) query = query.or(`name.ilike.%${filters.q}%,maker.ilike.%${filters.q}%`);

  const { data } = await query;
  return ((data ?? []) as LureRowWithRelations[]).map(toLure);
}, "lures-list", "lures");

/** 管理人コメント内の自動リンク用。全ルアーの id と名前だけを取る */
export const getLureNames = cacheDb(async () => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("lures").select("id, name");
  return ((data ?? []) as Array<{ id: string; name: string }>).filter((row) => row.id && row.name);
}, "lure-names", "lures");

export const getLureById = cacheDb(async (id: string) => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("lures").select(LURE_SELECT).eq("id", id).single();
  return data ? toLure(data as LureRowWithRelations) : null;
}, "lure-by-id", "lures");

export const getLureImages = cacheDb(async (lureId: string) => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("lure_images").select("*").eq("lure_id", lureId).order("sort_order");
  return (data ?? []) as LureImage[];
}, "lure-images", "lures");

function countBachiOverlap(candidateTypes: string[], currentTypes: string[]): number {
  const current = new Set(currentTypes);
  return candidateTypes.filter((type) => current.has(type)).length;
}

function sizeDistanceMm(base: number | null, candidate: number | null): number {
  if (base == null || candidate == null) return Number.MAX_SAFE_INTEGER;
  return Math.abs(base - candidate);
}

/** バチ種別が1つ以上一致するルアー。一致数が多い順→サイズが近い順で最大6件 */
export const getRelatedLures = cacheDb(async (lureId: string, bachiTypes: string[], sizeMm: number | null) => {
  const supabase = createSupabasePublicClient();
  if (!bachiTypes.length) return [];

  const { data: relationRows } = await supabase
    .from("lure_bachi_types")
    .select("lure_id")
    .in("bachi_type", bachiTypes)
    .neq("lure_id", lureId);

  const lureIds = Array.from(new Set((relationRows ?? []).map((row) => row.lure_id)));
  if (!lureIds.length) return [];

  const { data } = await supabase.from("lures").select(LURE_SELECT).in("id", lureIds).neq("id", lureId);

  const candidates = ((data ?? []) as LureRowWithRelations[]).map(toLure);

  return candidates
    .sort((a, b) => {
      const overlapDiff = countBachiOverlap(b.bachi_types, bachiTypes) - countBachiOverlap(a.bachi_types, bachiTypes);
      if (overlapDiff !== 0) return overlapDiff;
      return sizeDistanceMm(sizeMm, a.size_mm) - sizeDistanceMm(sizeMm, b.size_mm);
    })
    .slice(0, 6);
}, "related-lures", "lures");

/** 同じメーカーの他のルアー。個別ページ同士の内部リンクを増やすために使う（最大limit件、評価の高い順） */
const fetchLuresByMaker = cacheDb(async (lureId: string, maker: string, limit: number) => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("lures")
    .select(LURE_SELECT)
    .eq("maker", maker)
    .neq("id", lureId)
    .order("rating", { ascending: false, nullsFirst: false })
    .order("name", { ascending: true })
    .limit(limit);
  return ((data ?? []) as LureRowWithRelations[]).map(toLure);
}, "lures-by-maker", "lures");

export async function getLuresByMaker(lureId: string, maker: string | null | undefined, limit = 3) {
  if (!maker?.trim()) return [];
  return fetchLuresByMaker(lureId, maker, limit);
}

/** DBのコラムだけをキャッシュする。ファイルのコラム(content/columns)は、デプロイ直後から反映されるよう毎回読む */
const fetchColumnRows = cacheDb(async () => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("columns").select("*").order("published_at", { ascending: false });
  return (data ?? []) as ColumnPost[];
}, "column-rows", "columns");

const fetchColumnRowById = cacheDb(async (id: string) => {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase.from("columns").select("*").eq("id", id).single();
  return (data ?? null) as ColumnPost | null;
}, "column-row-by-id", "columns");

export async function getLatestColumns(limit = 3) {
  const columns = mergeColumns(await fetchColumnRows(), loadFileColumns());
  return columns.slice(0, limit);
}

export async function getColumns(category?: string) {
  let columns = mergeColumns(await fetchColumnRows(), loadFileColumns());
  if (category && category !== "all") {
    columns = columns.filter((column) => column.category === category);
  }
  return columns;
}

export async function getColumnById(id: string) {
  const fileColumn = getFileColumnById(id);
  if (fileColumn) return fileColumn;

  return fetchColumnRowById(id);
}

