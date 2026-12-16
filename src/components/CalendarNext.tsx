import Link from "next/link";
import { BACHI_PAGE_CONFIGS } from "@/lib/bachi-pages";

const COLUMN_LINKS = [
  { href: "/columns/river-range-onuman", title: "バチ抜けルアー初心者はこの5本をこの通りに買う【オヌマン編】" },
  { href: "/columns/entry-timing", title: "バチ抜けは何時に現場に入るか" },
  { href: "/columns/river-range-ima", title: "川バチのレンジ別ルアー【アイマ編】" },
  { href: "/columns/hook-sharp", title: "バチ抜けのフック選び決定版" },
  { href: "/columns/worm-bachi", title: "バチ抜けワームの釣り方｜フロートリグ・ノーシンカー3選" },
  { href: "/columns/worm-lineup", title: "おすすめのバチ抜けワーム" }
];

/**
 * カレンダーの下に置く、ルアー一覧・バチ種別ページ・コラムへの導線。
 * DBを読まない静的なリンクだけにして、カレンダーの1時間ごとの再生成(ISR)を保つ。
 */
export function CalendarNext() {
  return (
    <section className="mt-10 border-t border-[var(--border)] pt-8" aria-labelledby="calendar-next-heading">
      <h2 id="calendar-next-heading" className="serif-title mb-2 text-xl font-bold">
        釣行の日を決めたら、ルアーを選ぶ
      </h2>
      <p className="mb-4 text-[13px] leading-[1.9] text-[var(--paper)]">
        バチの種類(川・港湾など)に合わせたルアーを、管理人の実釣インプレつきで一覧にしています。釣り場に合う種類のページから探してください。
      </p>
      <ul className="mb-4 grid gap-2 sm:grid-cols-2">
        {BACHI_PAGE_CONFIGS.map((config) => (
          <li key={config.slug}>
            <Link
              href={`/lures/${config.slug}`}
              className="block rounded border border-[var(--border)] px-3 py-2 text-[13px] text-[var(--paper)] hover:border-[var(--teal)] hover:text-[var(--teal)]"
            >
              {config.label}向けルアー
            </Link>
          </li>
        ))}
      </ul>
      <p className="mb-6 text-[13px]">
        <Link href="/lures" className="text-[var(--teal)] underline-offset-2 hover:underline">
          バチ抜けルアー一覧をすべて見る
        </Link>
      </p>
      <h3 className="mb-2 text-[13px] font-semibold text-[var(--paper)]">あわせて読みたいコラム</h3>
      <ul className="list-disc space-y-1 pl-5 text-[13px] leading-[1.9]">
        {COLUMN_LINKS.map((column) => (
          <li key={column.href}>
            <Link href={column.href} className="text-[var(--teal)] underline-offset-2 hover:underline">
              {column.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
