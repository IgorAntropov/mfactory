import type { ReactNode } from "react";
import { TooltipProvider } from "@/shared/ui/tooltip";
import "./globals.css";

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
