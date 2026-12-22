"use client";

import { useState } from "react";

export function usePagination<T>(items: T[], pageSize: number, resetKey?: unknown) {
  const [rawPage, setPage] = useState(1);
  const [lastKey, setLastKey] = useState(resetKey);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  if (!Object.is(lastKey, resetKey)) {
    setLastKey(resetKey);
    setPage(1);
  }

  const page = Math.min(rawPage, totalPages);
  const start = (page - 1) * pageSize;
  return {
    page,
    totalPages,
    pageItems: items.slice(start, start + pageSize),
    from: items.length ? start + 1 : 0,
    to: Math.min(start + pageSize, items.length),
    total: items.length,
    first: () => setPage(1),
    prev: () => setPage(Math.max(1, page - 1)),
    next: () => setPage(Math.min(totalPages, page + 1)),
    last: () => setPage(totalPages),
  };
}
