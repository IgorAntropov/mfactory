import { getTranslations } from "next-intl/server";
import type { PlatformLink } from "@/entities/catalog";
import type { LandingPreview } from "@/entities/catalog/index.server";
import type { Locale } from "@/shared/i18n/routing";
import { Heading } from "@/shared/ui";

const contactKinds = ["collaboration", "booking", "demos"] as const;

export async function HomeContacts({ locale, links, notes }: {
  locale: Locale;
  links?: readonly PlatformLink[];
  notes?: LandingPreview["contacts"];
}) {
  if (!notes && !links?.length) return null;
  const t = await getTranslations({ locale, namespace: "Home" });

  return (
    <section id="contacts" aria-labelledby="contacts-title" className="mx-auto grid w-full max-w-6xl gap-6 border-t px-5 py-12 sm:px-8 md:grid-cols-[1fr_1.5fr] md:py-18">
      <Heading id="contacts-title" as="h2">{t("contacts")}</Heading>
      <div className="grid gap-5">
        {notes && (
          <dl className="divide-y">
            {contactKinds.map((key) => (
              <div key={key} className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-4">
                <dt className="font-semibold">{t(key)}</dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">{notes[key]}</dd>
              </div>
            ))}
          </dl>
        )}
        {!!links?.length && (
          <nav aria-label={t("socialLinks")} className="flex flex-wrap gap-2">
            {links.map(({ name, url }) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 max-w-full items-center rounded-md border px-3 text-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                <bdi className="[overflow-wrap:anywhere]">{name}</bdi>
              </a>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
