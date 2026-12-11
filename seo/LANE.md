# SEO lane

**Product:** CourseIt turns any YouTube video or playlist into a course you finish (lessons, notes, quizzes, placement
test, daily plan).
**Buyer:** self-learners who already learn from YouTube and keep not finishing: students (88% of visitors are in India,
71% on mobile, Vercel Analytics, 30 days to 10 Nov 2026), people switching careers, developers learning a new stack.
**Owner:** Siddesh (decisions that cost money or change positioning).

## Target

**Focus from 17 Nov 2026 (owner): grow non-brand search traffic, with the US as the priority market.**

Baseline from Search Console (screenshots, 17 Nov 2026). The property only has data from 13–15 Nov, so it's 3 days,
not 3 months:

| Metric | Baseline (13–15 Nov) | Target by 2027-02-14 | Source |
|---|---|---|---|
| Clicks | 362 | _owner_ | Search Console |
| Impressions | 640 | _owner_ | Search Console |
| CTR / avg position | 56.6% / 2.9 | n/a (brand-driven) | Search Console |
| Non-brand clicks | ~0: every top-10 query is "courseit" or a misspelling | _owner_ | `gsc.mjs clusters` |
| US impressions | 22 (3.4%); India 531 (83%) | _owner_ | `gsc.mjs perf --dim country` |
| US non-brand impressions | ~0 | _owner_ | `gsc.mjs clusters --country usa` |
| Course pages indexed | unknown (5 in sitemap) | _owner_ | `gsc.mjs inspect-sitemap` |
| Named by AI assistants (of 8) | _first run_ | _owner_ | [`ai-prompts.md`](ai-prompts.md) |
| Referring domains | _first pull_ | _owner_ | Search Console Links, Bing |

Suggested targets once 28 days of data exist (owner to confirm): US non-brand impressions/28d and the number of course
pages indexed are the two numbers that show this is working; clicks follow.

## Diagnosis (17 Nov 2026)

1. **Is Google indexing what we publish?** Unknown for course pages. Before 14 Nov there was no sitemap, and public
   course pages are only linked from the landing page, so Google can barely find them.
2. **Where do impressions come from?** All brand. Search sends people who already heard of CourseIt (Instagram reel,
   word of mouth); it finds us no new people yet.
3. **Close buyer queries?** None yet. **Page-1 with no clicks?** None. **Brand findable?** Yes, CTR 56.6%, but people
   misspell it (coursit, course it xyz, courseit.xy): entity work (Organization schema, same name everywhere) helps.
4. **Why the 420 course pages get nothing:** signed out, a course page showed only the title, channel and Day 1's lesson
   titles (the other days sit behind client-side tabs), every lesson link hit a sign-in wall, and there was no canonical,
   no structured data, and no noindex on failed courses. Fixed in the course-page PR (17 Nov).
5. **Why the audience is India:** the courses people built and the launch channel (Instagram) are Indian. US searchers
   need pages about what *they* study (CS50, freeCodeCamp, MIT OCW, Karpathy, 3Blue1Brown…) in English.

## Plan: US non-brand growth, 3–5 PRs a week

Ordered by expected impact per effort. Each line is one PR. Tick and date when merged.

- [x] **Course pages, all 420:** server-rendered summary + full outline + creator credit, Course structured data,
      canonical, "free course with notes & quizzes" titles, noindex on failed/unbuilt courses, lesson URLs out of
      robots, English courses first in the sitemap. _(PR, 17 Nov)_
- [ ] **Scale the course sitemap** 5 → 25 → 100 → all English, once URL Inspection shows each batch indexed. Then Hindi.
- [x] **Public course library** `/library`: every public course grouped by topic, English first, linked from the
      footer, in the sitemap and llms.txt. Gives Google a crawl path to every course. _(PR, 18 Nov)_
- [x] **Topic hub pages** `/library/<topic>`: built 30 Nov. A topic gets an indexable page only with 10+ public
      courses (HUB_MIN_COURSES); hand-written intro per topic, live course list, ItemList JSON-LD, in the sitemap.
- [ ] **Answer-first guides (US English)**, batch of 5 (2/5 done: "How to finish a YouTube course", 23 Nov; "How to turn a YouTube playlist into a course", 25 Nov): "How to finish a YouTube course", "CS50 study plan",
      "How to study Karpathy's Zero to Hero", "Turn a YouTube playlist into a course", "Free alternatives to
      Coursera for self-learners". Needs the `/guides` page type.
- [x] **Course → topic → library breadcrumbs** on every public course page, with BreadcrumbList JSON-LD, so crawl
      paths run both ways between ~420 course pages and the hubs. _(PR, 2 Dec)_
