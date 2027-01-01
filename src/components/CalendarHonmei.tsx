import Link from "next/link";
import type { NextHonmei } from "@/lib/next-bachi";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** カレンダーページの先頭に置く、次の本命の日と、あと何日か */
export function CalendarHonmei({ next }: { next: NextHonmei | null }) {
  if (!next) {
    return (
      <section className="mb-5 rounded-xl border border-[var(--border)] px-4 py-4 text-[13px] text-[var(--paper)]">
        今シーズンの本命の日は終わりました。バチ抜けのシーズンは、毎年1月から4月です。
      </section>
    );
  }

  const { honmei, around, daysUntil, sunset } = next;
  const highs = honmei.map((day) => day.high).filter((time): time is string => Boolean(time));

  return (
    <section
      aria-labelledby="next-honmei-heading"
      className="mb-5 rounded-xl border border-[var(--amber)] bg-gradient-to-b from-[#2a1d08] to-[#120d05] px-4 py-4"
    >
      <div className="flex items-baseline justify-between">
        <h2 id="next-honmei-heading" className="text-[11px] tracking-[0.08em] text-[var(--amber)]">
          次の本命
        </h2>
        <p className="text-[13px] text-[var(--moon)]">
          {daysUntil === 0 ? (
            "今日"
          ) : (
            <>
              あと<span className="mx-[2px] text-[22px] font-medium text-[var(--amber)]">{daysUntil}</span>日
            </>
          )}
        </p>
      </div>
      <p className="mb-1 mt-1 text-[22px] font-medium leading-tight text-[var(--paper)]">
        {honmei.map((day, index) =>
          index === 0 ? `${day.month}月${day.day}日(${WEEKDAYS[day.weekday]})` : `・${day.day}日(${WEEKDAYS[day.weekday]})`
        )}
      </p>
      <p className="text-[12px] text-[var(--paper)] opacity-80">
        {honmei[0].tide}
        {highs.length > 0 ? ` ／ 満潮 ${highs.join("・")}` : ""}
        {sunset ? ` ／ 日没 ${sunset}` : ""}
      </p>
      {around.length > 0 ? (
        <p className="mt-2 border-t border-[#3a2c12] pt-2 text-[11px] text-[var(--muted)]">
          前後の候補　
          {around.map((day) => `${day.month}/${day.day}(${WEEKDAYS[day.weekday]})`).join("　")}
        </p>
      ) : null}
      <Link
        href="/columns/entry-timing"
        className="mt-3 block rounded border border-[#3a2c12] px-3 py-2 text-[13px] text-[var(--paper)] hover:border-[var(--amber)] hover:text-[var(--amber)]"
      >
        この日、何時に入る？　バチ抜けは何時に現場に入るか →
      </Link>
    </section>
  );
}
