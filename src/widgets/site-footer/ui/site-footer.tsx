import { getTranslations } from "next-intl/server";
import { routing, type Locale } from "@/shared/i18n/routing";
import { sitePath } from "@/shared/routes/paths";
import { Copyright } from "./copyright";
import { LanguagePicker } from "./language-picker";

export async function SiteFooter({ locale, name, firstYear }: { locale: Locale; name: string; firstYear: number }) {
  const t = await getTranslations({ locale, namespace: "Site" });

  return (
    <footer className="mt-auto border-t" data-site-footer>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Copyright name={name} firstYear={firstYear} serverYear={new Date().getUTCFullYear()} />
        <LanguagePicker
          locale={locale}
          locales={routing.locales}
          label={t(`languagePicker.${locale}`)}
          rememberLabel={t("rememberLanguage")}
          preferenceHref={sitePath(locale, "language-preference")}
          preferenceLabel={t("preference")}
        />
      </div>
    </footer>
  );
}
