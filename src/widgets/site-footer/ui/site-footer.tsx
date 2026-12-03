import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { routing, type Locale } from "@/shared/i18n/routing";
import { publicAssetPath, sitePath, staticPages } from "@/shared/routes/paths";
import { Copyright } from "./copyright";
import { LanguagePicker } from "./language-picker";

export async function SiteFooter({ locale, name, firstYear }: { locale: Locale; name: string; firstYear: number }) {
  const t = await getTranslations({ locale, namespace: "Site" });

  return (
    <footer className="mt-auto border-t" data-site-footer>
      <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3 sm:px-6">
        <Copyright name={name} firstYear={firstYear} serverYear={new Date().getUTCFullYear()} />
        <LanguagePicker
          locale={locale}
          locales={routing.locales}
          label={t(`languagePicker.${locale}`)}
          preferenceHref={sitePath(locale, "language-preference")}
          preferenceLabel={t(staticPages ? "preferenceStatic" : "preference")}
        />
        <a
          href="https://t.me/IgorAntropov"
          target="_blank"
          rel="noopener noreferrer"
          lang="en"
          dir="ltr"
          className="col-span-full row-start-2 inline-flex min-h-8 items-center justify-self-start gap-1.5 rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-[2] sm:row-start-1 sm:justify-self-center sm:px-2"
        >
          <span>Created by</span>
          <Image src={publicAssetPath("/assets/credits/ant.svg")} alt="AnT" width={28} height={28} className="size-7 shrink-0" unoptimized />
        </a>
      </div>
    </footer>
  );
}
