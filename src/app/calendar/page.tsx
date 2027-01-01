import Link from "next/link";
import { CalendarColumns } from "@/components/CalendarColumns";
import { CalendarHonmei } from "@/components/CalendarHonmei";
import { CalendarNext } from "@/components/CalendarNext";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/json-ld";
import { createMetadata } from "@/lib/seo";
import { getNextHonmei, seasonMonths } from "@/lib/next-bachi";
import { todayJst, type CalendarDay, type CalendarMonth, type TideName } from "@/lib/tide-calendar";
import { sunsetJst, tideDaysOfMonth, TIDE_STATION, TIDE_YEAR, type TideDay, type TideEvent } from "@/lib/tide-tokyo";

// 「今日」の印と、表示する月が古くならないよう、1時間ごとに作り直す
export const revalidate = 3600;

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
/** 表示しているシーズンの年(11月なら翌年)を、タイトルに入れる */
export function generateMetadata() {
  const year = seasonMonths(todayJst())[0].year;
  return createMetadata({
    title: `${year}年バチ抜けカレンダー｜潮回り（大潮・中潮・小潮）・満潮・日没`,
    description: `${year}年のバチ抜けシーズン(1〜4月)の潮回り(大潮・中潮・小潮)、東京の満潮の時刻、日没の時刻、新月・満月を、月ごとに一覧できるカレンダー。釣行日を決める1枚に。`,
    path: "/calendar",
    keywords: [
      "バチ抜けカレンダー",
      `バチ抜けカレンダー ${year}`,
      "バチ抜け",
      "潮見表",
      "満潮",
      "日没",
      "大潮",
      "シーバス"
    ]
  });
}

const TIDE_TEXT: Record<TideName, string> = {
  大潮: "font-bold text-[var(--teal)]",
  中潮: "text-[var(--paper)]",
  小潮: "text-[var(--muted)]",
  長潮: "text-[var(--muted)]",
  若潮: "text-[var(--muted)]"
};

const BACHI_CELL: Record<NonNullable<CalendarDay["bachi"]>, string> = {
  本命: "border-[var(--amber)] bg-[rgba(239,159,39,0.45)]",
  候補: "border-[rgba(239,159,39,0.75)] bg-[rgba(239,159,39,0.2)]"
};

function DayCell({
  day,
  high,
  sunset,
  isToday
}: {
  day: CalendarDay;
  high: TideEvent[] | null;
  sunset: string | null;
  isToday: boolean;
}) {
  // 今日は、候補・本命の橙と区別できるよう、白い太枠と、白い丸の日付で示す（本命の日でも重なって消えない）
  const border = day.bachi ? BACHI_CELL[day.bachi] : "border-[var(--border)]";
  return (
    <div
      className={`flex min-h-[7.2rem] flex-col rounded-sm border px-[2px] py-1 ${border} ${
        isToday ? "ring-2 ring-[var(--paper)]" : ""
      }`}
    >
      <div className="flex items-start justify-between leading-none">
        <span
          className={`text-[13px] ${
            isToday ? "rounded-full bg-[var(--paper)] px-[5px] py-[2px] font-bold text-[#060d14]" : "text-[var(--paper)]"
          }`}
          aria-label={isToday ? `今日 ${day.day}日` : undefined}
        >
          {day.day}
        </span>
        {day.phase === "新月" || day.phase === "満月" ? (
          <span className="text-[15px] leading-none" role="img" aria-label={day.phase} title={day.phase}>
            {day.phase === "新月" ? "🌑" : "🌕"}
          </span>
        ) : null}
      </div>
      <div className={`mt-1 text-center text-[12px] leading-tight ${TIDE_TEXT[day.tide]}`}>{day.tide}</div>
      <div className="h-[14px] text-center text-[11px] leading-[14px] text-[var(--amber)]">
        {day.bachi ? (
          <span className={`rounded-sm bg-[var(--amber)] px-[3px] text-[#1a1204] ${day.bachi === "本命" ? "font-black" : "font-bold"}`}>
            {day.bachi}
          </span>
        ) : null}
      </div>
      {high ? (
        <div className="mt-auto space-y-[1px]">
          {high.length > 0 ? (
            high.map(([time]) => <TimeLine key={time} kind="満" time={time} />)
          ) : (
            <div className="text-center text-[11px] text-[var(--muted)]">—</div>
          )}
        </div>
      ) : null}
      <div className={high ? "mt-[1px]" : "mt-auto"}>
        <TimeLine kind="没" time={sunset ?? "—"} />
      </div>
    </div>
  );
}

/** 満潮(青緑の「満」)と日没(橙の「没」)を、色の印で見分けられるようにする */
function TimeLine({ kind, time }: { kind: "満" | "没"; time: string }) {
  const badge =
    kind === "満"
      ? "bg-[rgba(29,158,117,0.3)] text-[#5fe3b8]"
      : "bg-[rgba(255,120,80,0.3)] text-[#ff9a7a]";
  return (
    <div className="flex items-center justify-center gap-[2px] text-[11px] font-medium leading-[1.3] text-[var(--paper)]">
      <span className={`rounded-sm px-[2px] text-[9px] font-bold leading-[13px] ${badge}`}>{kind}</span>
      {time}
    </div>
  );
}

