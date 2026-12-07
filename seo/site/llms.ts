import { SITE_URL } from "../config";
import { GUIDES } from "../guides/guides";
import { getHubTopics, topicPath } from "../library/topics";

// llms.txt (llmstxt.org): a plain-markdown summary that AI assistants can read in one fetch.
// Rules: only facts that are true on the live site today. No prices (they change and differ by region: link /pricing),
// no usage numbers without an "as of" date, no promises.
export const LLMS_TXT = `# CourseIt

> CourseIt turns any YouTube video or playlist into a structured course you can finish: lessons, study notes, quizzes, a placement test and a daily plan that fits your time. Videos play in YouTube's own player, so creators keep their views.

CourseIt is made by Triggerfy, a small studio run by Abhishek Kumar (New Delhi, India). It is a member of the NVIDIA Inception program. Courses are written by NVIDIA Nemotron models on Nebius Token Factory, from each video's own captions.

## What it does

- Paste a YouTube video or playlist link; CourseIt reads the captions and splits the content into lessons on topic boundaries.
- Each lesson gets study notes and a short quiz with explanations; a wrong answer can replay the exact moment the idea is taught.
- A short placement test skips lessons you already know.
- A daily plan packs the lessons into the minutes per day you choose.
- Roadmaps combine courses from different creators into one learning path, in stages.
- Videos without captions can't be turned into courses.
- Joining a course someone already built is free. Plans are for building new courses: see [Pricing](${SITE_URL}/pricing).

## Key pages

- [Home](${SITE_URL}/): what CourseIt is and how it works
- [Course library](${SITE_URL}/library): every free public course, by topic
- [Guides](${SITE_URL}/guides): practical guides for learning from YouTube (listed below)
- [Pricing](${SITE_URL}/pricing): plans and what each includes, priced by region
- [About](${SITE_URL}/about): who builds CourseIt and why
- [Privacy policy](${SITE_URL}/privacy)
- [Terms](${SITE_URL}/terms)
- [Refunds](${SITE_URL}/refunds)

{{GUIDES}}{{TOPICS}}## Optional

- [Source code on GitHub](https://github.com/abhishek-01k/courseIt) (MIT licence)
- [Demo video](https://youtu.be/dm69e4neiP0)
`;

/** Every published guide, from the same registry /guides and the sitemap use, so this list never goes stale. */
export const guidesSection = () =>
  `## Guides\n\n${GUIDES.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}): ${g.description}`).join("\n")}\n\n`;

/** Topic pages that exist right now (10+ courses each). Left out, not guessed, if the database can't be read. */
export async function topicsSection() {
  try {
    const hubs = await getHubTopics();
    if (!hubs.length) return "";
    return `## Courses by topic\n\n${hubs.map((t) => `- [${t.label}](${SITE_URL}${topicPath(t.id)}): ${t.courses.length} free courses`).join("\n")}\n\n`;
  } catch {
    return "";
  }
}

export async function GET() {
  const body = LLMS_TXT.replace("{{GUIDES}}", guidesSection()).replace("{{TOPICS}}", await topicsSection());
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
