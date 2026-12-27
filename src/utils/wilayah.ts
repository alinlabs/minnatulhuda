import { TtlCache } from './mediaCache';

export interface WilayahItem {
  id: string;
  name: string;
}

const BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api';
const DAY_MS = 24 * 60 * 60 * 1000;

const wilayahCache = new TtlCache<WilayahItem[]>({
  storagePrefix: 'mh-wilayah-v1',
  ttlMs: DAY_MS,
});

async function fetchJson(url: string): Promise<WilayahItem[]> {
  return wilayahCache.getOrLoad(
    url,
    async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },
    (items) => items.length > 0
  );
}

export const fetchProvinces = () => fetchJson(`${BASE}/provinces.json`);
export const fetchRegencies = (provinceId: string) =>
  provinceId ? fetchJson(`${BASE}/regencies/${provinceId}.json`) : Promise.resolve([]);
export const fetchDistricts = (regencyId: string) =>
  regencyId ? fetchJson(`${BASE}/districts/${regencyId}.json`) : Promise.resolve([]);
export const fetchVillages = (districtId: string) =>
  districtId ? fetchJson(`${BASE}/villages/${districtId}.json`) : Promise.resolve([]);
