import type { Locale } from "./routing";

export const localePreference = {
  name: "mfactory_locale",
  maxAge: 180 * 24 * 60 * 60,
};

export function writeBrowserLocale(locale?: Locale) {
  try {
    if (locale) window.localStorage.setItem(localePreference.name, locale);
    else window.localStorage.removeItem(localePreference.name);
    return true;
  } catch {
    return false;
  }
}
