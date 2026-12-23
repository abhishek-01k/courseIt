import { answerBy, nemotronJson, nemotronText, type Nemotron, type Schema, type Usage } from "@/lib/ai";
import { AI } from "@/lib/constants";
import type { Chapter } from "@/types/youtube";

// Everything here treats model output as untrusted: wrong types, out-of-range times and missing
// fields are dropped or clamped, and an unusable answer throws so the job step retries.

// `part`: plan only this stretch of the video (seconds). Videos over 90 minutes are planned in parts, one
// call each (src/inngest/build-course.ts), because one call over a long transcript tends to stop early.
type Part = { from: number; to: number };
type VideoNotes = { id: string; title: string; durationSeconds: number; notes: string; chapters: Chapter[]; part?: Part };

/** The stretch of a video to plan: its part, or all of it. */
const span = (v: { durationSeconds: number; part?: Part }) => v.part ?? { from: 0, to: v.durationSeconds };

export type PlannedLesson = { title: string; videoId: string; startSeconds: number; endSeconds: number; summary: string };

export type WrittenLesson = {
  model: Nemotron; // which Nemotron wrote it (a backup if the first choice was overloaded)
  usage: Usage; // tokens it took, for measuring cost
  notes: string;
  questions: { prompt: string; options: string[]; answerIndex: number; explanation: string; replaySeconds: number }[];
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const int = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : NaN);
const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

// JSON Schemas for each answer. Token Factory enforces them, so the JSON is always valid and shaped right;
// the checks below still guard the meaning (times inside the video, lesson numbers that exist).
const text = { type: "string", minLength: 1 };
const integer = (minimum?: number, maximum?: number) => ({ type: "integer", ...(minimum !== undefined && { minimum }), ...(maximum !== undefined && { maximum }) });
const list = (items: Schema, minItems: number, maxItems?: number) => ({ type: "array", items, minItems, ...(maxItems && { maxItems }) });
const object = (properties: Record<string, Schema>): Schema => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
const choices = (n: number) => ({ options: list(text, n, n), answerIndex: integer(0, n - 1) });

const PLAN = object({ lessons: list(object({ title: text, videoId: text, startSeconds: integer(0), endSeconds: integer(0), summary: text }), 1) });
const QUIZ_QUESTIONS = list(object({ prompt: text, ...choices(4), explanation: text, replaySeconds: integer(0) }), 4, 5);
const LESSON = object({ notes: text, questions: QUIZ_QUESTIONS });
const QUIZ = object({ questions: QUIZ_QUESTIONS });
// The test shows 3 answers plus "Skip this question".
const PLACEMENT_OPTIONS = 3;
const PLACEMENT = object({ questions: list(object({ prompt: text, ...choices(PLACEMENT_OPTIONS), explanation: text, lessons: list(integer(1), 1, 3) }), 10, 10) });
const MIN_PLACEMENT_QUESTIONS = 3;

