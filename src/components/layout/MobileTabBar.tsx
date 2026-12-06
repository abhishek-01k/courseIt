"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { APP_TAB_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const LESSON = /^\/courses\/[^/]+\/[^/]+$/;
const TYPING = "input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]), textarea, select, [contenteditable=true]";

/**
 * Below lg the sidebar is gone: these five tabs stay in reach of the thumb on every page.
 * It steps aside while the keyboard is up (Android lifts fixed bars above it), and on a lesson
 * it hides while you scroll down so the video and notes get the screen, coming back on scroll up.
 * `data-tabbar` lets the shell pad the page and lift toasts above it.
 */
export default function MobileTabBar() {
  const pathname = usePathname();
  const lesson = LESSON.test(pathname);
  const [typing, setTyping] = useState(false);
  const [scrolledAwayOn, setScrolledAwayOn] = useState<string | null>(null); // the lesson path it hid on

  useEffect(() => {
    const on = (e: FocusEvent) => setTyping(e.target instanceof Element && e.target.matches(TYPING));
    const off = () => setTyping(false);
    document.addEventListener("focusin", on);
    document.addEventListener("focusout", off);
    return () => {
      document.removeEventListener("focusin", on);
      document.removeEventListener("focusout", off);
    };
  }, []);

  useEffect(() => {
    if (!lesson) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return; // ignore jitter
      // Focusing a field scrolls it into view (and the keyboard pushes the page): not the learner scrolling on.
      if (document.activeElement?.matches(TYPING)) {
        last = y;
        return;
      }
      setScrolledAwayOn(y > last && y > 80 ? pathname : null);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lesson, pathname]);

  const hidden = typing || scrolledAwayOn === pathname; // a new page always starts with the bar showing

  return (
    <nav
      aria-label="Main"
      data-tabbar=""
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-[14px] transition-transform duration-200 motion-reduce:transition-none lg:hidden",
        hidden && "translate-y-full",
      )}
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5 items-end px-1.5 pb-1">
        {APP_TAB_LINKS.map(({ title, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          if (href === "/new") {
            return (
              <li key={href} className="flex justify-center">
                <Link
                  href={href}
                  aria-label="New course"
                  aria-current={active ? "page" : undefined}
                  tabIndex={hidden ? -1 : undefined}
                  className="flex flex-col items-center gap-1 text-[0.72rem] font-semibold text-moss focus-visible:outline-none [&:focus-visible>span]:ring-2 [&:focus-visible>span]:ring-dusk"
                >
                  <span className="-mt-5 flex size-[52px] items-center justify-center rounded-[18px] bg-moss text-on-moss shadow-[0_0_0_4px_var(--paper),0_12px_24px_-10px_rgba(75,94,30,0.7)]">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={2.4} />
                  </span>
                  {title}
                </Link>
              </li>
            );
          }
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                tabIndex={hidden ? -1 : undefined}
                className={cn(
                  "flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-[0.72rem] focus-visible:ring-2 focus-visible:ring-dusk focus-visible:outline-none",
                  active ? "font-semibold text-ink" : "text-ink-soft",
                )}
              >
                <span className={cn("flex rounded-full px-4 py-1 transition-colors", active && "bg-lime-soft text-pill-ink")}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                {title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
