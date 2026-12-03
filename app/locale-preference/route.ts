import { hasLocale } from "next-intl";
import { NextResponse, type NextRequest } from "next/server";
import { localePreference } from "@/shared/i18n/preference";
import { routing, type Locale } from "@/shared/i18n/routing";

export function GET(request: NextRequest) {
  const saved = request.cookies.get(localePreference.name)?.value;
  return NextResponse.json(
    { locale: hasLocale(routing.locales, saved) ? saved : null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

function localizedDestination(request: NextRequest, locale: Locale, returnTo: FormDataEntryValue | null) {
  const fallback = new URL(`/${locale}`, request.url);
  if (typeof returnTo !== "string" || !returnTo.startsWith("/")) return fallback;

  const destination = URL.parse(returnTo, request.url);
  if (!destination || destination.origin !== fallback.origin) return fallback;

  const currentLocale = destination.pathname.split("/")[1];
  if (!hasLocale(routing.locales, currentLocale)) return fallback;

  destination.pathname = `/${locale}${destination.pathname.slice(currentLocale.length + 1)}`;
  return destination;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
    ?? request.nextUrl.protocol.slice(0, -1);
  if (origin && (!host || origin !== `${protocol}://${host}`)) {
    return new Response(null, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const locale = form?.get("locale");
  if (!form || typeof locale !== "string" || !hasLocale(routing.locales, locale)) {
    return new Response(null, { status: 400 });
  }

  const remember = form.get("remember") === "on";
  const destination = localizedDestination(request, locale, form.get("returnTo"));
  const response = new NextResponse(null, {
    status: 303,
    headers: {
      Location: `${destination.pathname}${destination.search}${destination.hash}`,
      "Cache-Control": "private, no-store",
    },
  });

  if (remember || request.cookies.has(localePreference.name)) {
    response.cookies.set(localePreference.name, remember ? locale : "", {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: protocol === "https",
      maxAge: remember ? localePreference.maxAge : 0,
    });
  }

  return response;
}
