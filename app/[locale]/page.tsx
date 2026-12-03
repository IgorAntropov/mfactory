import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export { HomePage as default } from "@/_pages/home";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home");

  return {
    title: t("title"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}
