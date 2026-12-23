"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { ETHIOPIA_LOCATION_DATA, REGIONS, getWoredasForZone } from "@/lib/constants";

export type LocationOption = { id: string; name: string };

/** Zones of a region and woredas of a zone, from the same lists the registration forms use. */
export function useZoneWoredaOptions(regionId: number, zoneId: string, askZone: boolean, askWoreda: boolean) {
  const [zones, setZones] = useState<LocationOption[]>([]);
  const [woredas, setWoredas] = useState<LocationOption[]>([]);

  useEffect(() => {
    if (!askZone || !regionId) return setZones([]);
    const bundled = ETHIOPIA_LOCATION_DATA[REGIONS.find((r) => r.id === regionId)?.value || ""]?.zones || [];
    let live = true;
    api.get(`/location/zones?region_id=${regionId}`)
      .then((res) => live && setZones(res.data?.zones?.length ? res.data.zones : bundled))
      .catch(() => live && setZones(bundled));
    return () => { live = false; };
  }, [regionId, askZone]);

  useEffect(() => {
    if (!askWoreda || !zoneId) return setWoredas([]);
    let live = true;
    api.get(`/location/woredas?zone_id=${encodeURIComponent(zoneId)}`)
      .then((res) => live && setWoredas(res.data?.woredas?.length ? res.data.woredas : getWoredasForZone(zoneId)))
      .catch(() => live && setWoredas(getWoredasForZone(zoneId)));
    return () => { live = false; };
  }, [zoneId, askWoreda]);

  return { zones, woredas };
}
