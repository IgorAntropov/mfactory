import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { isCatalogPreviewEnabled, label } from "@/entities/catalog/index.server";
import type { Locale } from "@/shared/i18n/routing";
import { sitePath } from "@/shared/routes/paths";
import { AudioPlayer } from "@/widgets/audio-player";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteNavigation } from "@/widgets/site-navigation";
import { fontVariables } from "./fonts";
import { UiProviders } from "./ui-providers";
import "./globals.css";

export async function RootLayout({ children, locale }: { children: ReactNode; locale: Locale }) {
  const direction = locale === "ar" ? "rtl" : "ltr";
  const [{ ArtistCarousel, AudioPlayer: messages, Catalog }, t] = await Promise.all([
    getMessages({ locale }),
    getTranslations({ locale, namespace: "Site" }),
  ]);
  const home = sitePath(locale);

  return (
    <html lang={locale} dir={direction} className={`dark ${fontVariables}`}>
      <body className="flex min-h-screen flex-col">
        <UiProviders direction={direction}>
          <a href="#main-content" className="sr-only z-50 focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:rounded-md focus:bg-card focus:px-4 focus:py-3">
            {t("skip")}
          </a>
          <SiteNavigation name={label.name} home={home} label={t("navigation")} links={[
            { href: home, label: t("home") },
            { href: sitePath(locale, "artists"), label: Catalog.artists },
            { href: sitePath(locale, "releases"), label: Catalog.releases },
          ]} />
          <div className="min-w-0 flex-1" data-site-content>{children}</div>
          <SiteFooter locale={locale} name={label.name} firstYear={label.copyrightFrom} />
          <NextIntlClientProvider locale={locale} messages={{ ArtistCarousel, AudioPlayer: messages }}>
            <AudioPlayer preview={isCatalogPreviewEnabled()} />
          </NextIntlClientProvider>
        </UiProviders>
      </body>
    </html>
  );
}