function MonthGrid({ month, todayIso }: { month: CalendarMonth; todayIso: string }) {
  // 潮位データは TIDE_YEAR 分だけ。ほかの年は満潮の時刻を出さない
  const hasTide = month.year === TIDE_YEAR;
  const tides: TideDay[] = hasTide ? tideDaysOfMonth(month.month) : [];
  const lead = month.days[0].weekday;

  return (
    <section id={`m${month.month}`} aria-label={`${month.year}年${month.month}月`} className="scroll-mt-20">
      <h2 className="section-title mb-3">
        {month.year}年{month.month}月
      </h2>
      <div className="grid grid-cols-7 gap-[3px]">
        {WEEKDAYS.map((w, i) => (
          <div
            key={w}
            className={`pb-1 text-center text-[10px] ${i === 0 || i === 6 ? "text-[var(--amber)]" : "text-[var(--muted)]"}`}
          >
            {w}
          </div>
        ))}
        {Array.from({ length: lead }).map((_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {month.days.map((day) => (
          <DayCell
            key={day.iso}
            day={day}
            high={hasTide ? (tides.find((t) => t.date === day.iso)?.high ?? []) : null}
            sunset={sunsetJst(day.iso)}
            isToday={day.iso === todayIso}
          />
        ))}
      </div>
    </section>
  );
}

export default function CalendarPage() {
  const today = todayJst();
  const months = seasonMonths(today);
  const year = months[0].year;
  const hasTide = year === TIDE_YEAR;

  return (
    <div className="max-w-3xl">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "トップ", path: "/" },
            { name: "バチ抜けカレンダー", path: "/calendar" }
          ])
        ]}
      />
      <h1 className="serif-title mb-1 text-2xl font-bold md:text-3xl">{year}年バチ抜けカレンダー</h1>
      <p className="mb-4 text-[13px] text-[var(--muted)]">次に抜けやすい日が、ひと目で分かる。</p>

      <CalendarHonmei next={getNextHonmei(months, today.iso)} />

      <nav aria-label="月の移動" className="mb-6 flex flex-wrap gap-2">
        {months.map((m, index) => (
          <a
            key={`${m.year}-${m.month}`}
            href={`#m${m.month}`}
            className={`rounded-full border px-3 py-1 text-[12px] hover:border-[var(--teal)] hover:text-[var(--teal)] ${
              index === 0 ? "border-[var(--teal)] text-[var(--teal)]" : "border-[var(--border)] text-[var(--paper)]"
            }`}
          >
            {m.month}月
          </a>
        ))}
      </nav>

      <div className="space-y-10">
        {months.map((month, index) => (
          <div key={`${month.year}-${month.month}`} className="space-y-10">
            <MonthGrid month={month} todayIso={today.iso} />
            {index === 0 ? <CalendarColumns /> : null}
          </div>
        ))}
      </div>

      <details className="mt-8 rounded-sm border border-[var(--border)] px-3 py-3 text-[12px] leading-[1.9] text-[var(--paper)]">
        <summary className="cursor-pointer text-[13px] font-semibold">表の見方・「候補」「本命」の決め方</summary>
        <p className="mt-2">
          <span className="mr-1 rounded-sm bg-[rgba(29,158,117,0.3)] px-[3px] font-bold text-[#5fe3b8]">満</span>満潮の時刻 ／{" "}
          <span className="mr-1 rounded-sm bg-[rgba(255,120,80,0.3)] px-[3px] font-bold text-[#ff9a7a]">没</span>日没の時刻（どちらも日本時間） ／ 🌑新月・🌕満月の日は、日付の右に表示 ／ 白い枠と白い丸の日付が今日
        </p>
        <p className="mt-2">
          釣果や実際のバチの発生とは関係なく、次のルールだけで機械的に付けています。
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>大潮の最終日から、大潮のあとの中潮の4日目まで：候補</li>
          <li>そのうち、大潮のあとの中潮の2日目と3日目：本命</li>
          <li>大潮の前の中潮(表では「大潮前」)：印なし</li>
        </ul>
      </details>

      <CalendarNext />

      <section className="mt-10 space-y-2 text-[12px] leading-[1.9] text-[var(--muted)]">
        <h2 className="text-xs tracking-[0.1em]">このカレンダーについて</h2>
        {hasTide ? (
          <>
            <p>
              満潮の時刻と潮位は、
              <a
                href="https://www.data.jma.go.jp/gmd/kaiyou/db/tide/suisan/"
                target="_blank"
                rel="noopener noreferrer"
                className="mx-1 text-[var(--teal)] hover:underline"
              >
                気象庁「潮位表」
              </a>
              の{TIDE_STATION}の{TIDE_YEAR}年の推算値(天文潮位)から、満潮だけを取り出して加工したものです。潮位は潮位表基準面からの高さ(cm)です。
            </p>
            <p>
              推算値なので、気圧や風、天候による実際の潮位とは異なります。また、{TIDE_STATION}の値なので、釣り場によって満潮の時刻や潮位は変わります。釣行前に、釣り場に近い地点の潮位表で確認してください。
            </p>
          </>
        ) : (
          <p>
            このページには、{year}年の満潮の時刻や潮位は載せていません。釣行前には、気象庁や海上保安庁の潮位表などで、釣り場の時刻を確認してください。
          </p>
        )}
        <p>
          潮回りは、旧暦の日にもとづく目安の区分(大潮は旧暦の29〜2日と14〜17日ごろ、小潮は7〜9日と22〜24日ごろなど)で、海上保安庁が紹介している区分に従っています。
        </p>
        <p>
          潮回りの「○日目」は、同じ潮名が続く日を数えたものです。大潮の前の中潮は2日間で、日数ではなく「大潮前」と表示しています。旧暦の日では、候補が2・3・6日と17・18・21日、本命が4・5日と19・20日です。
        </p>
        <p>
          日没は東京の位置から、潮回りと新月・満月は新月の時刻から、当サイトで計算しています。潮名の区分は、新聞や釣り雑誌、潮見表によって1〜2日ずれることがあります。
        </p>
      </section>
    </div>
  );
}
