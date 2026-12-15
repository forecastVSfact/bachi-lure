import Link from "next/link";
import { CalendarNext } from "@/components/CalendarNext";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/json-ld";
import { createMetadata } from "@/lib/seo";
import { buildMonths, todayJst, type CalendarDay, type CalendarMonth, type TideName } from "@/lib/tide-calendar";
import { sunsetJst, tideDaysOfMonth, TIDE_STATION, TIDE_YEAR, type TideDay, type TideEvent } from "@/lib/tide-tokyo";

// 「今日」の印と、表示する月が古くならないよう、1時間ごとに作り直す
export const revalidate = 3600;

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
// バチ抜けのシーズン(1〜4月)だけを載せる
const SEASON_START_MONTH = 1;
const SEASON_END_MONTH = 4;

/** シーズン中は今月から4月まで、シーズン外は次のシーズン(翌年1〜4月)を返す */
function seasonMonths(today: { year: number; month: number }) {
  const inSeason = today.month >= SEASON_START_MONTH && today.month <= SEASON_END_MONTH;
  const year = today.month > SEASON_END_MONTH ? today.year + 1 : today.year;
  const startMonth = inSeason ? today.month : SEASON_START_MONTH;
  return buildMonths(year, startMonth, SEASON_END_MONTH - startMonth + 1);
}

/** 表示しているシーズンの年(11月なら翌年)を、タイトルに入れる */
export function generateMetadata() {
  const year = seasonMonths(todayJst())[0].year;
  return createMetadata({
    title: `${year}年バチ抜けカレンダー｜潮回り（大潮・中潮・小潮）・満潮・日没・月齢`,
    description: `${year}年のバチ抜けシーズン(1〜4月)の潮回り(大潮・中潮・小潮)、東京の満潮・干潮の時刻、日没の時刻、月齢・新月/満月を、月ごとに一覧できるカレンダー。釣行日を決める1枚に。`,
    path: "/calendar",
    keywords: [
      "バチ抜けカレンダー",
      `バチ抜けカレンダー ${year}`,
      "バチ抜け",
      "潮見表",
      "満潮",
      "日没",
      "大潮",
      "月齢",
      "シーバス"
    ]
  });
}

const PHASE_ICON: Record<NonNullable<CalendarDay["phase"]>, string> = {
  新月: "🌑",
  上弦: "🌓",
  満月: "🌕",
  下弦: "🌗"
};

const TIDE_TEXT: Record<TideName, string> = {
  大潮: "font-bold text-[var(--teal)]",
  中潮: "text-[var(--paper)]",
  小潮: "text-[var(--muted)]",
  長潮: "text-[var(--muted)]",
  若潮: "text-[var(--muted)]"
};

const BACHI_ROW: Record<string, string> = {
  本命: "border-l-4 border-l-[var(--amber)] bg-[rgba(239,159,39,0.28)]",
  候補: "border-l-4 border-l-[rgba(239,159,39,0.6)] bg-[rgba(239,159,39,0.10)]",
  なし: "border-l-4 border-l-transparent"
};

function weekdayClass(weekday: number): string {
  if (weekday === 0 || weekday === 6) return "text-[var(--amber)]";
  return "text-[var(--paper)]";
}

/** 大潮が続く日を「1/8(金)〜1/11(月)」のようにまとめる */
function springTideRanges(month: CalendarMonth): string[] {
  const label = (d: CalendarDay) => `${month.month}/${d.day}(${WEEKDAYS[d.weekday]})`;
  const ranges: string[] = [];
  let start: CalendarDay | null = null;
  let prev: CalendarDay | null = null;
  for (const day of month.days) {
    if (day.tide === "大潮") {
      if (!start) start = day;
      prev = day;
    } else if (start && prev) {
      ranges.push(start === prev ? label(start) : `${label(start)}〜${label(prev)}`);
      start = null;
      prev = null;
    }
  }
  if (start && prev) ranges.push(start === prev ? label(start) : `${label(start)}〜${label(prev)}`);
  return ranges;
}

function Events({ events }: { events: TideEvent[] }) {
  if (events.length === 0) return <span className="text-[var(--muted)]">—</span>;
  return (
    <>
      {events.map(([time, cm]) => (
        <div key={time} className="whitespace-nowrap leading-[1.5]">
          {time}
          <span className="ml-1 text-[10px] text-[var(--muted)]">{cm}</span>
        </div>
      ))}
    </>
  );
}

