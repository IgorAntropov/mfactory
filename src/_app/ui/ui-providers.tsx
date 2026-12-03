"use client";

import type { ReactNode } from "react";
import { Direction } from "radix-ui";
import { PlaybackProvider } from "@/features/play-track";
import { TooltipProvider } from "@/shared/ui";

export function UiProviders({ children, direction }: { children: ReactNode; direction: "ltr" | "rtl" }) {
  return (
    <Direction.Provider dir={direction}>
      <TooltipProvider><PlaybackProvider>{children}</PlaybackProvider></TooltipProvider>
    </Direction.Provider>
  );
}
