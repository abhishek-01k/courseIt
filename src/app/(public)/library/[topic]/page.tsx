import type { Metadata } from "next";
import { COURSE_TAGS } from "@/lib/course-tags";
import TopicPage, { getHub } from "../../../../../seo/library/topic-page";

// Topic hubs live in seo/library (SEO lane). This file only routes /library/<topic>; topics with fewer than
// HUB_MIN_COURSES courses 404 instead of becoming thin pages.
export function generateStaticParams() {
  return COURSE_TAGS.filter((t) => t.id !== "other").map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/library/[topic]">): Promise<Metadata> {
  const topic = await getHub((await params).topic);
  if (!topic) return { robots: { index: false } };
  const title = `Free ${topic.label} courses from YouTube, with notes and quizzes · CourseIt`;
  const description = `${topic.courses.length} free ${topic.label.toLowerCase()} courses built from YouTube videos and playlists, each with lessons, study notes, quizzes and a daily plan.`;
  return { title, description, alternates: { canonical: `https://www.courseit.xyz/library/${topic.id}` } };
}

export default async function Page({ params }: PageProps<"/library/[topic]">) {
  return <TopicPage id={(await params).topic} />;
}
