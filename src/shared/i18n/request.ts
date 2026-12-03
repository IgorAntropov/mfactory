import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

const catalogs = {
  en: () => import("./messages/en.json"),
  ru: () => import("./messages/ru.json"),
  ar: () => import("./messages/ar.json"),
};

export default getRequestConfig(async ({ locale }) => {
  const requestedLocale = locale ?? await rootParams.locale();

  if (!hasLocale(routing.locales, requestedLocale)) notFound();

  return {
    locale: requestedLocale,
    messages: (await catalogs[requestedLocale]()).default,
  };
});
