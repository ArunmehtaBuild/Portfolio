"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = (callback: () => void) => {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
};
const getSnapshot = () => window.matchMedia("(pointer: coarse)").matches;
const getServerSnapshot = () => false;

// Smooth, weighted scrolling for the whole page. Skipped entirely for people who ask
// their system for reduced motion or on touch devices for native inertial scrolling.
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const isTouch = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <MotionConfig reducedMotion="user">
      {reduce || isTouch ? (
        children
      ) : (
        <ReactLenis root options={{ lerp: 0.09, anchors: { offset: -72 }, wheelMultiplier: 1, syncTouch: false }}>
          {children}
        </ReactLenis>
      )}
    </MotionConfig>
  );
}
