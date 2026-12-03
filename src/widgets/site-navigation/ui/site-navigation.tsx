"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteNavigation({ name, home, label, links }: {
  name: string;
  home: string;
  label: string;
  links: readonly { href: string; label: string }[];
}) {
  const pathname = usePathname();

  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 sm:px-8">
        <Link href={home} className="flex min-h-12 items-center rounded-sm text-sm font-bold tracking-wide focus-visible:outline-2 focus-visible:outline-ring" dir="ltr">
          {name}
        </Link>
        <nav className="flex min-w-0 flex-wrap gap-x-4" aria-label={label}>
          {links.map(({ href, label }) => {
            const current = pathname === href ? "page" : href !== home && pathname.startsWith(`${href}/`) ? "location" : undefined;
            return (
              <Link
                key={href}
                href={href}
                aria-current={current}
                className="flex min-h-11 items-center rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current]:font-semibold aria-[current]:text-primary"
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
