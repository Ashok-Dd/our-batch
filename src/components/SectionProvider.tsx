"use client";

import { createContext, useContext } from "react";
import type { SectionData } from "@/data/sections/build";

const SectionContext = createContext<SectionData | null>(null);

export const SectionProvider = SectionContext.Provider;

/** The data of the section being viewed (A or B): every screen reads its people, seats and text from here. */
export function useSection(): SectionData {
  const data = useContext(SectionContext);
  if (!data) throw new Error("useSection must be used inside <SectionProvider>");
  return data;
}
