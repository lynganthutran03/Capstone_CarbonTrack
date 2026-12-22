"use client";

import { useEffect, useRef } from "react";

export function useInterval(fn: () => void, ms: number) {
  const ref = useRef(fn);

  useEffect(() => {
    ref.current = fn;
  });

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") ref.current();
    }, ms);
    return () => clearInterval(id);
  }, [ms]);
}
