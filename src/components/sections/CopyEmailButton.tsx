"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

export function CopyEmailButton({ email, className = "" }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const copyToClipboard = useCallback(async () => {
    let success = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        success = true;
      }
    } catch {
      success = false;
    }

    // Fallback for environments where Clipboard API is restricted or not supported
    if (!success && typeof document !== "undefined") {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = email;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "-9999px";
        textArea.style.opacity = "0";
        textArea.setAttribute("readonly", "");
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        success = document.execCommand("copy");
        document.body.removeChild(textArea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2400);
    }
  }, [email]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className={`relative inline-flex flex-wrap items-center gap-x-4 gap-y-2.5 ${className}`}>
      <button
        type="button"
        onClick={copyToClipboard}
        aria-label={copied ? "Email address copied to clipboard" : `Click to copy email address ${email}`}
        aria-pressed={copied}
        title="Click to copy email address"
        className="group inline-flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-xl text-left cursor-pointer transition-transform duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <span
          className={`break-all sm:break-normal font-serif text-[clamp(1.5rem,4.6vw,3.6rem)] italic transition-colors duration-300 pb-1 bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat group-hover:bg-[length:100%_2px] ${
            copied ? "text-accent bg-[length:100%_2px]" : "text-fg group-hover:text-accent"
          }`}
        >
          {email}
        </span>

        {/* Status pill: "click to copy" -> "copied!" */}
        <span
          aria-hidden="true"
          className={`shrink-0 inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.72rem] tracking-wider uppercase select-none transition-all duration-300 ease-out ${
            copied
              ? "border-accent bg-accent/20 text-accent font-semibold shadow-[0_0_15px_rgba(214,255,92,0.3)] scale-105"
              : "border-line bg-card/70 text-muted group-hover:border-accent/70 group-hover:text-fg group-hover:bg-card group-hover:shadow-sm"
          }`}
        >
          {copied ? "copied!" : "click to copy"}
        </span>
      </button>

      <span className="sr-only" aria-live="polite">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </div>
  );
}