- [ ] **US seed courses** _(needs owner yes: costs AI and caption credits)_: build ~20 public courses from the playlists
      US learners search most, so the pages above have US-relevant content to rank.
- [ ] **Bing + IndexNow live** (owner keys), then ping on every PR.
- [ ] **Lesson pages** (later): a public, indexable lesson preview (summary + key points, notes stay behind sign-in)
      would multiply long-tail pages. Product decision first.

## How each run works

1. `git pull`. Re-read [`README.md`](README.md) (map), this file and [`NOTES.md`](NOTES.md).
2. Pull: `pnpm seo:gsc compare`, `perf`, `clusters`, `zero-click`; `inspect` every URL shipped in the last 14 days.
3. Pick 1–3 changes most likely to move the target, in the order in [`AGENT_PROMPT.md`](AGENT_PROMPT.md).
4. Ship on a branch, open a PR to `main`; after it deploys, `pnpm seo:indexnow <changed paths>`.
5. Log below: date, what shipped, why, numbers.
6. Report in under 200 words: on track / behind, what shipped, what's next. Start with `NEEDS OWNER:` if anything is
   blocked on a decision.

Cadence: 3–5 PRs a week from the plan above, each small enough to review in a few minutes.
Mondays: title/description pass on pages at positions 1–30, plus one log line with the week's numbers.
Weekly: AI prompt set, referring domains. Monthly: raise or hold the course batch; merge or improve pages with no
impressions after 6 weeks.

## Log

### 2026-11-14: setup

- Created this lane in `seo/` from the Organic Growth Playbook (Nov 2026).
- Shipped `/sitemap.xml` (6 static pages + first batch of 5 most-joined public courses), `/robots.txt` (app, admin, API
  disallowed), `/llms.txt`, and `/indexnow-key.txt`. Before this the site had no sitemap or robots.txt.
- Added `seo/scripts/gsc.mjs` (performance, compare, clusters, zero-click, URL inspection, sitemaps) and
  `seo/scripts/indexnow.mjs`. Neither has run against real data yet: no keys in this environment.
- Why: lever 1 (get indexed) and setup come before any content. No Search Console data yet, so no content changes.
- Blocked on owner: Search Console + IndexNow keys, Bing setup, targets. See NOTES.

### 2026-11-17: baseline, diagnosis, course pages

- Baseline from owner's Search Console screenshots (13–15 Nov): 362 clicks, 640 impressions, CTR 56.6%, position 2.9.
  All top-10 queries are the brand or misspellings. India 531 impressions, US 22, 30 countries.
- Owner focus: US audience; 3–5 PRs a week; SEO on all ~420 course pages.
- Shipped (one PR): every public course page now server-renders an "About this course" summary, the full lesson outline
  (titles, summaries, durations) and a credit linking the creator's YouTube channel, plus Course JSON-LD (syllabus,
  schedule, free offer), a canonical URL and a sharper title. Failed or unbuilt courses are noindex. robots.txt now
  blocks lesson URLs (sign-in walls) but keeps link-preview images fetchable. Sitemap batch now prefers English courses.
  `gsc.mjs` gained `--country usa`.
- Why: the template is the one change that improves all ~420 pages at once. The sitemap still grows in batches,
  because quality per page must be proven (indexed) before volume.
- Next: confirm the first 5 sitemap courses are indexed, then raise the batch; course directory page.

### 2026-11-18: course library

- The first scheduled run (Wed 10:44 IST) built this PR, but GitHub refused the push (403): the scheduled task had no
  repository attached. The schedule now fires into the session that has push access, and this PR was rebuilt there.
- Shipped `/library`: every ready, public course with lessons, grouped by its first topic tag. English courses come
  first, then the most-joined. Each course is a plain link with its channel, lesson count, length and language when it
  isn't English. It's linked from the footer (Product → Course library), added to the sitemap (daily) and to llms.txt.
- Why: Community is behind sign-in, so course pages had no public crawl path except the landing page's popular
  courses. One light, text-only page that links to all of them is the cheapest way to get them discovered. The
  sitemap batch rule still applies: being linked isn't the same as being submitted.
- Next: Organization + WebSite JSON-LD (brand entity and misspellings), then topic hubs once a topic has 10+ courses.

### 2026-11-20: brand entity (scheduled run)

- No Search Console keys yet, so no fresh data and no way to confirm the first 5 sitemap courses are indexed: the
  sitemap batch stays at 5. Topic hubs need per-topic course counts, which this environment can't read (no database).
- Shipped Organization + WebSite JSON-LD on the home page: name "CourseIt", alternateName "Course It" and
  "courseit.xyz", logo (512×512), founder, parent organization (Triggerfy), sameAs limited to CourseIt's own profiles
  (LinkedIn company page, GitHub repo). The maker's personal X and Instagram are left out on purpose.
