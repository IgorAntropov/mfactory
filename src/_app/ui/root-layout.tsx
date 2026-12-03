import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { isCatalogPreviewEnabled } from "@/entities/catalog/index.server";
import type { Locale } from "@/shared/i18n/routing";
import { AudioPlayer } from "@/widgets/audio-player";
import { UiProviders } from "./ui-providers";
import "./globals.css";

export async function RootLayout({ children, locale }: { children: ReactNode; locale: Locale }) {
  const direction = locale === "ar" ? "rtl" : "ltr";
  const { ArtistCarousel, AudioPlayer: messages } = await getMessages({ locale });

  return (
    <html lang={locale} dir={direction} className="dark">
      <body>
        <UiProviders direction={direction}>
          {children}
          <NextIntlClientProvider locale={locale} messages={{ ArtistCarousel, AudioPlayer: messages }}>
            <AudioPlayer preview={isCatalogPreviewEnabled()} />
          </NextIntlClientProvider>
        </UiProviders>
      </body>
    </html>
  );
}
