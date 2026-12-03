import { getTranslations } from "next-intl/server";
import { Heading } from "@/shared/ui/typography";

export async function HomePage() {
  const t = await getTranslations("Home");

  return (
    <main className="mx-auto max-w-5xl p-[clamp(1.5rem,5vw,4rem)]">
      <Heading as="h1" variant="display">
        {t("title")}
      </Heading>
    </main>
  );
}
