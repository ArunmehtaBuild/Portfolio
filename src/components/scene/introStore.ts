"use client";

import { useSyncExternalStore } from "react";

export type IntroPiece = "pawn" | "knight" | "bishop" | "queen";

export interface IntroState {
  isActive: boolean;
  isCompleted: boolean;
  piece: IntroPiece;
  progress: number; // 0 to 1
}

const INITIAL_STATE: IntroState = {
  isActive: true,
  isCompleted: false,
  piece: "pawn",
  progress: 0,
};

let currentState: IntroState = { ...INITIAL_STATE };
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export const introStore = {
  getState: (): IntroState => currentState,

  setState: (partial: Partial<IntroState>) => {
    currentState = { ...currentState, ...partial };
    notify();
  },

  updateProgress: (progress: number, piece: IntroPiece) => {
    const shouldNotify =
      currentState.piece !== piece ||
      Math.abs(currentState.progress - progress) > 0.02;

    currentState = {
      ...currentState,
      progress: Math.min(1, Math.max(0, progress)),
      piece,
    };

    if (shouldNotify) {
      notify();
    }
  },

  completeIntro: () => {
    if (!currentState.isActive && currentState.isCompleted) return;
    currentState = {
      ...currentState,
      isActive: false,
      isCompleted: true,
      progress: 1,
      piece: "pawn",
    };
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("arun_portfolio_intro_seen", "true");
        document.documentElement.dataset.intro = "false";
      } catch {
        // Ignore session storage errors
      }
    }
    notify();
  },

  skipIntro: () => {
    introStore.completeIntro();
  },

  replayIntro: () => {
    currentState = {
      ...INITIAL_STATE,
      isActive: true,
      isCompleted: false,
      progress: 0,
    };
    if (typeof window !== "undefined") {
      document.documentElement.dataset.intro = "true";
    }
    notify();
  },

  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useIntroStore(): IntroState {
  return useSyncExternalStore(
    introStore.subscribe,
    introStore.getState,
    () => INITIAL_STATE
  );
}
