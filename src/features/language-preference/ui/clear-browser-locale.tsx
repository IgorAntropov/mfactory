"use client";

import { useState } from "react";
import { writeBrowserLocale } from "@/shared/i18n/preference";
import { Button, Text } from "@/shared/ui";

export function ClearBrowserLocale({ label, confirmation }: { label: string; confirmation: string }) {
  const [cleared, setCleared] = useState(false);

  return (
    <div className="grid justify-items-start gap-2">
      <Button type="button" variant="outline" className="min-h-11" onClick={() => setCleared(writeBrowserLocale())}>{label}</Button>
      <Text variant="muted" role="status">{cleared ? confirmation : ""}</Text>
    </div>
  );
}
