import { Bell, BookOpen, Crown, Home, LifeBuoy, Map as MapIcon, NotebookPen, Plus, Settings, Users } from "lucide-react";
import type { AppNavLink } from "@/types/app-sidebar";
import type { LessonFormat } from "@/types/format-toggle";
import type { HowStep } from "@/types/how-it-works";
import type { LandscapePalette, LandscapeScene } from "@/types/landscape";
import type { AuthProvider } from "@/types/login";
import type { NavLink } from "@/types/navbar";
import type { PaceOption } from "@/types/pace-picker";
import type { Testimonial } from "@/types/testimonials";

// PLACEHOLDERS: fill these in before launch. They appear on the Privacy and Terms pages.
export const LEGAL = {
  operator: "Triggerfy Services",
  // CourseIt is a Triggerfy product. Public LinkedIn company page (not the /admin/ URL, which visitors can't open).
  parent: { name: "Triggerfy", url: "https://www.linkedin.com/company/144026090/" },
  contactEmail: "hello@triggerfy.xyz",
  jurisdiction: "India",
  lastUpdated: "November 19, 2026",
};

// NVIDIA's rules (design.nvidia.com/partners/inception): write "the NVIDIA Inception program" in sentences ("Program" only in
// titles), never just "Inception". The legal line is required wherever the NVIDIA name or logo appears; list every NVIDIA
// trademark the site mentions, alphabetically.
export const NVIDIA_INCEPTION = {
  url: "https://www.nvidia.com/en-us/startups/",
  legal:
    "© 2026 NVIDIA, the NVIDIA logo, and Nemotron are trademarks and/or registered trademarks of NVIDIA Corporation in the U.S. and other countries.",
};

export const LEGAL_LINKS: NavLink[] = [
  { id: 1, title: "Privacy", href: "/privacy" },
  { id: 2, title: "Terms", href: "/terms" },
  { id: 3, title: "Refunds", href: "/refunds" },
];

// Brand marks from Simple Icons (CC0), drawn in the current text colour.
export const AUTH_PROVIDERS: AuthProvider[] = [
  {
    id: "google",
    label: "Continue with Google",
    iconPath:
      "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  },
  {
    id: "github",
    label: "Continue with GitHub",
    iconPath:
      "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  {
    id: "twitter",
    label: "Continue with X",
    iconPath: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
];

// Footer columns. Contact is a mailto, so it needs no page.
export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Product",
    links: [
      { id: 1, title: "Features", href: "/#features" },
      { id: 2, title: "Courses", href: "/#courses" },
      { id: 3, title: "How it works", href: "/#how-it-works" },
      { id: 4, title: "Community", href: "/community" },
      { id: 5, title: "Course library", href: "/library" },
      { id: 7, title: "Guides", href: "/guides" },
      { id: 6, title: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { id: 1, title: "About", href: "/about" },
      { id: 2, title: "Contact us", href: `mailto:${LEGAL.contactEmail}` },
    ],
  },
  { title: "Legal", links: LEGAL_LINKS },
];

// CourseIt's and the maker's profiles (footer icons and About). Add YouTube back with a real channel URL.
export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/courseit-xyz/" }, // CourseIt's company page (public URL, not ?viewAsMember)
  { label: "X", href: "https://x.com/abhish_3k" },
  { label: "Instagram", href: "https://www.instagram.com/why_singh_why/" },
  { label: "Discord", href: "https://discord.gg/kYmdyTfPd" },
] as const;

export const NAV_LINKS: NavLink[] = [
  { id: 1, title: "Features", href: "/#features" },
  { id: 2, title: "Courses", href: "/#courses" },
  { id: 3, title: "How it works", href: "/#how-it-works" },
  { id: 4, title: "Pricing", href: "/pricing" },
];

// Signed-in sidebar. Each href also needs a matcher entry in src/proxy.ts.
export const APP_NAV_LINKS: AppNavLink[] = [
  { id: 1, title: "Today", href: "/dashboard", icon: Home },
  { id: 2, title: "My courses", href: "/courses", icon: BookOpen },
  { id: 3, title: "Roadmaps", href: "/roadmaps", icon: MapIcon },
  { id: 4, title: "Notes", href: "/notes", icon: NotebookPen },
  { id: 5, title: "Inbox", href: "/inbox", icon: Bell }, // its count is unread messages, shown highlighted
];

export const APP_EXPLORE_LINKS: AppNavLink[] = [{ id: 1, title: "Community", href: "/community", icon: Users }];

// Phones and tablets (below lg): the bottom tab bar. "New" is drawn as the raised centre button.
export const APP_TAB_LINKS: AppNavLink[] = [
  { id: 1, title: "Today", href: "/dashboard", icon: Home },
  { id: 2, title: "Courses", href: "/courses", icon: BookOpen },
  { id: 3, title: "New", href: "/new", icon: Plus },
  { id: 4, title: "Community", href: "/community", icon: Users },
  { id: 5, title: "Notes", href: "/notes", icon: NotebookPen },
];

// Phones and tablets: everything else, in the sheet the avatar opens. Inbox is also the top bar's bell.
export const APP_SHEET_LINKS: AppNavLink[] = [
  { id: 1, title: "Roadmaps", href: "/roadmaps", icon: MapIcon },
  { id: 2, title: "Inbox", href: "/inbox", icon: Bell },
  { id: 3, title: "Settings", href: "/settings", icon: Settings },
  { id: 4, title: "Plans", href: "/plans", icon: Crown },
  { id: 5, title: "Support", href: "/support", icon: LifeBuoy },
];

