import { Lock } from "lucide-react";
import Thumbnail from "@/components/thumbnail";
import Link from "next/link";
import StatusBadge from "@/components/status-badge";
import { tagLabel } from "@/lib/course-tags";
import { coursePath } from "@/lib/paths";
import { cn, formatDuration } from "@/lib/utils";
import type { CourseTileData } from "@/types/course";

const STATUS = {
  queued: ["idle", "Queued"],
  reading: ["warn", "Building"],
  building: ["warn", "Building"],
  ready: ["ok", "Ready"],
  failed: ["err", "Failed"],
} as const;

/**
 * `compact`: on phones (below sm) the tile becomes one row, a small thumbnail beside the text, so long lists
 * (My courses, Community) are a scan rather than a ~340px-per-course scroll. Bigger screens keep the card.
 */
export default function CourseTile({ course, compact = false }: { course: CourseTileData; compact?: boolean }) {
  const [tone, label] = STATUS[course.status];
  const topics = (course.tags ?? []).filter((t) => t !== "other").slice(0, 2).flatMap((t) => tagLabel(t) ?? []);
  const flags = [course.status !== "ready" && label, course.isPrivate && "Private"].filter(Boolean).join(" · ");

  return (
    <Link
      href={coursePath(course.slug)}
      className={cn(
        "flex w-full flex-col gap-3 rounded-card bg-surface p-2.5 shadow-[0_0_0_1px_var(--line)] transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-[0_30px_60px_-30px_rgba(22,49,92,0.45),0_0_0_1px_var(--line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        compact && "max-sm:flex-row max-sm:items-center max-sm:rounded-2xl max-sm:p-2 max-sm:hover:translate-y-0",
      )}
    >
      <div className={cn("relative aspect-video overflow-hidden rounded-2xl bg-lime-soft", compact && "max-sm:w-[132px] max-sm:shrink-0 max-sm:rounded-xl")}>
        <Thumbnail src={course.thumbnail} fill sizes={compact ? "(min-width: 640px) 360px, 132px" : "(min-width: 768px) 360px, 100vw"} className="object-cover" />
        {course.status !== "ready" && (
          <StatusBadge tone={tone} className={cn("absolute top-3 left-3", compact && "max-sm:hidden")}>
            {label}
          </StatusBadge>
        )}
        {course.isPrivate && (
          <span className={cn("absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[0.75rem] font-medium text-[#0f1611]", compact && "max-sm:hidden")}>
            <Lock aria-hidden="true" className="size-3" />
            Private
          </span>
        )}
        <span
          className={cn(
            "absolute right-3 bottom-3 rounded-full bg-white px-2.5 py-1.5 font-mono text-label tracking-[0.07em] text-[#0f1611] tabular-nums",
            compact && "max-sm:right-1.5 max-sm:bottom-1.5 max-sm:px-1.5 max-sm:py-0.5 max-sm:text-[0.65rem] max-sm:tracking-normal",
          )}
        >
          {formatDuration(course.durationSeconds)}
        </span>
      </div>
      <div className={cn("flex flex-1 flex-col justify-between gap-1.5 px-2 pb-2", compact && "max-sm:min-w-0 max-sm:gap-1 max-sm:px-0.5 max-sm:pb-0")}>
        <div className={cn("flex flex-col gap-2", compact && "max-sm:gap-0.5")}>
          <h3 className={cn("line-clamp-2 text-h3 font-medium", compact && "max-sm:text-[0.95rem] max-sm:leading-snug")}>{course.title}</h3>
          <span className={cn("text-[0.9rem] font-medium", compact && "max-sm:truncate max-sm:text-[0.8rem] max-sm:font-normal max-sm:text-ink-soft")}>{course.channel}</span>
          {/* On the phone row the status and Private badges can't sit on a 132px thumbnail: they come here as text. */}
          {compact && flags && <span className="text-[0.75rem] font-medium text-warn-fg sm:hidden">{flags}</span>}
          {topics.length > 0 && (
            <span className={cn("flex flex-wrap gap-1.5", compact && "max-sm:hidden")}>
              {topics.map((topic) => (
                <span key={topic} className="rounded-full bg-lime-soft px-2.5 py-0.5 text-[0.75rem] font-medium text-pill-ink">
                  {topic}
                </span>
              ))}
            </span>
          )}
        </div>
        <div className="justify-end">
          {(course.addedBy || course.learners !== undefined) && (
            <span className={cn("flex justify-between gap-3 border-t pt-2.5 text-[0.85rem] text-ink-soft", compact && "max-sm:border-0 max-sm:pt-0 max-sm:text-[0.75rem]")}>
              {course.addedBy && (
                <span className={cn(compact && "max-sm:hidden")}>
                  added by{" "}
                  <span className="font-medium text-ink">
                    {course.addedBy.split(" ")[0]}
                  </span>
                </span>
              )}
              {course.learners !== undefined && (
                <span className={cn("ml-auto tabular-nums", compact && "max-sm:ml-0")}>
                  {course.learners.toLocaleString("en")} learning
                </span>
              )}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
