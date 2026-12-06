"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronRight, LogOut, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useState } from "react";
import Thumbnail from "@/components/thumbnail";
import { APP_SHEET_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/modules/dashboard/actions";
import type { UserMenuProps } from "@/types/user-menu";

type Props = UserMenuProps & {
  unread: number;
  allowance?: React.ReactNode; // BuildAllowance, rendered on the server
};

const row = "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-[0.98rem] text-ink transition-colors hover:bg-lime-soft/60 focus-visible:ring-2 focus-visible:ring-dusk focus-visible:outline-none";

function Avatar({ name, image, size }: { name: string; image?: string | null; size: number }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <Thumbnail
      src={image}
      width={size}
      height={size}
      className="shrink-0 rounded-full"
      style={{ width: size, height: size }}
      fallback={
        <span aria-hidden="true" style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-full bg-lime-soft font-display text-[0.85rem] text-pill-ink">
          {initials}
        </span>
      }
    />
  );
}

/**
 * Phones and tablets: the avatar in the top bar opens this sheet from the bottom. It holds what the
 * five tabs leave out (Roadmaps, Inbox, Settings, Plans, Support), the build allowance and the account.
 */
export default function MobileAccountSheet({ name, image, plan, admin, unread, allowance }: Props) {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={`Account and more: ${name}`}
        className="flex size-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-dusk focus-visible:outline-none"
      >
        <Avatar name={name} image={image} size={34} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#0f1611]/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-xl flex-col gap-3 overflow-y-auto rounded-t-[28px] bg-surface px-3 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] text-ink shadow-[0_0_0_1px_var(--line),0_-24px_48px_-20px_rgba(22,49,92,0.35)] outline-none transition-transform duration-200 data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none">
          <span aria-hidden="true" className="mx-auto h-1 w-10 shrink-0 rounded-full bg-ink/15" />

          <div className="flex items-center gap-3 px-2">
            <Avatar name={name} image={image} size={44} />
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-[1rem] font-medium">{name}</Dialog.Title>
              <Dialog.Description className="text-[0.85rem] text-ink-soft">{plan}</Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-lime-soft/60 focus-visible:ring-2 focus-visible:ring-dusk focus-visible:outline-none">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>

          {allowance && (
            <div onClick={close} className="[&>a]:mx-0">
              {allowance}
            </div>
          )}

          <nav aria-label="More" className="flex flex-col">
            {APP_SHEET_LINKS.map(({ title, href, icon: Icon }) => (
              <Link key={href} href={href} onClick={close} className={row}>
                <Icon aria-hidden="true" className="size-5 text-ink-soft" />
                <span className="flex-1">{title}</span>
                {href === "/inbox" && unread > 0 ? (
                  <span className="rounded-full bg-moss px-2 py-0.5 font-mono text-[0.72rem] text-on-moss tabular-nums">
                    {unread}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : (
                  <ChevronRight aria-hidden="true" className="size-4 text-ink-soft" />
                )}
              </Link>
            ))}
            {admin && (
              <Link href="/admin" onClick={close} className={row}>
                <ShieldCheck aria-hidden="true" className="size-5 text-ink-soft" />
                <span className="flex-1">Admin</span>
                <ChevronRight aria-hidden="true" className="size-4 text-ink-soft" />
              </Link>
            )}
          </nav>

          <div className="flex flex-col border-t pt-2">
            <button type="button" role="switch" aria-checked={dark} onClick={() => setTheme(dark ? "light" : "dark")} className={row}>
              <span aria-hidden="true" className={cn("relative h-5 w-[34px] shrink-0 rounded-full transition-colors", dark ? "bg-moss" : "bg-ink/15")}>
                <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-[left]", dark ? "left-4" : "left-0.5")} />
              </span>
              <span className="flex-1 text-left">Dark mode</span>
            </button>
            <button type="button" onClick={() => signOutAction()} className={row}>
              <LogOut aria-hidden="true" className="size-5 text-ink-soft" />
              <span className="flex-1 text-left">Log out</span>
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
