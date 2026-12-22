"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/utils/error";
import { tStatic } from "@/i18n/I18nProvider";

const sameDeps = (a: React.DependencyList, b: React.DependencyList) =>
  a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

export function useAsync<T>(fn: () => Promise<T>, deps: React.DependencyList = [], initial?: T) {
  const [data, setData] = useState<T | undefined>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadedDeps, setLoadedDeps] = useState(deps);
  const fnRef = useRef(fn);

  if (!sameDeps(loadedDeps, deps)) {
    setLoadedDeps(deps);
    setLoading(true);
    setError("");
  }

  useEffect(() => {
    fnRef.current = fn;
  });

  const reload = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = !!opts?.silent;
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      setData(await fnRef.current());
    } catch (e) {
      if (!silent) setError(errorMessage(e, tStatic("ui.loadFailed")));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fnRef.current().then(
      (result) => {
        if (active) setData(result);
      },
      (e) => {
        if (active) setError(errorMessage(e, tStatic("ui.loadFailed")));
      }
    ).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, setData, loading, error, reload };
}
