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

    if (!success && typeof document !== "undefined") {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = email;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "-9999px";
        textArea.setAttribute("readonly", "");
        document.body.appendChild(textArea);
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
      }, 2500);
    }
  }, [email]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className={`relative inline-flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      <button
        type="button"
        onClick={copyToClipboard}
        aria-label={copied ? "Email address copied to clipboard" : `Click to copy email address ${email}`}
        className="group inline-flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        <span className="break-all sm:break-normal font-serif text-[clamp(1.5rem,4.6vw,3.6rem)] italic text-fg transition-colors duration-200 group-hover:text-accent bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 duration-500 group-hover:bg-[length:100%_2px]">
          {email}
        </span>

        {/* Side text badge: "click to copy" -> "copied!" */}
        <span
          aria-hidden="true"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.72rem] tracking-wider uppercase select-none transition-all duration-200 ${
            copied
              ? "border-accent bg-accent/15 text-accent font-medium shadow-sm"
              : "border-line bg-card/60 text-muted group-hover:border-accent/60 group-hover:text-fg group-hover:bg-card"
          }`}
        >
          {copied ? (
            <>
              <svg
                width="12"
                height="12"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="text-accent"
              >
                <path d="M2 7.5L5.5 11L12 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>copied!</span>
            </>
          ) : (
            <>
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="opacity-70 transition-opacity group-hover:opacity-100"
              >
                <rect x="5" y="5" width="8" height="8" rx="1.5" />
                <path d="M3 11V3.5A1.5 1.5 0 0 1 4.5 2H11" strokeLinecap="round" />
              </svg>
              <span>click to copy</span>
            </>
          )}
        </span>
      </button>

      <span className="sr-only" aria-live="polite">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </div>
  );
}
