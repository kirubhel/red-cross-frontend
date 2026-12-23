"use client";

import { useCallback, useRef } from "react";
import api from "@/lib/api";
import { loadLocationCatalog, staticLocationCatalog, type LocationCatalog } from "@/lib/location-catalog";

// One load per page visit: about a hundred small requests, done only when an import is started.
let pending: Promise<LocationCatalog> | null = null;

/** Zones and woredas for the Excel imports. Call `load()` before building a template or reading a file. */
export function useLocationCatalog() {
  const current = useRef<LocationCatalog | null>(null);
  const get = useCallback(() => (current.current ??= staticLocationCatalog()), []);
  const load = useCallback(async () => {
    pending ??= loadLocationCatalog((url) => api.get(url));
    current.current = await pending;
    return current.current;
  }, []);
  return { get, load };
}
