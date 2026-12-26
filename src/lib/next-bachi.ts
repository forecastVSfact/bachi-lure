import {
  buildMonths,
  todayJst,
  type CalendarDay,
  type CalendarMonth
} from "@/lib/tide-calendar";
import { sunsetJst, tideDaysOfMonth, TIDE_YEAR, type TideEvent } from "@/lib/tide-tokyo";

// バチ抜けのシーズン(1〜4月)だけを載せる
const SEASON_START_MONTH = 1;
const SEASON_END_MONTH = 4;

/** シーズン中は今月から4月まで、シーズン外は次のシーズン(翌年1〜4月)を返す */
export function seasonMonths(today: { year: number; month: number }): CalendarMonth[] {
  const inSeason = today.month >= SEASON_START_MONTH && today.month <= SEASON_END_MONTH;
  const year = today.month > SEASON_END_MONTH ? today.year + 1 : today.year;
  const startMonth = inSeason ? today.month : SEASON_START_MONTH;
  return buildMonths(year, startMonth, SEASON_END_MONTH - startMonth + 1);
}

/** 今日以降で、いちばん近い「候補・本命」の連なり(最大5日)を返す */
export function nextBachiRun(months: CalendarMonth[], todayIso: string): CalendarDay[] {
  const days = months.flatMap((m) => m.days);
  const start = days.findIndex((d) => d.iso >= todayIso && d.bachi);
  if (start < 0) return [];
  const run: CalendarDay[] = [];
  for (let i = start; i < days.length && days[i].bachi && run.length < 5; i++) run.push(days[i]);
  return run;
}

/** 日付(YYYY-MM-DD)ごとの満潮。潮位データのない年は含まない */
function highTideByDate(months: CalendarMonth[]): Map<string, TideEvent[]> {
  const map = new Map<string, TideEvent[]>();
  for (const m of months) {
    if (m.year !== TIDE_YEAR) continue;
    for (const t of tideDaysOfMonth(m.month)) map.set(t.date, t.high);
  }
  return map;
}

/** 午後(12:00以降)の最初の満潮の時刻。無ければ null */
function afternoonHigh(high: TideEvent[] | undefined): string | null {
  return (high ?? []).map(([time]) => time).find((time) => time >= "12:00") ?? null;
}

export type HonmeiDay = {
  iso: string;
  month: number;
  day: number;
  /** 0=日 〜 6=土 */
  weekday: number;
  tide: string;
  /** 午後の満潮の時刻。無ければ null */
  high: string | null;
};

export type NextHonmei = {
  /** 今日から、最初の本命の日まで(今日が本命なら0) */
  daysUntil: number;
  /** 次の本命の日(連なる本命を、日付順に) */
  honmei: HonmeiDay[];
  /** 本命の前後の候補の日 */
  around: HonmeiDay[];
  /** 最初の本命の日の日没(HH:MM) */
  sunset: string | null;
};

function daysBetween(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = toIso.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000);
}

/** 今日以降で、いちばん近い本命の日と、その前後の候補の日 */
export function getNextHonmei(months: CalendarMonth[], todayIso: string): NextHonmei | null {
  const days = months.flatMap((m) => m.days);
  const first = days.findIndex((d) => d.iso >= todayIso && d.bachi === "本命");
  if (first < 0) return null;

  let start = first;
  while (start > 0 && days[start - 1].bachi && days[start - 1].iso >= todayIso) start -= 1;
  let end = first;
  while (end < days.length - 1 && days[end + 1].bachi) end += 1;

  const tideByDate = highTideByDate(months);
  const toDay = (day: CalendarDay): HonmeiDay => {
    const [, month, d] = day.iso.split("-").map(Number);
    return {
      iso: day.iso,
      month,
      day: d,
      weekday: day.weekday,
      tide: day.tide,
      high: afternoonHigh(tideByDate.get(day.iso))
    };
  };

  const run = days.slice(start, end + 1);
  return {
    daysUntil: daysBetween(todayIso, days[first].iso),
    honmei: run.filter((d) => d.bachi === "本命").map(toDay),
    around: run.filter((d) => d.bachi === "候補").map(toDay),
    sunset: sunsetJst(days[first].iso)
  };
}

export type HomeBachiDay = {
  iso: string;
  month: number;
  day: number;
  /** 0=日 〜 6=土 */
  weekday: number;
  tide: string;
  bachi: "本命" | "候補";
  /** 午後(12:00以降)の満潮の時刻(日本時間 HH:MM)。潮位データのない年や、午後に満潮がない日は null */
  high: string | null;
};

export type HomeBachi = {
  /** 候補日。近い順に最大 limit 日 */
  days: HomeBachiDay[];
  /** シーズン(1〜4月)の外にいるか。外なら「次のシーズン」の候補日を出している */
  offSeason: boolean;
  /** 候補日の年 */
  seasonYear: number;
};

/** トップページ用: 次の候補日を近い順に最大 limit 日と、その日の満潮時刻 */
export function getHomeBachi(limit = 3, now: Date = new Date()): HomeBachi {
  const today = todayJst(now);
  const months = seasonMonths(today);
  const offSeason = today.month > SEASON_END_MONTH || today.month < SEASON_START_MONTH;
  const run = nextBachiRun(months, today.iso).slice(0, limit);

  const tideByDate = highTideByDate(months);

  const days: HomeBachiDay[] = run.map((day) => {
    const [, month, d] = day.iso.split("-").map(Number);
    return {
      iso: day.iso,
      month,
      day: d,
      weekday: day.weekday,
      tide: day.tide,
      bachi: day.bachi as "本命" | "候補",
      high: (tideByDate.get(day.iso) ?? []).map(([time]) => time).find((time) => time >= "12:00") ?? null
    };
  });

  return { days, offSeason, seasonYear: months[0].year };
}
