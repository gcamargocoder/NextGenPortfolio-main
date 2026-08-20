"use client";

import { useEffect, useState } from "react";

interface Token {
  text: string;
  className?: string;
}

const CODE_LINES: Token[][] = [
  [
    { text: "const ", className: "text-primary" },
    { text: "dev", className: "text-sky-300" },
    { text: " = {", className: "text-muted-foreground" },
  ],
  [
    { text: "  role", className: "text-cyan-300" },
    { text: ": ", className: "text-muted-foreground" },
    { text: "'Full Stack'", className: "text-amber-300" },
    { text: ",", className: "text-muted-foreground" },
  ],
  [
    { text: "  stack", className: "text-cyan-300" },
    { text: ": ", className: "text-muted-foreground" },
    { text: "'Next.js + TS'", className: "text-amber-300" },
    { text: ",", className: "text-muted-foreground" },
  ],
  [
    { text: "  focus", className: "text-cyan-300" },
    { text: ": ", className: "text-muted-foreground" },
    { text: "'SaaS & IA'", className: "text-amber-300" },
    { text: ",", className: "text-muted-foreground" },
  ],
  [{ text: "}", className: "text-muted-foreground" }],
];

const LINE_LENGTHS = CODE_LINES.map((tokens) =>
  tokens.reduce((sum, t) => sum + t.text.length, 0)
);

const TOTAL_LENGTH =
  LINE_LENGTHS.reduce((sum, len) => sum + len, 0) + (CODE_LINES.length - 1);

function getVisibleLines(charCount: number): Token[][] {
  let remaining = charCount;
  const result: Token[][] = [];

  for (const lineTokens of CODE_LINES) {
    if (remaining <= 0) break;

    const lineLength = lineTokens.reduce((s, t) => s + t.text.length, 0);

    if (remaining >= lineLength) {
      result.push(lineTokens);
      remaining -= lineLength + 1;
    } else {
      const partial: Token[] = [];
      let left = remaining;
      for (const t of lineTokens) {
        if (left <= 0) break;
        if (left >= t.text.length) {
          partial.push(t);
          left -= t.text.length;
        } else {
          partial.push({ text: t.text.slice(0, left), className: t.className });
          left = 0;
        }
      }
      result.push(partial);
      remaining = 0;
    }
  }

  return result;
}

export function CodeTypingCard() {
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && charCount < TOTAL_LENGTH) {
      timeout = setTimeout(() => setCharCount((c) => c + 1), 45);
    } else if (!deleting && charCount === TOTAL_LENGTH) {
      timeout = setTimeout(() => setDeleting(true), 2800);
    } else if (deleting && charCount > 0) {
      timeout = setTimeout(() => setCharCount((c) => c - 1), 18);
    } else if (deleting && charCount === 0) {
      timeout = setTimeout(() => setDeleting(false), 700);
    }

    return () => clearTimeout(timeout);
  }, [charCount, deleting]);

  const visibleLines = getVisibleLines(charCount);

  return (
    <div className="w-40 sm:w-44 md:w-48 rounded-lg border border-border bg-card/95 backdrop-blur-sm shadow-2xl shadow-primary/20 overflow-hidden">
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border bg-muted/40">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500/70" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500/70" />
        <span className="h-1.5 w-1.5 rounded-full bg-green-500/70" />
        <span className="ml-1.5 text-[8px] text-muted-foreground font-mono">
          hero.tsx
        </span>
      </div>
      <pre className="p-2.5 text-[8px] sm:text-[9px] md:text-[10px] font-mono leading-relaxed min-h-[75px] sm:min-h-[85px]">
        {visibleLines.map((tokens, i) => (
          <div key={i}>
            {tokens.map((t, j) => (
              <span key={j} className={t.className}>
                {t.text}
              </span>
            ))}
            {i === visibleLines.length - 1 && (
              <span className="inline-block w-[1.5px] h-2.5 -mb-0.5 bg-primary animate-pulse ml-0.5" />
            )}
          </div>
        ))}
      </pre>
    </div>
  );
}
