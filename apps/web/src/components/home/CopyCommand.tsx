"use client";

import { useState } from "react";

/** A command you copy by clicking it. */
export default function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(command);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="flex w-full items-center justify-between gap-4 rounded-xl bg-card px-5 py-4 text-left shadow-[0_1px_2px_rgb(0_0_0/0.06),0_12px_32px_rgb(0_0_0/0.07)]"
    >
      <code className="min-w-0 truncate font-mono text-sm">{command}</code>
      <span className="shrink-0 text-sm text-muted-foreground">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
