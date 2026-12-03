import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { RootLayout } from "@/_app";
import { routing } from "@/shared/i18n/routing";
import { publicAssetPath } from "@/shared/routes/paths";

export const dynamicParams = false;
export const metadata = {
  robots: { index: false, follow: false },
  icons: { icon: { url: publicAssetPath("/favicon.png"), type: "image/png", sizes: "64x64" } },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  return <RootLayout locale={locale}>{children}</RootLayout>;
}
