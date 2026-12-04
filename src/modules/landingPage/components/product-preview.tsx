"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import TiltFrame from "./tilt-frame";

// The demo is served by YouTube, not from /public: as a 4.8 MB file it was most of the site's Vercel bandwidth.
const VIDEO_ID = "pmA2Xau--BM";
const ORIGIN = "https://www.youtube-nocookie.com";

// Muted product loop: plays while it's on screen, pauses when scrolled away. Reduced motion → no autoplay, controls instead.
// The player loads only once the frame first comes near view; until it's ready the poster shows in its place.
export default function ProductPreview() {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const seen = useInView(box, { once: true, margin: "200px" });
  const inView = useInView(box, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready || reduce) return;
    // IFrame API command over postMessage (needs enablejsapi=1), so no extra YouTube script on the page.
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: inView ? "playVideo" : "pauseVideo", args: [] }), ORIGIN);
  }, [ready, inView, reduce]);

  const params = new URLSearchParams({
    autoplay: reduce ? "0" : "1",
    mute: "1",
    loop: "1",
    playlist: VIDEO_ID, // loop only works on a playlist, even of one video
    controls: reduce ? "1" : "0",
    playsinline: "1",
    rel: "0",
    enablejsapi: "1",
  });

  return (
    <section aria-label="Product tour" className="relative z-20 -mt-[230px] px-6">
      <TiltFrame className="mx-auto aspect-[1600/1038] w-[min(100%,calc((100vh-140px)*1600/1038))] max-w-[1200px] overflow-hidden rounded-panel bg-tour shadow-[0_0_0_6px_var(--surface),0_40px_80px_-30px_rgba(22,49,92,0.5)]">
        <div ref={box} className="relative size-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- static poster, shown only until the player is ready */}
          <img src="/video/product-demo-poster.jpg" alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`} />
          {seen && (
            <iframe
              ref={frame}
              src={`${ORIGIN}/embed/${VIDEO_ID}?${params}`}
              title="CourseIt demo: paste a YouTube link, get a course with a placement test, lessons and quizzes"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setReady(true)}
              // Without controls it's a background loop: clicks pass through instead of pausing it or opening YouTube.
              className={`absolute inset-0 size-full border-0 ${reduce ? "" : "pointer-events-none"}`}
            />
          )}
        </div>
      </TiltFrame>
    </section>
  );
}