- Why: brand queries are all our search traffic today and people misspell the name. Site-name and organization data
  help Google show "CourseIt" consistently and connect our profiles. It doesn't change rankings for non-brand queries.
- Next: answer-first guides need the `/guides` page type (next run can build the type with its first guide), then
  topic hubs once the agent can read topic counts.

### 2026-11-23: guides page type + first guide (scheduled run)

- Still no Search Console keys, so no new data; sitemap course batch stays at 5.
- Shipped the `/guides` page type: one JSON file per guide in `seo/content/guides/`, rendered at `/guides/<slug>` with
  an answer-first box, a visible updated date, Article JSON-LD, canonical, and a `/guides` index. Linked from the
  footer, in the sitemap (with each guide's real updated date) and llms.txt.
- First guide: "How to finish a YouTube course: a 6-step plan" (US English). Answer in 32 words, no statistics,
  links to /library and the home page. Targets the "learner problem" cluster.
- Next: guides 2–5 ("CS50 study plan", "How to study Karpathy's Zero to Hero", "Turn a YouTube playlist into a
  course", "Free alternatives to Coursera for self-learners"), one per run, each checked against primary sources.

### 2026-11-25: guide 2 of 5, playlist to course (scheduled run)

- Planned guide was "CS50 study plan", but cs50.harvard.edu is blocked by this environment's network, so its facts
  (week list, certificate rules) couldn't be checked against Harvard's pages. Writing it from memory would break the
  no-invented-facts rule, so it waits until that host is allowed or someone checks the facts by hand.
- Shipped instead: "How to turn a YouTube playlist into a course" (tool cluster). Answer in 38 words; the manual method
  first, then CourseIt; product facts only from the repo README and COURSE_LIMITS (200 videos, 20 hours, captions
  needed); no prices (links /pricing). Links: /, /library, /pricing, and guide 1.

### 2026-11-30: topic hubs (scheduled runs of 27 and 30 Nov)

- Friday's run was delivered late, together with Monday's; one PR for both, not two.
- Still blocked: no Search Console keys (sitemap stays at 5 courses), and cs50.harvard.edu, youtube.com and
  coursera.org are unreachable from the agent, so guides 3 and 5 stay on hold. #18 (guide 2) awaits review.
- Shipped topic hubs at `/library/<topic>`, e.g. /library/web. Only topics with 10 or more public courses get a page
  (others 404), so no thin pages ship. Each has a hand-written intro (15 distinct), the live course list, ItemList
  JSON-LD, canonical, and a sitemap entry. /library topic headings link to their hub when it exists.
- Why: "free <topic> courses" style searches need a page per topic; the library alone is one long page.
- Next: whichever of guide 3/5 becomes checkable; otherwise lesson-page previews need a product decision first.

### 2026-12-02: course breadcrumbs (scheduled run)

- Every remaining Plan item is blocked on the owner: Search Console keys (sitemap scaling), network access to
  cs50.harvard.edu / coursera.org / youtube.com (guides 3 and 5), a yes on US seed courses, Bing/IndexNow keys, and
  a product call on lesson pages. Picked the best unblocked lever instead: internal links (playbook lever 1).
- Shipped breadcrumbs on public course pages: Course library › Topic › This course. The topic links to its hub when
  it has one (10+ courses), otherwise to its section of /library. BreadcrumbList JSON-LD lists only real pages
  (no #fragments). The topic is the course's first tag in COURSE_TAGS order, the same rule /library groups by.
- Why: hubs and the library link down to courses, but courses didn't link back up, so link value and crawl paths
  only ran one way.

### 2026-12-04: directory profile kit (scheduled run)

- Still blocked on the owner: Search Console keys, network access for guide fact-checks, US seed courses, Bing and
  IndexNow keys, lesson pages. Per the playbook's slow-day rule, drafted outreach instead of churning pages.
- Shipped `seo/outreach/directory-profiles.md`: the exact name, links, taglines (50 and 96 characters), a
  260-character short description, a long description, a maker comment, and a 7-site checklist of free listings.
  Every fact comes from the README or the live site; no prices (link /pricing). Siddesh submits; the agent doesn't.
- Why: lever 2 (authority). Referring domains are still at zero as far as we know, and consistent profiles also help
  the brand entity work from 20 Nov.

### 2026-12-07: llms.txt lists every guide and topic page (scheduled run)

- Same five owner blockers as 2 and 4 Dec. No new data.
- Found llms.txt out of date: it listed only guide 1 and no topic pages. It now builds its Guides section from the
  same registry as /guides and the sitemap, and a "Courses by topic" section from the live hub list (left out, not
  guessed, if the database can't be read). New guides and hubs appear there automatically.
- Why: llms.txt is what AI assistants read about us in one fetch; a stale one under-sells what's on the site.
