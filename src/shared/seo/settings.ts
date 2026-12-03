export function resolveSeoSettings({ siteUrl, enabled, preview }: { siteUrl?: string; enabled?: boolean; preview?: boolean }) {
  const value = siteUrl?.trim();
  const url = value ? URL.parse(value) : null;
  if (value && (!url || url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password)) {
    throw new Error("MFACTORY_SITE_URL must be an HTTPS origin");
  }

  return { origin: url?.origin, indexable: Boolean(url && enabled && !preview) };
}

export function getSeoSettings() {
  return resolveSeoSettings({
    siteUrl: process.env.MFACTORY_SITE_URL,
    enabled: process.env.MFACTORY_ENABLE_INDEXING === "1",
    preview: process.env.MFACTORY_CATALOG_PREVIEW === "1",
  });
}
