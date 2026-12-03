import { Heading } from "@/shared/ui/typography";

export function HomePage() {
  return (
    <main className="mx-auto max-w-5xl p-[clamp(1.5rem,5vw,4rem)]">
      <Heading as="h1" variant="display">
        Музыкальный лейбл
      </Heading>
    </main>
  );
}