export const LANDSCAPE_PALETTES: Record<LandscapeScene, LandscapePalette> = {
  sunrise: {
    sky: ["#fcfcfa", "#f8e9de", "#f4dccb"],
    far: "#cdb9cc",
    snow: "#fbefe6",
    mid: ["#8c97cb", "#7482bf"],
    lake: ["#9fb0e0", "#c7cdeb"],
    sheen: "#f8dcc4",
    shore: "#2e4636",
    pine: "#1e3326",
    hills: ["#56722a", "#6a8733", "#87a23f"],
    flower: "#ffffff",
    cloud: "#f7d2b6",
    cloudShade: "#dcc3d8",
    bird: "#4c4c3d",
    star: "transparent",
    moon: "transparent",
  },
  dusk: {
    sky: ["#2e4699", "#6f82cc", "#f0c2a0"],
    far: "#3e52a0",
    snow: "#c9d2f0",
    mid: ["#2a3d86", "#22336f"],
    lake: ["#2b418c", "#4b60ae"],
    sheen: "#f2c7a8",
    shore: "#0f2230",
    pine: "#0b1a24",
    hills: ["#1c3527", "#21402d", "#2a4d33"],
    flower: "#e9dceb",
    cloud: "#edb99b",
    cloudShade: "#a5aedb",
    bird: "#16315c",
    star: "transparent",
    moon: "transparent",
  },
  night: {
    sky: ["#0e1311", "#122340", "#16315c"],
    far: "#26355f",
    snow: "#7383b5",
    mid: ["#1c2a50", "#162244"],
    lake: ["#13274b", "#1b3360"],
    sheen: "#d8cfa6",
    shore: "#07110d",
    pine: "#06100b",
    hills: ["#132016", "#17271a", "#1c2f1f"],
    flower: "#9aa3c6",
    cloud: "#2c3a60",
    cloudShade: "#212c4c",
    bird: "transparent",
    star: "#e9e4cf",
    moon: "#f1ead0",
  },
};

export const LESSON_FORMATS: LessonFormat[] = ["Video", "Article"];

// A 4-hour course at each daily time (same packing as the app: whole lessons per day).
export const PACE_OPTIONS: PaceOption[] = [
  { minutes: 30, days: 8 },
  { minutes: 60, days: 4 },
  { minutes: 90, days: 3 },
  { minutes: 120, days: 2 },
];

export const HOW_STEPS: HowStep[] = [
  {
    id: 1,
    title: "Paste a video or playlist",
    description: "Any YouTube video, or a playlist up to 30 hours. NVIDIA Nemotron plans the lessons and writes study notes and quizzes for each one.",
    numeralClass: "text-moss",
  },
  {
    id: 2,
    title: "Learn at your pace",
    description: "A 2-minute placement test skips what you know. Set 30 to 120 minutes a day and every course splits into days.",
    numeralClass: "text-[#82913a] dark:text-[#97a646]",
  },
  {
    id: 3,
    title: "Prove it, keep it",
    description: "Miss a quiz question and the video jumps to the moment that explains it. Pin notes to any moment, and chain courses into a roadmap.",
    numeralClass: "text-lime dark:text-[#6f7e2c]",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    quote: "I had started that 6-hour React video four times. CourseIt cut it to two and a half hours and I finished in nine days.",
    name: "Khushi Agrawal",
    role: "Product Designer, India",
    initials: "KA",
    finished: "Finished: Python for AI · 3 days",
  },
  {
    id: 2,
    quote: "Getting a question wrong and landing on the exact 40 seconds that explain it is what made it stick.",
    name: "Sankhya Siddesh",
    role: "Developer Success",
    initials: "SS",
    finished: "Finished: Let's Reproduce GPT-2 · 4 days",
  },
  {
    id: 3,
    quote: "No recommendations, no rabbit holes. Thirty minutes a day and a date to finish by.",
    name: "Nisarg Thakkar",
    role: "Backend Developer",
    initials: "NT",
    finished: "Finished: System design basics · 3 days",
  },
];

// Protect the AI bill while keeping CourseIt free. Courses someone already built never count.
export const COURSE_LIMITS = {
  maxPlaylistVideos: 200,
  maxTotalSeconds: 30 * 3600, // hard ceiling on every plan, equal to Max's cap (plans set their own caps in src/lib/plans.ts). Playlists are planned video by video and videos over 5 hours in ~3-hour parts (build-course.ts), so long ones stay reliable
};

// AI models. Courses are built from the video's own captions (Supadata); videos without captions aren't built. Every decision and
// every word a learner reads comes from NVIDIA Nemotron on Nebius Token Factory.
export const AI = {
  // Nebius removed nemotron-3-super-120b-a12b and NVIDIA-Nemotron-3-Nano-30B-A3B on 9 Nov 2026; 3.5 Super is the
  // same price and accepts the same requests.
  nemotron: {
    ultra: "nvidia/Nemotron-3-Ultra-550b-a55b", // serious reasoning: planning a course out of hours of video
    super: "nvidia/Nemotron-3.5-Super-VL", // lesson notes and quizzes, many in parallel
    lightning: "nvidia/Nemotron-3_5-Lightning", // backup when another model is overloaded
  },
  // If a model stays overloaded, the same request moves down its list.
  fallbacks: {
    ultra: ["super", "lightning"],
    super: ["lightning"],
    lightning: ["super"],
  } as Record<string, ("ultra" | "super" | "lightning")[]>,
  modelNames: { ultra: "Nemotron 3 Ultra", super: "Nemotron 3.5 Super", lightning: "Nemotron 3.5 Lightning" },
};
