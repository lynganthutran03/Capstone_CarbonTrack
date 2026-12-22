"use client";

import { useEffect, useState } from "react";

export function useObjectUrl(file: File | null | undefined): string {
  const [loaded, setLoaded] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLoaded({ file, url: reader.result });
    };
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  return file && loaded?.file === file ? loaded.url : "";
}
