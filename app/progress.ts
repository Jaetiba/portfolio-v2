"use client";
import { createContext, useContext } from "react";
import type { MotionValue } from "framer-motion";
export const Progress = createContext<MotionValue<number> | null>(null);
export function useEntranceProgress() {
  const progress = useContext(Progress);
  if (!progress) throw Error("Missing entrance progress provider");
  return progress;
}
