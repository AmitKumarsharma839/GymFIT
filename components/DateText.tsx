"use client";

import { useEffect, useState } from "react";

export function DateText({
  value,
  mode = "datetime"
}: {
  value: string | Date;
  mode?: "date" | "datetime";
}) {
  const iso = new Date(value).toISOString();
  const [label, setLabel] = useState(iso.slice(0, mode === "date" ? 10 : 16).replace("T", " "));

  useEffect(() => {
    const date = new Date(value);
    setLabel(mode === "date" ? date.toLocaleDateString() : date.toLocaleString());
  }, [value, mode]);

  return <span suppressHydrationWarning>{label}</span>;
}
