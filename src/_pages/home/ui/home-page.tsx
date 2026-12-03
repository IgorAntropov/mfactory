import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { getPreviewCatalog } from "@/entities/catalog/index.server";
import { Heading } from "@/shared/ui";
import { ArtistCarousel } from "@/widgets/artist-carousel";

export async function HomePage() {
  const t = await getTranslations("Home");
  const locale = await getLocale();
  const catalog = await getPreviewCatalog(locale);
  const messages = catalog ? await getMessages() : undefined;

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto max-w-5xl p-[clamp(1.5rem,5vw,4rem)]">
        <Heading as="h1" variant="display">
          {t("title")}
        </Heading>
      </div>
      {catalog && messages && (
        <NextIntlClientProvider messages={{ ArtistCarousel: messages.ArtistCarousel }}>
          <ArtistCarousel
            artists={catalog.artists}
            featuredIndex={catalog.featuredIndex}
            direction={locale === "ar" ? "rtl" : "ltr"}
          />
        </NextIntlClientProvider>
      )}
    </main>
  );
}
