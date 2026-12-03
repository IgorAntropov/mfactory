"use client";

import type { ReactNode } from "react";
import { Direction } from "radix-ui";
import { TooltipProvider } from "@/shared/ui/tooltip";

export function UiProviders({ children, direction }: { children: ReactNode; direction: "ltr" | "rtl" }) {
  return (
    <Direction.Provider dir={direction}>
      <TooltipProvider>{children}</TooltipProvider>
    </Direction.Provider>
  );
}
