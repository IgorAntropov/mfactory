import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { getCatalog, getPreviewCatalog, getPreviewLanding, label } from "@/entities/catalog/index.server";
import { Heading } from "@/shared/ui";
import { ArtistCarousel } from "@/widgets/artist-carousel";
import { HomeContacts } from "./home-contacts";
import { HomeSections } from "./home-sections";

export async function HomePage() {
  const locale = await getLocale();
  const [t, catalog, landing] = await Promise.all([
    getTranslations("Home"),
    getPreviewCatalog(locale),
    getPreviewLanding(locale),
  ]);
  const messages = catalog ? await getMessages() : undefined;
  const artists = catalog && messages ? (
    <NextIntlClientProvider messages={{ ArtistCarousel: messages.ArtistCarousel }}>
      <ArtistCarousel
        artists={catalog.artists}
        featuredIndex={catalog.featuredIndex}
        direction={locale === "ar" ? "rtl" : "ltr"}
      />
    </NextIntlClientProvider>
  ) : null;

  if (landing && catalog) {
    return (
      <main id="main-content" tabIndex={-1}>
        <HomeSections landing={landing} catalog={await getCatalog(locale)} featuredArtistId={catalog.artists[catalog.featuredIndex]?.id} locale={locale} artists={artists} />
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto max-w-5xl p-[clamp(1.5rem,5vw,4rem)]">
        <Heading as="h1" variant="display">
          {t("title")}
        </Heading>
      </div>
      {artists}
      <HomeContacts locale={locale} links={label.contacts} />
    </main>
  );
}
