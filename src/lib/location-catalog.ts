// Region -> zone -> woreda lists used by the Excel imports. Built from the same sources as the
// registration forms: the /location API first, the bundled constants when the API has nothing.
import { REGIONS, ETHIOPIA_LOCATION_DATA, getWoredasForZone, zonelessZoneId } from "./constants.ts";

export interface CatalogZone {
  id: string;
  name: string;
  regionId: number;
}

export interface CatalogWoreda {
  id: string;
  name: string;
  zoneId: string;
}

export interface LocationCatalog {
  zones: CatalogZone[];
  woredas: CatalogWoreda[];
}

/** Lower-case letters and digits only, so "Erer (HR)", "erer-hr" and "ERER HR" compare equal. */
const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Same, with a trailing "(...)" dropped, so "Erer" still finds "Erer (HR)". */
const squashShort = (text: string) => squash(text.replace(/\([^)]*\)\s*$/, ""));

function matches<T extends { id: string; name: string }>(items: T[], text: string): T | null {
  const wanted = text.trim();
  if (!wanted) return null;
  const byId = items.find((i) => i.id.toLowerCase() === wanted.toLowerCase());
  if (byId) return byId;
  const full = squash(wanted);
  const exact = items.find((i) => squash(i.name) === full);
  if (exact) return exact;
  const short = squashShort(wanted);
  return items.find((i) => squashShort(i.name) === short) || null;
}

export function zonesOfRegion(catalog: LocationCatalog, regionId: number): CatalogZone[] {
  return catalog.zones.filter((z) => z.regionId === regionId);
}

export function woredasOfZone(catalog: LocationCatalog, zoneId: string): CatalogWoreda[] {
  return catalog.woredas.filter((w) => w.zoneId === zoneId);
}

export function resolveZone(catalog: LocationCatalog, regionId: number, text: string): CatalogZone | null {
  return matches(zonesOfRegion(catalog, regionId), text);
}

export function resolveWoreda(catalog: LocationCatalog, zoneId: string, text: string): CatalogWoreda | null {
  return matches(woredasOfZone(catalog, zoneId), text);
}

/** The bundled lists: what the registration forms show when the API returns nothing. */
export function staticLocationCatalog(): LocationCatalog {
  const zones: CatalogZone[] = [];
  const woredas: CatalogWoreda[] = [];
  for (const region of REGIONS) {
    for (const zone of ETHIOPIA_LOCATION_DATA[region.value]?.zones || []) {
      zones.push({ id: zone.id, name: zone.name, regionId: region.id });
      for (const w of getWoredasForZone(zone.id)) woredas.push({ id: w.id, name: w.name, zoneId: zone.id });
    }
  }
  return { zones, woredas };
}

type Getter = (url: string) => Promise<{ data: any }>;

/** Reads the live lists the registration forms use. A failed or empty answer falls back to the bundled list. */
export async function loadLocationCatalog(get: Getter): Promise<LocationCatalog> {
  const fallback = staticLocationCatalog();
  const zones: CatalogZone[] = [];
  const woredas: CatalogWoreda[] = [];

  const loadZones = async (region: (typeof REGIONS)[number]) => {
    const own = zonelessZoneId(region.id);
    if (own) return fallback.zones.filter((z) => z.regionId === region.id); // one internal zone, no lookup
    try {
      const res = await get(`/location/zones?region_id=${region.id}`);
      const live: any[] = res.data?.zones || [];
      if (live.length) return live.map((z) => ({ id: String(z.id), name: String(z.name), regionId: region.id }));
    } catch {
      /* use the bundled list */
    }
    return fallback.zones.filter((z) => z.regionId === region.id);
  };

  const loadWoredas = async (zone: CatalogZone) => {
    try {
      const res = await get(`/location/woredas?zone_id=${encodeURIComponent(zone.id)}`);
      const live: any[] = res.data?.woredas || [];
      if (live.length) return live.map((w) => ({ id: String(w.id), name: String(w.name), zoneId: zone.id }));
    } catch {
      /* use the bundled list */
    }
    return getWoredasForZone(zone.id).map((w) => ({ id: w.id, name: w.name, zoneId: zone.id }));
  };

  // A few requests at a time: there are about a hundred zones.
  const inBatches = async <T, R>(items: T[], size: number, work: (item: T) => Promise<R>) => {
    const out: R[] = [];
    for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(work))));
    return out;
  };

  (await inBatches([...REGIONS], 6, loadZones)).forEach((list) => zones.push(...list));
  (await inBatches(zones, 8, loadWoredas)).forEach((list) => woredas.push(...list));
  return { zones, woredas };
}
