"use client";

import { ChevronDown, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Avatar } from "@/components/ui/avatar";

interface UserMenuProps {
  name: string;
  email: string;
  logoutAction: () => Promise<void>;
  /** Link to the account settings page, when the role has one. */
  settingsHref?: string;
}

export function UserMenu({ name, email, logoutAction, settingsHref }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button type="button" onClick={() => setOpen((current) => !current)} aria-haspopup="menu" aria-expanded={open} className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-stone-200/60">
        <Avatar name={name} size="md" />
        <span className="hidden max-w-36 truncate text-sm font-medium text-stone-800 md:inline">{name}</span>
        <ChevronDown className="size-4 text-stone-400" aria-hidden="true" />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 origin-top-right animate-fade-in rounded-lg border border-stone-200 bg-white p-1.5 shadow-lg">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-stone-900">{name}</p>
            <p className="truncate text-xs text-stone-500">{email}</p>
          </div>
          <div className="my-1 h-px bg-stone-200" />
          {settingsHref && (
            <Link href={settingsHref} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-stone-700 hover:bg-stone-100">
              <Settings className="size-4 text-stone-500" aria-hidden="true" />
              Account settings
            </Link>
          )}
          <form action={logoutAction}>
            <button type="submit" role="menuitem" className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-stone-700 hover:bg-stone-100">
              <LogOut className="size-4 text-stone-500" aria-hidden="true" />
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