function MonthTable({ month, todayIso }: { month: CalendarMonth; todayIso: string }) {
  // 潮位データは TIDE_YEAR 分だけ。ほかの年は時刻の列を出さない
  const hasTide = month.year === TIDE_YEAR;
  const tides: TideDay[] = hasTide ? tideDaysOfMonth(month.month) : [];
  const springRanges = springTideRanges(month);

  return (
    <section id={`m${month.month}`} aria-label={`${month.year}年${month.month}月`} className="scroll-mt-20">
      <h2 className="section-title mb-2">
        {month.year}年{month.month}月
      </h2>
      <p className="mb-3 text-[12px] leading-[1.8] text-[var(--paper)]">
        <span className="mr-2 text-[var(--teal)]">大潮の日</span>
        {springRanges.length > 0 ? springRanges.join("、") : "この月はありません"}
      </p>
      <table className="w-full table-fixed border-collapse text-[12px]">
        <thead>
          <tr className="border-b border-[var(--border)] text-[10px] text-[var(--muted)]">
            <th className="w-[16%] py-1 text-left font-normal">日</th>
            <th className="w-[22%] py-1 text-left font-normal">潮回り</th>
            {hasTide ? (
              <>
                <th className="w-[22%] py-1 text-left font-normal">満潮</th>
                <th className="w-[22%] py-1 text-left font-normal">干潮</th>
              </>
            ) : null}
            <th className="w-[18%] py-1 text-left font-normal">日没</th>
          </tr>
        </thead>
        <tbody>
          {month.days.map((day) => {
            const tide = tides.find((t) => t.date === day.iso);
            const isToday = day.iso === todayIso;
            return (
              <tr
                key={day.iso}
                className={`border-b border-[var(--border)] align-top ${
                  isToday ? "outline outline-1 -outline-offset-1 outline-[var(--amber)]" : ""
                } ${BACHI_ROW[day.bachi ?? "なし"]}`}
              >
                <td className={`py-1 pl-1 ${weekdayClass(day.weekday)}`}>
                  <span className="text-[13px]">{day.day}</span>
                  <span className="ml-0.5 text-[10px]">{WEEKDAYS[day.weekday]}</span>
                  <div className="text-[10px] leading-tight text-[var(--muted)]">
                    {day.phase ? (
                      <span className={day.phase === "新月" || day.phase === "満月" ? "text-[var(--paper)]" : ""}>
                        {PHASE_ICON[day.phase]}
                        {day.phase}
                      </span>
                    ) : (
                      `月齢${day.moonAge.toFixed(1)}`
                    )}
                  </div>
                </td>
                <td className="py-1">
                  <div className={`text-[12px] ${TIDE_TEXT[day.tide]} ${day.bachi ? "font-semibold" : ""}`}>
                    {day.tide}
                  </div>
                  {day.tideDayNo || day.beforeSpring || day.bachi ? (
                    <div className="text-[10px] leading-tight text-[var(--muted)]">
                      {day.tideDayNo ? `${day.tideDayNo}日目` : day.beforeSpring ? "大潮前" : ""}
                      {day.bachi ? (
                        <span
                          className={`ml-1 text-[11px] text-[var(--amber)] ${day.bachi === "本命" ? "font-bold" : ""}`}
                        >
                          {day.bachi}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </td>
                {hasTide ? (
                  <>
                    <td className="py-1 text-[var(--paper)]">
                      <Events events={tide?.high ?? []} />
                    </td>
                    <td className="py-1 text-[var(--paper)]">
                      <Events events={tide?.low ?? []} />
                    </td>
                  </>
                ) : null}
                <td className="py-1 text-[var(--paper)]">{sunsetJst(day.iso) ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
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
      <h1 className="serif-title mb-4 text-2xl font-bold md:text-3xl">{year}年バチ抜けカレンダー</h1>
      <p className="mb-3 text-[13px] leading-[1.9] text-[var(--paper)]">
        釣行の日を決めるための、バチ抜けシーズン(1月から4月)のカレンダーです。毎日の潮回り(大潮・中潮・小潮)、
        {hasTide ? `${TIDE_STATION}の満潮・干潮の時刻と潮位、` : ""}日没の時刻、月齢、新月・満月を、月ごとに並べています。バチ抜けの条件として語られる「大潮前後」「新月・満月」の日が、ひと目で分かります。
      </p>
      <p className="mb-6 text-[13px] leading-[1.9] text-[var(--paper)]">
        ただし、潮回りだけで抜ける日が決まるわけではありません。見極め方は
        <Link href="/columns/bachi-judge" className="mx-1 text-[var(--teal)] hover:underline">
          バチ抜け発生条件の見極め方
        </Link>
        に書いています。使うルアーは
        <Link href="/lures" className="mx-1 text-[var(--teal)] hover:underline">
          バチ抜けルアー一覧
        </Link>
        から探せます。
      </p>

      <nav aria-label="月の移動" className="mb-6 flex flex-wrap gap-2">
        {months.map((m) => (
          <a
            key={`${m.year}-${m.month}`}
            href={`#m${m.month}`}
            className="rounded border border-[var(--border)] px-3 py-1 text-[12px] text-[var(--paper)] hover:border-[var(--teal)] hover:text-[var(--teal)]"
          >
            {m.month}月
          </a>
        ))}
      </nav>

      <div className="mb-8 rounded-sm border border-[var(--border)] px-3 py-2 text-[11px] leading-[1.8] text-[var(--muted)]">
        <p>
          <span>🌑新月 🌓上弦 🌕満月 🌗下弦 ／ 時刻は日本時間 ／ 満潮・干潮の小さい数字は潮位(cm)</span>
        </p>
        <p className="mt-1">
          <span className="mr-3 rounded-sm bg-[rgba(239,159,39,0.28)] px-1.5 font-bold text-[var(--amber)]">本命</span>
          <span className="mr-3 rounded-sm bg-[rgba(239,159,39,0.10)] px-1.5 text-[var(--amber)]">候補</span>
          <span>管理人のバチ抜けの目安 ／ 黄色の枠が今日</span>
        </p>
      </div>

      <div className="mb-8 rounded-sm border border-[var(--border)] px-3 py-3 text-[12px] leading-[1.9] text-[var(--paper)]">
        <p className="mb-1 text-[13px] font-semibold">バチ抜けの目安の見方</p>
        <p>
          「候補」「本命」は、釣果や実際のバチの発生とは関係なく、次のルールだけで機械的に付けています。
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>大潮の最終日から、大潮のあとの中潮の4日目まで：候補</li>
          <li>そのうち、大潮のあとの中潮の2日目と3日目：本命</li>
          <li>大潮の前の中潮(表では「大潮前」)：印なし</li>
        </ul>
      </div>

      <div className="space-y-10">
        {months.map((month) => (
          <MonthTable key={`${month.year}-${month.month}`} month={month} todayIso={today.iso} />
        ))}
      </div>

      <CalendarNext />

      <section className="mt-10 space-y-2 text-[12px] leading-[1.9] text-[var(--muted)]">
        <h2 className="text-xs tracking-[0.1em]">このカレンダーについて</h2>
        {hasTide ? (
          <>
            <p>
              満潮・干潮の時刻と潮位は、
              <a
                href="https://www.data.jma.go.jp/gmd/kaiyou/db/tide/suisan/"
                target="_blank"
                rel="noopener noreferrer"
                className="mx-1 text-[var(--teal)] hover:underline"
              >
                気象庁「潮位表」
              </a>
              の{TIDE_STATION}の{TIDE_YEAR}年の推算値(天文潮位)から、満潮・干潮だけを取り出して加工したものです。潮位は潮位表基準面からの高さ(cm)です。
            </p>
            <p>
              推算値なので、気圧や風、天候による実際の潮位とは異なります。また、{TIDE_STATION}の値なので、釣り場によって満潮・干潮の時刻や潮位は変わります。釣行前に、釣り場に近い地点の潮位表で確認してください。
            </p>
          </>
        ) : (
          <p>
            このページには、{year}年の満潮・干潮の時刻や潮位は載せていません。釣行前には、気象庁や海上保安庁の潮位表などで、釣り場の時刻を確認してください。
          </p>
        )}
        <p>
          月齢は、新月の時刻から、その日の正午(日本時間)までの経過日数です。潮回りは、旧暦の日にもとづく目安の区分(大潮は旧暦の29〜2日と14〜17日ごろ、小潮は7〜9日と22〜24日ごろなど)で、海上保安庁が紹介している区分に従っています。
        </p>
        <p>
          潮回りの「○日目」は、同じ潮名が続く日を数えたものです。大潮の前の中潮は2日間で、日数ではなく「大潮前」と表示しています。旧暦の日では、候補が2・3・6日と17・18・21日、本命が4・5日と19・20日です。
        </p>
        <p>
          日没は東京の位置から、月齢・潮回りは新月の時刻から、当サイトで計算しています。潮名の区分は、新聞や釣り雑誌、潮見表によって1〜2日ずれることがあります。
        </p>
      </section>
    </div>
  );
}
