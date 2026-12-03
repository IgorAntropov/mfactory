import type { ReactNode } from "react";
import "./globals.css";

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
