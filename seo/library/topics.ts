import { getLibrary, type LibraryTopic } from "./queries";

/** A topic gets its own indexable page only with at least this many courses: fewer is a thin page. */
export const HUB_MIN_COURSES = 10;

/**
 * One hand-written intro per topic, so no two hub pages read the same. Plain descriptions of the subject: no claims
 * about outcomes, jobs or rankings. "other" never gets a hub.
 */
export const TOPIC_INTROS: Record<string, string> = {
  programming: "Courses on writing code: language basics, problem solving, and the habits that make programs work, built from programming tutorials and lecture series on YouTube.",
  web: "Courses on building for the web: HTML, CSS and JavaScript, front-end frameworks, back ends and APIs, made from full-length web development tutorials.",
  "ai-data": "Courses on machine learning, AI and working with data: from statistics and data analysis to neural networks and large language models.",
  cs: "Courses on the ideas under every program: data structures, algorithms, operating systems, networks and how computers work.",
  cloud: "Courses on running software in production: cloud platforms, containers, deployment pipelines and the tools DevOps teams use.",
  school: "Courses that follow school subjects and syllabi, built from teachers' lesson series on YouTube.",
  entrance: "Courses built from preparation series for entrance exams, organised into a daily plan you can keep up with.",
  college: "Courses covering university and college subjects, from full lecture series to semester-long playlists.",
  maths: "Courses on mathematics: algebra, calculus, linear algebra, probability and more, from lecture series and worked-example playlists.",
  science: "Courses on physics, chemistry, biology and other sciences, from lecture series and explainer playlists.",
  business: "Courses on business, marketing and entrepreneurship: strategy, growth, sales and running a company.",
  finance: "Courses on money and accounts: personal finance, investing basics, accounting and financial analysis.",
  design: "Courses on design: UI and UX, graphic design, design tools and the principles behind them.",
  career: "Courses on getting and growing in a job: interview preparation, resumes, and the skills interviews test.",
  languages: "Courses for learning a spoken language, built from lesson series by language teachers on YouTube.",
};

export const hasHub = (t: Pick<LibraryTopic, "id" | "courses">) => t.id in TOPIC_INTROS && t.courses.length >= HUB_MIN_COURSES;

/** The hub topics that currently qualify (from the cached library query). */
export async function getHubTopics() {
  const { topics } = await getLibrary();
  return topics.filter(hasHub);
}

export const topicPath = (id: string) => `/library/${id}`;
