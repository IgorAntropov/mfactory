import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { label } from "@/entities/catalog/index.server";
import { routing } from "@/shared/i18n/routing";
import { createPageMetadata } from "@/shared/seo/metadata";
import { Heading, Text } from "@/shared/ui";

export default async function Page({ params }: PageProps<"/[locale]/language-preference">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Site" });

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto grid w-full max-w-6xl gap-5 px-5 py-10 sm:px-8 sm:py-16">
      <Heading as="h1" variant="display">{t("preference")}</Heading>
      <Text className="max-w-prose">{t("preferenceStorage")}</Text>
      <Text className="max-w-prose">{t("preferenceReset")}</Text>
    </main>
  );
}

export async function generateMetadata({ params }: PageProps<"/[locale]/language-preference">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Site" });
  return createPageMetadata({
    locale,
    title: t("preference"),
    description: t("preferenceStorage"),
    siteName: label.name,
    publicPage: false,
  });
}
