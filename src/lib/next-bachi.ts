import {
  buildMonths,
  todayJst,
  type CalendarDay,
  type CalendarMonth
} from "@/lib/tide-calendar";
import { tideDaysOfMonth, TIDE_YEAR, type TideEvent } from "@/lib/tide-tokyo";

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

  const tideByDate = new Map<string, TideEvent[]>();
  for (const m of months) {
    if (m.year !== TIDE_YEAR) continue;
    for (const t of tideDaysOfMonth(m.month)) tideByDate.set(t.date, t.high);
  }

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
