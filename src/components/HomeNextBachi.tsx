import Link from "next/link";
import { getHomeBachi } from "@/lib/next-bachi";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** トップに置く、バチ抜けカレンダーへの入口。次の候補日を近い順に3日、満潮の時刻つきで出す */
export function HomeNextBachi() {
  const { days, offSeason, seasonYear } = getHomeBachi(3);

  return (
    <section
      aria-labelledby="home-calendar-heading"
      className="rounded border border-[var(--teal)] bg-[rgba(29,158,117,0.06)] p-4 md:p-5"
    >
      <h2 id="home-calendar-heading" className="serif-title mb-3 text-lg font-bold">
        バチ抜けカレンダー
      </h2>

      {days.length > 0 ? (
        <div className="mb-3 rounded border border-[var(--border)] bg-black/20 px-3 py-2">
          <p className="pt-1 text-[11px] text-[var(--muted)]">
            {offSeason ? `次のシーズン(${seasonYear}年)の候補日` : "次の候補日"}
          </p>
          <ul>
            {days.map((day, index) => (
              <li
                key={day.iso}
                className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2 ${
                  index < days.length - 1 ? "border-b border-[var(--border)]" : ""
                }`}
              >
                <span className="text-base font-bold text-[var(--paper)]">
                  {day.month}月{day.day}日({WEEKDAYS[day.weekday]})
                </span>
                {day.high ? <span className="text-[13px] text-[var(--paper)]">満潮 {day.high}</span> : null}
                {day.bachi === "本命" ? (
                  <span className="ml-auto rounded-sm bg-[var(--amber)] px-[5px] text-[11px] font-black text-[#1a1204]">
                    本命
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mb-3 text-[13px] leading-[1.8] text-[var(--paper)]">
          今シーズンの候補日は終わりました。バチ抜けのシーズンは、毎年1月から4月です。
        </p>
      )}

      <Link href="/calendar" className="text-[13px] text-[var(--teal)] underline-offset-2 hover:underline">
        カレンダーを見る →
      </Link>
    </section>
  );
}