/** "[01:02:05] text" lines → seconds. */
const hhmmss = (s: number) =>
  [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");

const lineSeconds = (line: string) => {
  const m = /^\[(\d{1,2}):(\d{2}):(\d{2})\]/.exec(line.trim());
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : null;
};

export async function planLessons(courseTitle: string, videos: VideoNotes[]): Promise<{ lessons: PlannedLesson[]; model: Nemotron }> {
  const { json: raw, model } = await nemotronJson(
    "super",
    `You design online courses from video lectures. Reply with JSON only:
{"lessons":[{"title":string,"videoId":string,"startSeconds":integer,"endSeconds":integer,"summary":string}]}
Rules:
- Split the material into lessons of about 8–25 minutes, each covering one coherent idea. Follow the video order.
- A lesson never spans two videos. Use the exact videoId given.
- startSeconds/endSeconds are positions in that video, taken from the [HH:MM:SS] timestamps in the notes.
- Leave out intros, outros, sponsor segments and recaps that teach nothing new.
- If the creator's chapters are listed, they are where the creator meant topics to change: start lessons on chapter boundaries, merge chapters shorter than ~5 minutes into a neighbour, and split chapters longer than ~25 minutes.
- title: short and specific (max 60 chars). summary: one sentence on what the learner will be able to do.`,
    `Course: "${courseTitle}"\n\n` +
      videos
        .map((v) => {
          const { from, to } = span(v);
          const inPart = v.chapters.filter((c) => c.startSeconds >= from && c.startSeconds < to);
          const chapters = inPart.length
            ? `Creator's chapters:\n${inPart.map((c) => `[${hhmmss(c.startSeconds)}] ${c.title}`).join("\n")}\n\nTranscript:\n`
            : "";
          const length = v.part ? `length ${v.durationSeconds}s; plan only ${from}s–${to}s, the part of the video in these notes` : `length ${v.durationSeconds}s`;
          return `=== VIDEO ${v.id} "${v.title}" (${length})\n${chapters}${v.notes}`;
        })
        .join("\n\n"),
    PLAN,
    { think: false, maxTokens: 32000 }, // thinking off: ~8s instead of 10–100s, same plan quality in tests
  );

  const byId = new Map(videos.map((v, i) => [v.id, { ...v, order: i }]));
  const lessons = (Array.isArray((raw as { lessons?: unknown }).lessons) ? (raw as { lessons: unknown[] }).lessons : [])
    .map((l) => {
      const o = (l ?? {}) as Record<string, unknown>;
      const video = byId.get(str(o.videoId));
      if (!video) return null;
      // Snap to the creator's chapter starts: the model rounds to transcript timestamps a few seconds off.
      const snap = (t: number) => video.chapters.find((c) => Math.abs(c.startSeconds - t) <= 90)?.startSeconds ?? t;
      const { from, to } = span(video);
      const startSeconds = clamp(snap(int(o.startSeconds)), from, to);
      const endSeconds = clamp(snap(int(o.endSeconds)), from, to);
      const title = str(o.title).slice(0, 80);
      if (!title || !(endSeconds - startSeconds >= 60)) return null;
      return { title, videoId: video.id, startSeconds, endSeconds, summary: str(o.summary), order: video.order };
    })
    .filter((l) => l !== null)
    .sort((a, b) => a.order - b.order || a.startSeconds - b.startSeconds)
    .map(({ title, videoId, startSeconds, endSeconds, summary }) => ({ title, videoId, startSeconds, endSeconds, summary }));

  return { lessons: repairPlan(lessons, videos), model };
}

/**
 * Videos over 90 minutes are planned in parts of about an hour, one call each, run in parallel like a playlist's videos.
 * Over a whole long transcript the model tends to stop early: on six 2-4h videos (23 Dec 2026), Super's own lessons
 * covered 78% of the video in one call and 91% in 1-hour parts. Each part ends at the creator's chapter start nearest
 * its 1-hour mark (within 15 minutes), so a chapter is rarely cut in two.
 */
const PLAN_IN_PARTS = 90 * 60;
const PART = 3600;
export function planParts(durationSeconds: number, chapters: { startSeconds: number }[]): Part[] {
  if (durationSeconds <= PLAN_IN_PARTS) return [{ from: 0, to: durationSeconds }];
  const parts: { from: number; to: number }[] = [];
  let from = 0;
  while (durationSeconds - from > PART * 1.5) {
    const mark = from + PART;
    const near = chapters.map((c) => c.startSeconds).filter((t) => Math.abs(t - mark) <= 15 * 60 && t > from + 20 * 60);
    const to = near.length ? near.reduce((a, b) => (Math.abs(b - mark) < Math.abs(a - mark) ? b : a)) : mark;
    parts.push({ from, to });
    from = to;
  }
  parts.push({ from, to: durationSeconds });
  return parts;
}

const MIN_LESSON = 4 * 60;
const GAP = 2 * 60;
const CHUNK = 12 * 60;
const MAX_LESSON = 30 * 60;

/**
 * The model's plan can stop early or leave holes (seen: a 3.5h video planned only to 2h11m) and can
 * make lessons too short. This makes the plan whole without another AI call:
 * - overlaps are trimmed;
 * - any stretch over 2 minutes it skipped becomes lessons from the creator's chapters, or 12-minute parts;
 * - lessons over 30 minutes are split at the creator's chapters inside them, then into equal parts
 *   of at most 12 minutes (seen: a 1h48m "lesson" in a 2h video);
 * - lessons under 4 minutes are merged into the lesson before them (or after, for the first).
 * A video with a `part` is made whole within that part only.
 */
export function repairPlan(planned: PlannedLesson[], videos: Pick<VideoNotes, "id" | "title" | "durationSeconds" | "chapters" | "part">[]): PlannedLesson[] {
  const out: PlannedLesson[] = [];
  for (const video of videos) {
    const { from: partStart, to: partEnd } = span(video);
    const own = planned.filter((l) => l.videoId === video.id).sort((a, b) => a.startSeconds - b.startSeconds);
    const filled: PlannedLesson[] = [];
    let cursor = partStart;
    const fill = (from: number, to: number) => {
      if (to - from < GAP) return;
      const marks = video.chapters.filter((c) => c.startSeconds > from && c.startSeconds < to).map((c) => c.startSeconds);
      const cuts = [from, ...(marks.length ? marks : Array.from({ length: Math.floor((to - from) / CHUNK) }, (_, i) => from + (i + 1) * CHUNK).filter((t) => to - t >= MIN_LESSON)), to];
      for (let i = 0; i < cuts.length - 1; i++) {
        const chapter = [...video.chapters].reverse().find((c) => c.startSeconds <= cuts[i]);
        const title = chapter && chapter.startSeconds >= from - 60 ? chapter.title : `${video.title} · part ${filled.length + 1}`;
        // A creator's chapter can itself be far too long (seen: 91 minutes), so it's split like any other lesson.
        filled.push(...split({ title: title.slice(0, 80), videoId: video.id, startSeconds: cuts[i], endSeconds: cuts[i + 1], summary: "" }));
      }
    };
    const split = (l: PlannedLesson): PlannedLesson[] => {
      const length = l.endSeconds - l.startSeconds;
      if (length <= MAX_LESSON) return [l];
      const marks = video.chapters.map((c) => c.startSeconds).filter((t) => t - l.startSeconds >= MIN_LESSON && l.endSeconds - t >= MIN_LESSON);
      if (marks.length) {
        const cuts = [l.startSeconds, ...marks, l.endSeconds];
        return cuts.slice(0, -1).flatMap((from, i) => {
          const chapter = video.chapters.find((c) => c.startSeconds === from);
          const piece = { ...l, startSeconds: from, endSeconds: cuts[i + 1] };
          return split(i === 0 ? piece : { ...piece, title: (chapter?.title ?? l.title).slice(0, 80), summary: "" });
        });
      }
      const parts = Math.ceil(length / CHUNK);
      return Array.from({ length: parts }, (_, i) => ({
        ...l,
        title: `${l.title} (part ${i + 1} of ${parts})`.slice(0, 80),
        startSeconds: Math.round(l.startSeconds + (i * length) / parts),
        endSeconds: i === parts - 1 ? l.endSeconds : Math.round(l.startSeconds + ((i + 1) * length) / parts),
      }));
    };
    for (const l of own) {
      const start = Math.max(l.startSeconds, cursor);
      if (l.endSeconds - start < 30) continue;
      fill(cursor, start);
      filled.push(...split({ ...l, startSeconds: start }));
      cursor = l.endSeconds;
    }
    fill(cursor, partEnd);
    // A short tail after the last lesson joins it instead of being dropped.
    const last = filled.at(-1);
    if (last && partEnd - last.endSeconds < GAP) last.endSeconds = partEnd;

    for (const l of filled) {
      const prev = out.at(-1);
      if (prev && prev.videoId === l.videoId && l.endSeconds - l.startSeconds < MIN_LESSON) prev.endSeconds = l.endSeconds;
      else if (prev && prev.videoId === l.videoId && prev.endSeconds - prev.startSeconds < MIN_LESSON) Object.assign(prev, { endSeconds: l.endSeconds, title: l.title, summary: l.summary || prev.summary });
      else out.push({ ...l });
    }
  }
  if (!out.length) throw new Error("Lesson plan had no usable lessons");
  return out;
}

const NOTES_RULES = "250–600 words, with ## headings, key terms in **bold**, and any code in fenced blocks. Teach, don't summarise the video.";
const quizRules = (lesson: PlannedLesson) => `- 4 or 5 multiple-choice questions that check understanding, not memory of wording. Exactly one correct option; wrong options must be plausible. Options are the answer text only, no "A)" labels.
- answerIndex is the 0-based index of the correct option.
- explanation: 1–2 sentences on why the answer is right.
- replaySeconds: the moment in the video (seconds) where this is explained, between ${lesson.startSeconds} and ${lesson.endSeconds}. The learner is sent there after a wrong answer.`;

type Draft = { notes: string; questions: unknown; usage: Usage };
type DraftOptions = { think: boolean; strict: boolean; deadline: number };

/** Notes and quiz in one answer: how Lightning writes a lesson. */
async function draftTogether(model: Nemotron, lesson: PlannedLesson, source: string, { think, strict, deadline }: DraftOptions): Promise<Draft> {
  const { json, usage } = await nemotronJson(
    model,
    `You write one lesson of an online course from notes of a video lecture. Reply with JSON only:
{"notes":string,"questions":[{"prompt":string,"options":[string,string,string,string],"answerIndex":integer,"explanation":string,"replaySeconds":integer}]}
Rules:
- notes: markdown study notes. ${NOTES_RULES}
${quizRules(lesson)}`,
    source,
    LESSON,
    // maxTokens: a lesson needs ~1,400 output tokens (largest good one seen ~1,500), but a model sometimes rambles until
    // the limit. 4,000 keeps room for any real lesson while making a runaway cheap and quick to retry.
    // strict: false keeps the line breaks in the markdown notes (strict schema mode strips them).
    { think, maxTokens: 4000, strict, fallbacks: [], deadline },
  );
  const o = (json ?? {}) as Record<string, unknown>;
  return { notes: str(o.notes), questions: o.questions, usage };
}

/**
 * Notes and quiz in two calls at the same time: how Super writes a lesson. Asked for both at once it usually leaves
 * the quiz out (8 of 12 real lessons, 23 Dec 2026); asked separately it wrote 19 of 19 on the first try, avg 14s.
 * The notes are plain markdown, so their line breaks survive, and the quiz can use the strict schema.
 */
async function draftApart(model: Nemotron, lesson: PlannedLesson, source: string, { think, deadline }: DraftOptions): Promise<Draft> {
  const [notes, quiz] = await Promise.all([
    nemotronText(
      model,
      `You write the study notes for one lesson of an online course from notes of a video lecture. Reply with the notes only, in markdown: ${NOTES_RULES} No preamble and no quiz.`,
      source,
      { think, maxTokens: 2500, fallbacks: [], deadline },
    ),
    nemotronJson(
      model,
      `You write the quiz for one lesson of an online course from notes of a video lecture. Reply with JSON only:
{"questions":[{"prompt":string,"options":[string,string,string,string],"answerIndex":integer,"explanation":string,"replaySeconds":integer}]}
Rules:
${quizRules(lesson)}`,
      source,
      QUIZ,
      { think, maxTokens: 2500, fallbacks: [], deadline },
    ),
  ]);
  return {
    // Some answers arrive wrapped in one big ```markdown fence, which would show the whole lesson as code.
    notes: notes.text.replace(/^```(?:markdown|md)\n([\s\S]*)\n```$/, "$1").trim(),
    questions: ((quiz.json ?? {}) as Record<string, unknown>).questions,
    usage: { input: notes.usage.input + quiz.usage.input, output: notes.usage.output + quiz.usage.output },
  };
}

/**
 * `think`: let the model reason before writing. Off by default: with it on, Nemotron 3.5 Super took 80–104s per
 * lesson (Nov 2026), close to the 120s timeout, and slow lessons fell back to the weaker backup model. The lesson is
 * built from the creator's own transcript, so speed matters more here. Measured by src/lib/lesson-speed.check.ts.
 */
export async function writeLesson(
  courseTitle: string,
  lesson: PlannedLesson,
  videoNotes: string,
  { think = false, model: writer = "lightning" as Nemotron, fallbacks = AI.fallbacks[writer], strict = false }: { think?: boolean; model?: Nemotron; fallbacks?: Nemotron[]; strict?: boolean } = {},
): Promise<WrittenLesson> {
  // Only the notes inside this lesson (with a little context either side) go to the model.
  const lines = videoNotes.split("\n");
  const inside = lines.filter((line) => {
    const t = lineSeconds(line);
    return t !== null && t >= lesson.startSeconds - 30 && t <= lesson.endSeconds + 30;
  });
  const source = `Course: "${courseTitle}"\nLesson: "${lesson.title}" (${lesson.startSeconds}s–${lesson.endSeconds}s)\nGoal: ${lesson.summary}\n\nNotes:\n${inside.length >= 3 ? inside.join("\n") : videoNotes}`;

  // Each model writes the lesson its own way, so the chain of backups is walked here instead of in nemotronJson. A model
  // that fails, or whose lesson comes back incomplete, hands over to the next; with none left, the job step retries.
  const deadline = answerBy();
  let last: unknown;
  for (const model of [writer, ...fallbacks]) {
    try {
      const draft = await (model === "super" ? draftApart : draftTogether)(model, lesson, source, { think, strict, deadline });
      return { model, usage: draft.usage, ...checkLesson(draft, lesson) };
    } catch (error) {
      last = error;
      console.warn(`[nemotron] ${AI.modelNames[model]} couldn't write "${lesson.title}": ${(error as Error).message.slice(0, 200)}`);
    }
  }
  throw last;
}

/** Drops unusable questions and throws if what's left isn't a whole lesson. */
function checkLesson(draft: Draft, lesson: PlannedLesson): Pick<WrittenLesson, "notes" | "questions"> {
  const { notes } = draft;
  const questions = (Array.isArray(draft.questions) ? draft.questions : [])
    .map((q) => {
      const x = (q ?? {}) as Record<string, unknown>;
      const options = Array.isArray(x.options) ? x.options.map(str) : [];
      if (options.some((o) => !o)) return null; // dropping one would shift answerIndex onto the wrong option
      const answerIndex = int(x.answerIndex);
      const replay = int(x.replaySeconds);
      if (!str(x.prompt) || options.length < 3 || !(answerIndex >= 0 && answerIndex < options.length)) return null;
      // Models favour putting the right answer at B or C; shuffle so its position gives nothing away.
      const order = options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return {
        prompt: str(x.prompt),
        options: order.map((i) => options[i]),
        answerIndex: order.indexOf(answerIndex),
        explanation: str(x.explanation),
        replaySeconds: Number.isNaN(replay) ? lesson.startSeconds : clamp(replay, lesson.startSeconds, lesson.endSeconds),
      };
    })
    .filter((q) => q !== null);

  if (notes.length < 200 || questions.length < 3) throw new Error(`Lesson "${lesson.title}" came back incomplete`);
  return { notes, questions };
}

export type PlacementQuestion = { prompt: string; options: string[]; answerIndex: number; explanation: string; lessonIds: string[] };

type LessonForTest = { id: string; position: number; title: string; startSeconds: number; endSeconds: number; videoId: string };

const shuffled = (options: string[], answerIndex: number) => {
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { options: order.map((i) => options[i]), answerIndex: order.indexOf(answerIndex) };
};

/**
 * The placement test: 10 questions from the transcript, split by lesson, so a learner can prove what they
 * already know. Written once per course by Nemotron 3.5 Super right after planning (the lesson notes don't
 * exist yet, the transcript does). Lesson 1 (the intro) is never tested, so it's never skipped.
 */
export async function writePlacementTest(courseTitle: string, lessons: LessonForTest[], notesByVideo: Map<string, string>): Promise<PlacementQuestion[]> {
  const testable = lessons.filter((l) => l.position > 0);
  if (!testable.length) return [];
  // Keep the prompt bounded on very long courses: each lesson gets an equal share of ~300k characters.
  const share = Math.max(1500, Math.floor(300_000 / testable.length));
  const sections = testable
    .map((l) => {
      const lines = (notesByVideo.get(l.videoId) ?? "").split("\n").filter((line) => {
        const t = lineSeconds(line);
        return t !== null && t >= l.startSeconds && t < l.endSeconds;
      });
      return `=== L${l.position + 1} "${l.title}"\n${lines.join("\n").slice(0, share)}`;
    })
    .join("\n\n");

  const { json: raw } = await nemotronJson(
    "super",
    `You write a placement test for an online course built from a video lecture. Its job: find out which lessons a learner ALREADY understands, so they can skip them. Reply with JSON only:
{"questions":[{"prompt":string,"options":[string,string,string],"answerIndex":integer,"explanation":string,"lessons":[integer]}]}
Rules:
- Exactly 10 questions, spread across the course from early to late lessons.
- Each question tests understanding of an idea as the course teaches it, answerable by someone who knows the subject WITHOUT having watched this video. Never ask about the video itself (examples used, what the speaker said, timestamps).
- "lessons": the 1-3 lesson numbers (the L numbers below) the question proves the learner knows.
- Exactly 3 options: one correct, two wrong ones that are plausible to someone who doesn't know it. The learner also gets "Skip this question", so never add "I don't know" or "None of the above". Options are the answer text only, no "A)" labels.
- explanation: one sentence on why the answer is right.`,
    `Course: "${courseTitle}"\n\n${sections}`,
    PLACEMENT,
    { think: false, maxTokens: 12000 },
  );

  const byNumber = new Map(testable.map((l) => [l.position + 1, l.id]));
  const items = Array.isArray((raw as { questions?: unknown }).questions) ? (raw as { questions: unknown[] }).questions : [];
  const questions = items
    .map((q) => {
      const x = (q ?? {}) as Record<string, unknown>;
      const options = Array.isArray(x.options) ? x.options.map(str) : [];
      const answerIndex = int(x.answerIndex);
      const lessonIds = [...new Set((Array.isArray(x.lessons) ? x.lessons : []).map((n) => byNumber.get(int(n))).filter((id): id is string => Boolean(id)))].slice(0, 3);
      if (!str(x.prompt) || options.length !== PLACEMENT_OPTIONS || options.some((o) => !o) || !(answerIndex >= 0 && answerIndex < PLACEMENT_OPTIONS) || !lessonIds.length) return null;
      return { prompt: str(x.prompt), ...shuffled(options, answerIndex), explanation: str(x.explanation), lessonIds };
    })
    .filter((q) => q !== null)
    .slice(0, 10);

  if (questions.length < MIN_PLACEMENT_QUESTIONS) throw new Error(`Placement test came back with only ${questions.length} usable questions`);
  return questions;
}
