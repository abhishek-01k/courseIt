import Link from "next/link";
import { notFound } from "next/navigation";
import Pill from "@/components/pill";
import { COURSE_LANGUAGES } from "@/lib/course-tags";
import { coursePath } from "@/lib/paths";
import { formatDuration } from "@/lib/utils";
import { SITE_URL } from "../config";
import { getLibrary } from "./queries";
import { TOPIC_INTROS, hasHub, topicPath } from "./topics";

const languageLabel = (id: string | null) => (id && id !== "english" ? (COURSE_LANGUAGES.find((l) => l.id === id)?.label ?? null) : null);

/** Loads a hub topic, or null when it doesn't exist or has too few courses to deserve a page. */
export async function getHub(id: string) {
  const { topics } = await getLibrary();
  const topic = topics.find((t) => t.id === id);
  return topic && hasHub(topic) ? topic : null;
}

/**
 * /library/<topic>: every public course in one topic, English first then most-joined (the order getLibrary gives).
 * The course list is live data, so each hub is unique; the intro is hand-written per topic in topics.ts.
 */
export default async function TopicPage({ id }: { id: string }) {
  const topic = await getHub(id);
  if (!topic) notFound();
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Free ${topic.label} courses on CourseIt`,
    numberOfItems: topic.courses.length,
    itemListElement: topic.courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${coursePath(c.slug)}`, name: c.title })),
  };
  return (
    <article className="mx-auto flex w-full max-w-[880px] flex-col px-4 pt-36 pb-[110px] sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }} />
      <Link href="/library" className="text-[0.9rem] text-ink-soft hover:text-ink">
        ← Course library
      </Link>
      <div className="mt-4">
        <Pill>{topic.courses.length} free courses</Pill>
      </div>
      <h1 className="mt-4 text-h1">
        Learn <em className="italic text-moss">{topic.label.toLowerCase()}</em> from YouTube
      </h1>
      <p className="mt-5 text-[1.05rem] text-ink-soft">{TOPIC_INTROS[topic.id]}</p>
      <p className="mt-3 text-[1.05rem] text-ink-soft">
        Each one is split into lessons with study notes, quizzes and a daily plan, and the videos play in YouTube&apos;s own player. Joining is free.
      </p>
      <ul className="mt-10 flex flex-col divide-y divide-[var(--line)]">
        {topic.courses.map((c) => {
          const language = languageLabel(c.language);
          return (
            <li key={c.slug} className="py-3">
              <Link href={coursePath(c.slug)} className="font-medium text-ink hover:text-moss">
                {c.title}
              </Link>
              <p className="text-[0.88rem] text-ink-soft tabular-nums">
                {c.channel} · {c.lessons} lessons · {formatDuration(c.seconds)}
                {language && ` · ${language}`}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-10 text-[0.95rem] text-ink-soft">
        Looking for something else? Browse the <Link href="/library" className="text-moss underline underline-offset-2">full library</Link> or read{" "}
        <Link href="/guides/how-to-finish-a-youtube-course" className="text-moss underline underline-offset-2">how to finish a YouTube course</Link>.
      </p>
    </article>
  );
}

export { topicPath };
