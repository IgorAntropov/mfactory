import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Label } from "@/entities/catalog";
import type { LandingPreview } from "@/entities/catalog/index.server";
import type { Locale } from "@/shared/i18n/routing";
import { publicAssetPath } from "@/shared/routes/paths";
import { Heading } from "@/shared/ui";

const contactKinds = ["collaboration", "booking", "demos"] as const;
const contactRow = "grid gap-1 py-3 first:pt-0 sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-4";

export async function HomeContacts({ locale, label, notes }: {
  locale: Locale;
  label: Label;
  notes?: LandingPreview["contacts"];
}) {
  const { contacts, location } = label;
  if (!notes && !contacts?.length && !location) return null;
  const t = await getTranslations({ locale, namespace: "Home" });

  return (
    <section id="contacts" aria-labelledby="contacts-title" className="mx-auto grid w-full max-w-6xl items-start gap-6 border-t px-5 py-12 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:py-18">
      <div className="grid min-w-0 gap-4">
        <Heading id="contacts-title" as="h2">{t("contacts")}</Heading>
        {!!contacts?.length && (
          <nav aria-label={t("socialLinks")} className="grid w-fit max-w-full grid-cols-2 justify-self-center gap-x-5 gap-y-3 md:justify-self-start">
            {contacts.map(({ platform, name, caption, url }) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className="grid min-h-11 min-w-11 justify-items-center gap-2 rounded-md px-1.5 py-2 text-center text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Image src={publicAssetPath(`/assets/social/${platform}.svg`)} alt="" width={24} height={24} className="size-6 object-contain" unoptimized />
                <bdi className="[overflow-wrap:anywhere]">{caption}</bdi>
              </a>
            ))}
          </nav>
        )}
      </div>
      {(notes || location) && (
        <dl className="divide-y">
          {notes && contactKinds.map((key) => (
            <div key={key} className={contactRow}>
              <dt className="font-semibold">{t(key)}</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{notes[key]}</dd>
            </div>
          ))}
          {location && (
            <div className={`${contactRow} items-center`}>
              <dt className="font-semibold">{t("location")}</dt>
              <dd>
                <a
                  href={location.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {location.name[locale]}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
}
