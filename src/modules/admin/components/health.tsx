import type { Health } from "../health-queries";
import { DayBars } from "./charts";
import { cn } from "@/lib/utils";
import { change, n, pct, Section, Tiles } from "./ui";

const shortDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });

/** The top of /admin: is CourseIt growing, do learners come back, do they learn, do they pay? */
export function HealthView({ h }: { h: Health }) {
  const { funnel: f, growth: g, returnRates: r } = h;
  return (
    <>
      <Section title="This week">
        <Tiles
          tiles={[
            { label: "Learners", value: f.opened, note: `${n(g.newWeek)} new in the last 7 days`, change: change(g.newWeek, g.newPrev) },
            { label: "Active this week", value: g.activeWeek, note: `${n(g.activePrev)} the week before`, change: change(g.activeWeek, g.activePrev) },
            {
              label: "Returning this week",
              value: g.returningWeek,
              note: `${pct(g.activeWeek ? g.returningWeek / g.activeWeek : null)} of this week's learners came before`,
              change: change(g.returningWeek, g.returningPrev),
            },
            { label: "Paying", value: f.paying, note: `${pct(f.opened ? f.paying / f.opened : null)} of learners` },
          ]}
        />
        <p className="text-[0.8rem] text-ink-soft">
          Last 7 days vs the 7 before. A learner is anyone who opened CourseIt at least once; returning means they first came on an earlier day.
        </p>
      </Section>

      <Section title="Do they come back?">
        <Tiles
          tiles={[
            { label: "Next day", value: pct(r.d1), note: `of ${n(r.bases.d1)} learners came back the day after their first visit` },
            { label: "Within 7 days", value: pct(r.d7), note: `of ${n(r.bases.d7)} learners at least a week old` },
            { label: "After 30 days", value: pct(r.d30), note: r.bases.d30 ? `of ${n(r.bases.d30)} learners still visiting a month later` : "nobody is 30 days old yet" },
          ]}
        />
        <div className="grid gap-6 pt-2 lg:grid-cols-[1fr_1.3fr]">
          <DayBars title="Returning learners per day" unit="returning" points={h.returningSeries} />
          <CohortTable cohorts={h.cohorts} />
        </div>
      </Section>

      <Section title="From sign-up to paying">
        <Funnel
          steps={[
            { label: "Signed up", value: f.signedUp },
            { label: "Opened CourseIt", value: f.opened },
            { label: "Took a course", value: f.enrolled },
            { label: "Learned a lesson", value: f.learned, hint: "watched 80% or finished the quiz" },
            { label: "Came back another day", value: f.cameBack },
            { label: "Paying now", value: f.paying },
          ]}
        />
        <p className="text-[0.8rem] text-ink-soft">
          Each step counts everyone who ever reached it, so steps don&rsquo;t have to happen in this order. &ldquo;Of above&rdquo; compares a step with the one before it.
        </p>
      </Section>
    </>
  );
}

function Funnel({ steps }: { steps: { label: string; value: number; hint?: string }[] }) {
  const top = steps[0]?.value || 1;
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((s, i) => {
        const prev = i ? steps[i - 1].value : null;
        return (
          <li key={s.label} className="grid grid-cols-[minmax(0,11rem)_1fr_7rem] items-center gap-x-3 gap-y-1 max-sm:grid-cols-[1fr_7rem]">
            <span className="text-[0.92rem] max-sm:col-span-2">
              {s.label}
              {s.hint && <span className="block text-[0.78rem] text-ink-soft">{s.hint}</span>}
            </span>
            <span className="h-6 overflow-hidden rounded-[8px] bg-paper shadow-[inset_0_0_0_1px_var(--line)]">
              <span className="block h-full rounded-[8px] bg-moss" style={{ width: `${Math.max(0.5, (s.value / top) * 100)}%` }} />
            </span>
            <span className="text-right text-[0.88rem] tabular-nums">
              <span className="font-medium">{n(s.value)}</span>
              <span className="block text-[0.78rem] text-ink-soft">{prev ? `${pct(s.value / prev)} of above` : "everyone"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CohortTable({ cohorts }: { cohorts: Health["cohorts"] }) {
  const weeks = cohorts[0]?.weeks.length ?? 0;
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-medium">Weekly cohorts</span>
        <span className="text-[0.85rem] text-ink-soft">% of each week&rsquo;s new learners active N weeks later</span>
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] border-collapse text-[0.85rem] tabular-nums">
          <thead>
            <tr className="text-ink-soft">
              <th scope="col" className="py-1.5 pr-2 text-left font-normal">First week</th>
              <th scope="col" className="px-1.5 py-1.5 text-right font-normal">New</th>
              {Array.from({ length: weeks }, (_, i) => (
                <th key={i} scope="col" className="px-1 py-1.5 text-center font-normal">
                  W{i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c) => (
              <tr key={c.week} className="border-t border-line">
                <th scope="row" className="py-1.5 pr-2 text-left font-normal whitespace-nowrap">
                  {shortDay(c.week)}
                </th>
                <td className="px-1.5 py-1.5 text-right">{n(c.size)}</td>
                {c.weeks.map((v, i) => (
                  <td key={i} className="p-0.5">
                    {v == null ? (
                      <span className="block py-1 text-center text-ink-soft/50">·</span>
                    ) : (
                      <span
                        className={cn("block rounded-[6px] py-1 text-center", i === c.current && "outline-1 outline-ink-soft outline-dashed")}
                        title={i === c.current ? "This week so far" : undefined}
                        style={{
                          background: `color-mix(in srgb, var(--moss) ${Math.round(Math.min(1, v * 2) * 85)}%, transparent)`,
                          color: v >= 0.35 ? "var(--paper)" : "var(--ink)",
                        }}
                      >
                        {pct(v)}
                        {i === c.current && <span aria-label=" so far">*</span>}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!cohorts.length && <p className="text-ink-soft">No learners yet.</p>}
      <p className="text-[0.8rem] text-ink-soft">* this week, still counting. Weeks start on Monday (UTC).</p>
    </figure>
  );
}
