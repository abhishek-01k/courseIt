import posthog from "posthog-js";

// Product analytics (PostHog, US cloud), in place of Vercel Web Analytics. The key is a public client token.
// Events go through /ingest on our own domain (rewrites in next.config.ts), so ad blockers don't drop them.
// Kept lean to stay inside PostHog's free 1M events a month: page views and page leaves only,
// no click autocapture, no session replay, no surveys. Production builds only, so local dev isn't counted.
if (process.env.NODE_ENV === "production") {
  try {
    posthog.init("phc_kiA8w8nPCszdYyfCtErHcoZu8K7uDjgjFm6f5PS3wDfn", {
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      defaults: "2025-11-30",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      person_profiles: "identified_only",
    });
  } catch {
    // Analytics must never break the app.
  }
}
