import { getTranslations } from "next-intl/server";
import { routing, type Locale } from "@/shared/i18n/routing";
import { sitePath, staticPages } from "@/shared/routes/paths";
import { Copyright } from "./copyright";
import { LanguagePicker } from "./language-picker";

export async function SiteFooter({ locale, name, firstYear }: { locale: Locale; name: string; firstYear: number }) {
  const t = await getTranslations({ locale, namespace: "Site" });

  return (
    <footer className="mt-auto border-t" data-site-footer>
      <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Copyright name={name} firstYear={firstYear} serverYear={new Date().getUTCFullYear()} />
        <LanguagePicker
          locale={locale}
          locales={routing.locales}
          label={t(`languagePicker.${locale}`)}
          preferenceHref={sitePath(locale, "language-preference")}
          preferenceLabel={t(staticPages ? "preferenceStatic" : "preference")}
        />
      </div>
    </footer>
  );
}
