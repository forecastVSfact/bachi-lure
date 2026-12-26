import Image from "next/image";
import Link from "next/link";
import { HomeIntro } from "@/components/HomeIntro";
import { HomeNextBachi } from "@/components/HomeNextBachi";
import { JsonLd } from "@/components/JsonLd";
import { getColumns, getRecommendedLures, getTopStats } from "@/lib/data";
import { BACHI_PAGE_CONFIGS } from "@/lib/bachi-pages";
import { displayTitle, getPopularColumns } from "@/lib/column-views";
import {
  buildHomeFaqJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd
} from "@/lib/json-ld";
import { excerptComment } from "@/lib/comment-excerpt";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "バチ抜けルアー地獄 | シーバスバチ抜け特化データベース",
  description:
    "川バチ・港湾バチ・クルクルバチ・底バチ。シーバスのバチ抜けに効くルアーを管理人の実釣インプレ付きで掲載。バチ抜けルアー選び・おすすめ比較に。",
  path: "/",
  absoluteTitle: true
});

/** いちばん新しいコラムが公開から30日以内なら「NEW」を付ける */
const NEW_DAYS = 30;

function isNew(publishedAt: string | null): boolean {
  if (!publishedAt) return false;
  const time = new Date(publishedAt).getTime();
  return !Number.isNaN(time) && Date.now() - time < NEW_DAYS * 24 * 60 * 60 * 1000;
}

export default async function HomePage() {
  const [stats, ranking, columns] = await Promise.all([getTopStats(), getRecommendedLures(2), getColumns()]);
  const latest = columns.slice(0, 3);
  const popular = await getPopularColumns(columns, 3);

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <JsonLd data={[buildWebSiteJsonLd(), buildOrganizationJsonLd(), buildHomeFaqJsonLd()]} />
      <section className="hero-element rounded bg-gradient-to-b from-[#020810] via-[#061220] to-[#0d2035] px-5 pb-6 pt-0 md:px-10 md:pb-10 md:pt-4">
        <p
          className="mb-4 text-[13px] uppercase text-[var(--water-light)]"
          style={{ fontFamily: "Bebas Neue, sans-serif", letterSpacing: "0.3em" }}
        >
          SEABASS BACHI LURE DATABASE
        </p>
        <h1 className="serif-title text-5xl font-bold leading-tight [font-size:clamp(2rem,8vw,4.5rem)]">
          <em className="text-[var(--amber)] not-italic">バチ抜けルアー地獄</em>
        </h1>
        <p className="mt-5 text-[13px] text-[var(--muted)]">
          川バチ・港湾バチ・クルクルバチ・底バチ。管理人の実釣インプレ付き。
        </p>
        <HomeIntro className="mt-5 max-w-2xl md:mt-8" />
      </section>

      <HomeNextBachi />

      <section aria-labelledby="home-latest-heading">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="home-latest-heading" className="section-title">
            新着コラム
          </h2>
          <Link href="/columns" className="shrink-0 text-sm text-[var(--teal)] underline-offset-2 hover:underline">
            コラム一覧へ →
          </Link>
        </div>
        <ul className="space-y-3">
          {latest.map((col, index) => (
            <li key={col.id}>
              <Link href={`/columns/${col.id}`} className="lure-card relative block px-4 py-3 hover:translate-y-[-2px]">
                <span className="lure-card-accent" />
                <p className="text-[11px] text-[var(--muted)]">
                  {index === 0 && isNew(col.published_at) ? <span className="mr-2 font-bold text-[var(--amber)]">NEW</span> : null}
                  {col.published_at?.slice(0, 10)}　{col.category}
                </p>
                <p className="serif-title mt-1 text-sm">{displayTitle(col)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="home-lures-heading">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="home-lures-heading" className="section-title">
            おすすめルアー
          </h2>
          <Link href="/lures" className="shrink-0 text-sm text-[var(--teal)] underline-offset-2 hover:underline">
            ルアー一覧({stats.lureCount}件)へ →
          </Link>
        </div>
        <p className="mb-4 text-[12px] leading-relaxed text-[var(--muted)]">
          評価★5のルアーから、読み込むたびに違う2本を出しています。管理人の実釣インプレつきです。
        </p>
        <div className="space-y-3">
          {ranking.map((lure) => {
            const excerpt = excerptComment(lure.comment, { maxLength: 90 });
            return (
              <Link
                key={lure.id}
                href={excerpt ? `/lures/${lure.id}#admin-comment` : `/lures/${lure.id}`}
                className="lure-card block rounded px-4 py-4 hover:translate-y-[-2px]"
              >
                <div className="flex items-center gap-4">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-[var(--border)] bg-[var(--water-mid)] p-1">
                    {lure.image_url ? (
                      <Image
                        src={lure.image_url}
                        alt={lure.name}
                        fill
                        sizes="48px"
                        quality={70}
                        className="object-contain p-1"
                      />
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M3 12C7 5 17 5 21 12C17 19 7 19 3 12Z" stroke="#4a9aba" strokeWidth="1.5" />
                        <circle cx="14" cy="11" r="1.2" fill="#4a9aba" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="serif-title text-base">{lure.name}</p>
                    <p className="text-xs text-[var(--muted)]">{lure.maker}</p>
                  </div>
                  <p className="text-sm text-[var(--amber)]">{"★".repeat(lure.rating ?? 0)}</p>
                </div>
                {excerpt ? (
                  <p className="mt-3 line-clamp-3 border-l-[3px] border-[var(--teal)] bg-[rgba(29,158,117,0.05)] px-3 py-2 text-[12px] leading-[1.75] text-[var(--paper)]">
                    {excerpt}
                  </p>
                ) : null}
              </Link>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="バチの種類別ルアー">
          {BACHI_PAGE_CONFIGS.map((config) => (
            <li key={config.slug}>
              <Link
                href={`/lures/${config.slug}`}
                className="block rounded-full border border-[var(--border)] px-3 py-1 text-[12px] text-[var(--paper)] hover:border-[var(--teal)] hover:text-[var(--teal)]"
              >
                {config.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/lures"
          className="mt-4 block rounded border border-[var(--teal)] px-4 py-3 text-center text-sm text-[var(--teal)] hover:bg-[rgba(29,158,117,0.08)]"
        >
          ルアー一覧をすべて見る({stats.lureCount}件)→
        </Link>
      </section>

      <section aria-labelledby="home-popular-heading" className="border-t border-[var(--border)] pt-6 md:pt-10">
        <h2 id="home-popular-heading" className="section-title mb-4">
          よく読まれているコラム
        </h2>
        <ol className="rounded border border-[var(--border)] px-4">
          {popular.map((col, index) => (
            <li key={col.id} className={index < popular.length - 1 ? "border-b border-[var(--border)]" : ""}>
              <Link
                href={`/columns/${col.id}`}
                className="flex items-baseline gap-3 py-3 text-sm text-[var(--paper)] hover:text-[var(--teal)]"
              >
                <span className="shrink-0 text-[12px] text-[var(--amber)]">{index + 1}位</span>
                <span>{displayTitle(col)}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
