import { hasLocale } from "next-intl";
import type { NextRequest } from "next/server";
import { localePreference } from "@/shared/i18n/preference";
import { routing } from "@/shared/i18n/routing";

export function GET(request: NextRequest) {
  const saved = request.cookies.get(localePreference.name)?.value;
  const locale = hasLocale(routing.locales, saved) ? saved : routing.defaultLocale;
  return new Response(null, {
    status: 307,
    headers: {
      Location: `/${locale}${request.nextUrl.search}`,
      "Cache-Control": "private, no-store",
    },
  });
}
