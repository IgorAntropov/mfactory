import type { ReactNode } from "react";
import type { Locale } from "@/shared/i18n/routing";
import { UiProviders } from "./ui-providers";
import "./globals.css";

export function RootLayout({ children, locale }: { children: ReactNode; locale: Locale }) {
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={direction} className="dark">
      <body>
        <UiProviders direction={direction}>{children}</UiProviders>
      </body>
    </html>
  );
}
