import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { label } from "@/entities/catalog/index.server";
import { ClearBrowserLocale } from "@/features/language-preference";
import { routing } from "@/shared/i18n/routing";
import { sitePath, staticPages } from "@/shared/routes/paths";
import { createPageMetadata } from "@/shared/seo/metadata";
import { Button, Heading, Text } from "@/shared/ui";

export default async function Page({ params }: PageProps<"/[locale]/language-preference">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Site" });

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto grid w-full max-w-6xl gap-5 px-5 py-10 sm:px-8 sm:py-16">
      <Heading as="h1" variant="display">{t(staticPages ? "preferenceStatic" : "preference")}</Heading>
      <Text className="max-w-prose">{t(staticPages ? "preferenceStorageStatic" : "preferenceStorage")}</Text>
      <Text className="max-w-prose">{t("preferenceReset")}</Text>
      {staticPages ? (
        <ClearBrowserLocale label={t("clearLanguage")} confirmation={t("languageCleared")} />
      ) : (
        <form method="post" action="/locale-preference">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="returnTo" value={sitePath(locale, "language-preference")} />
          <Button type="submit" variant="outline" className="min-h-11">{t("clearLanguage")}</Button>
        </form>
      )}
    </main>
  );
}

export async function generateMetadata({ params }: PageProps<"/[locale]/language-preference">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Site" });
  return createPageMetadata({
    locale,
    title: t(staticPages ? "preferenceStatic" : "preference"),
    description: t(staticPages ? "preferenceStorageStatic" : "preferenceStorage"),
    siteName: label.name,
    publicPage: false,
  });
}
