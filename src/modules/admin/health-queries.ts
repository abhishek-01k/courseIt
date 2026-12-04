import { sql } from "drizzle-orm";
import { rows } from "./queries";
import { daysAgo, paidSql } from "./learner-where";

// The /admin "Health" view: the few numbers that say whether CourseIt is working.
// Is it growing, do learners come back, do they actually learn, do they pay?
// A learner's first day is their first row in user_day (the first day they opened CourseIt), the same
// rule the rest of /admin uses. Days are UTC strings (close enough across zones).

export type Cohort = { week: string; size: number; current: number | null; weeks: (number | null)[] };

/** Weeks after signup shown in the cohort table (week 0 is the signup week itself, always 100%). */
export const COHORT_WEEKS = 6;

export async function getHealth() {
  const today = daysAgo(0);
  const weekStart = daysAgo(6);
  const prevWeekStart = daysAgo(13);
  const month = daysAgo(29);

  const [[funnel], [growth], [back], returningByDay, cohortRows] = await Promise.all([
    // Signed up → opened → took a course → learned a lesson → came back another day → paying.
    rows<{ signedUp: number; opened: number; enrolled: number; learned: number; cameBack: number; paying: number }>(sql`
      select (select count(*) from "user")::int as "signedUp",
             (select count(distinct user_id) from user_day)::int as opened,
             (select count(distinct user_id) from enrollment)::int as enrolled,
             (select count(distinct user_id) from (
                select user_id from lesson_watch where watched_at is not null
                union select user_id from lesson_progress) l)::int as learned,
             (select count(*) from (select user_id from user_day group by user_id having count(*) >= 2) b)::int as "cameBack",
             (select count(*) from "user" u where ${paidSql(sql.raw("u"))})::int as paying`),

    // New and active learners this week vs the week before, split into new and returning.
    rows<{ newWeek: number; newPrev: number; activeWeek: number; activePrev: number; returningWeek: number; returningPrev: number }>(sql`
      with f as (select user_id, min(day) as first from user_day group by user_id)
      select count(*) filter (where first >= ${weekStart})::int as "newWeek",
             count(*) filter (where first >= ${prevWeekStart} and first < ${weekStart})::int as "newPrev",
             (select count(distinct user_id) from user_day where day >= ${weekStart})::int as "activeWeek",
             (select count(distinct user_id) from user_day where day >= ${prevWeekStart} and day < ${weekStart})::int as "activePrev",
             (select count(distinct d.user_id) from user_day d join f on f.user_id = d.user_id
                where d.day >= ${weekStart} and f.first < ${weekStart})::int as "returningWeek",
             (select count(distinct d.user_id) from user_day d join f on f.user_id = d.user_id
                where d.day >= ${prevWeekStart} and d.day < ${weekStart} and f.first < ${prevWeekStart})::int as "returningPrev"
      from f`),

    // Return rates. Each one only counts learners old enough to have had the chance.
    rows<{ d1Base: number; d1: number; d7Base: number; d7: number; d30Base: number; d30: number }>(sql`
      with f as (select user_id, min(day)::date as first from user_day group by user_id),
           d as (select user_id, day::date as day from user_day)
      select count(*) filter (where first <= ${today}::date - 1)::int as "d1Base",
             count(*) filter (where first <= ${today}::date - 1
               and exists (select 1 from d where d.user_id = f.user_id and d.day = f.first + 1))::int as d1,
             count(*) filter (where first <= ${today}::date - 7)::int as "d7Base",
             count(*) filter (where first <= ${today}::date - 7
               and exists (select 1 from d where d.user_id = f.user_id and d.day between f.first + 1 and f.first + 7))::int as d7,
             count(*) filter (where first <= ${today}::date - 30)::int as "d30Base",
             count(*) filter (where first <= ${today}::date - 30
               and exists (select 1 from d where d.user_id = f.user_id and d.day >= f.first + 30))::int as d30
      from f`),

    // Returning learners per day (active that day, first came on an earlier day).
    rows<{ day: string; n: number }>(sql`
      select d.day, count(*)::int as n
      from user_day d join (select user_id, min(day) as first from user_day group by user_id) f on f.user_id = d.user_id
      where d.day >= ${month} and d.day > f.first
      group by d.day`),

    // Weekly cohorts (Monday weeks): of the learners who first came in a week, how many were active N weeks later.
    // One row per (cohort week, weeks since signup). Week 0 is everyone in the cohort, so it is the cohort size.
    rows<{ week: string; n: number; users: number }>(sql`
      with c as (select user_id, date_trunc('week', min(day)::date)::date as wk from user_day group by user_id),
           a as (select distinct d.user_id, c.wk, ((date_trunc('week', d.day::date)::date - c.wk) / 7)::int as n
                 from user_day d join c on c.user_id = d.user_id
                 where c.wk >= date_trunc('week', ${today}::date)::date - ${7 * COHORT_WEEKS}::int)
      select wk::text as week, n, count(*)::int as users
      from a where n between 0 and ${COHORT_WEEKS}::int
      group by wk, n`),
  ]);

  // A cohort's week N hasn't happened yet if it starts after this week's Monday: show it as null, not 0%.
  const thisMonday = mondayOf(today);
  const byWeek = new Map<string, Map<number, number>>();
  for (const r of cohortRows) {
    if (!byWeek.has(r.week)) byWeek.set(r.week, new Map());
    byWeek.get(r.week)!.set(r.n, r.users);
  }
  const cohorts: Cohort[] = [...byWeek.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([week, counts]) => {
      const size = counts.get(0) ?? 0;
      // The week running now is only partly counted, so the table marks it instead of reading it as a drop.
      const current = Array.from({ length: COHORT_WEEKS }, (_, i) => addDays(week, 7 * (i + 1))).indexOf(thisMonday);
      return {
        week,
        size,
        current: current < 0 ? null : current,
        weeks: Array.from({ length: COHORT_WEEKS }, (_, i) =>
          addDays(week, 7 * (i + 1)) > thisMonday || !size ? null : (counts.get(i + 1) ?? 0) / size,
        ),
      };
    });

  const returningMap = new Map(returningByDay.map((r) => [r.day, r.n]));
  const returningSeries = Array.from({ length: 30 }, (_, i) => {
    const day = daysAgo(29 - i);
    return { day, value: returningMap.get(day) ?? 0 };
  });

  const rate = (k: number, base: number) => (base ? k / base : null);
  return {
    funnel,
    growth,
    returnRates: {
      d1: rate(back.d1, back.d1Base),
      d7: rate(back.d7, back.d7Base),
      d30: rate(back.d30, back.d30Base),
      bases: { d1: back.d1Base, d7: back.d7Base, d30: back.d30Base },
    },
    returningSeries,
    cohorts,
  };
}
export type Health = Awaited<ReturnType<typeof getHealth>>;

function addDays(day: string, n: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}
/** The Monday on or before a YYYY-MM-DD day (Postgres date_trunc('week') weeks). */
function mondayOf(day: string) {
  const dow = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(day, -dow);
}
