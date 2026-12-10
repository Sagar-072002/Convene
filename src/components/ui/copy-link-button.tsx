"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/cn";

interface CopyLinkButtonProps {
  url: string;
  label?: string;
  className?: string;
}

/** Copies a link to the clipboard and confirms it. Uses the page's own styling via className. */
export function CopyLinkButton({ url, label = "Copy link", className }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <button type="button" onClick={copy} className={cn("inline-flex items-center gap-2", className)}>
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
      {copied ? "Link copied" : label}
    </button>
  );
}
