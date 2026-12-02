import raw from '../data/clinics.json';
import { REGIONS } from './regions';

export type Clinic = {
  slug: string; name: string; display_name: string; city: string; address?: string | null; phone?: string | null;
  website?: string | null; lat: number; lon: number; region: string; nearest_cz: string; km_air: number; drive_min: number;
  big_cz: string; drive_min_big: number; from_ostrava_min: number; source: 'nfz' | 'private'; nfz_contract: boolean;
  cz_contract?: string | null; nfz_wait_days?: number | null; nip?: string | null; czech_signal?: 'silny' | 'stredni' | 'nezjisten';
  czech_note?: string | null; speaks_czech?: string | null; published: boolean;
};

const SIG = { silny: 0, stredni: 1, nezjisten: 2 } as const;
export const clinics = (raw as Clinic[]).filter((c) => c.published);

// Pořadí: nejdřív kliniky se smlouvou s českou pojišťovnou a s doloženými českými pacienty, pak podle dojezdu.
export const sortClinics = (list: Clinic[]) =>
  [...list].sort((a, b) =>
    Number(!!b.cz_contract) - Number(!!a.cz_contract) ||
    SIG[a.czech_signal ?? 'nezjisten'] - SIG[b.czech_signal ?? 'nezjisten'] ||
    a.drive_min - b.drive_min || a.display_name.localeCompare(b.display_name, 'pl'));

export const byRegion = (slug: string) => sortClinics(clinics.filter((c) => c.region === slug));
export const regionStats = REGIONS.map((r) => {
  const list = clinics.filter((c) => c.region === r.slug);
  return { ...r, count: list.length, minDrive: Math.min(...list.map((c) => c.drive_min)), towns: [...new Set(list.map((c) => c.city))] };
});
export const mapsUrl = (c: Clinic) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.address ?? ''}, ${c.city}, Polska`)}`;
export const routeUrl = (c: Clinic, from: string) => `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from + ', Česko')}&destination=${c.lat},${c.lon}`;
