"use client";

import { useEffect, useSyncExternalStore } from "react";
import { introStore, useIntroStore } from "./introStore";

const noSubscribe = () => () => {};

export function IntroOverlay() {
  const { isActive, isCompleted, progress } = useIntroStore();
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);

  useEffect(() => {
    // Escape or Space allows skipping cleanly with zero UI clutter
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        if (introStore.getState().isActive) {
          e.preventDefault();
          introStore.skipIntro();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock scroll while intro is active, and initiate page reveal during landing phase
  useEffect(() => {
    if (!mounted) return;
    if (isActive && progress < 0.86) {
      document.documentElement.dataset.intro = "true";
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.dataset.intro = "false";
      if (!isActive || progress >= 0.98) {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isActive, progress, mounted]);

  if (!mounted || isCompleted) return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => introStore.skipIntro()}
      className={`fixed inset-0 z-40 transition-opacity duration-700 select-none ${
        isActive ? "opacity-100 cursor-pointer" : "opacity-0 pointer-events-none"
      }`}
    />
  );
}
