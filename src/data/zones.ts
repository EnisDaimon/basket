// 11 bölge: 5 nokta × 2 mesafe + serbest atış (docs/07 §2).
// x/y: Court Map krokisi (340×210) üzerindeki merkez noktası (Figma: Components / Court Map).

export const ZONES = {
  SOL_KOSE_3: { name: 'Sol köşe', range: 'Üçlük', value: 3, x: 20, y: 45 },
  SOL_KANAT_3: { name: 'Sol kanat', range: 'Üçlük', value: 3, x: 64, y: 136 },
  TEPE_3: { name: 'Tepe', range: 'Üçlük', value: 3, x: 170, y: 186 },
  SAG_KANAT_3: { name: 'Sağ kanat', range: 'Üçlük', value: 3, x: 276, y: 136 },
  SAG_KOSE_3: { name: 'Sağ köşe', range: 'Üçlük', value: 3, x: 320, y: 45 },
  SOL_KOSE_2: { name: 'Sol köşe', range: 'Orta mesafe', value: 2, x: 82, y: 50 },
  SOL_KANAT_2: { name: 'Sol kanat', range: 'Orta mesafe', value: 2, x: 106, y: 96 },
  TEPE_2: { name: 'Tepe', range: 'Orta mesafe', value: 2, x: 170, y: 150 },
  SAG_KANAT_2: { name: 'Sağ kanat', range: 'Orta mesafe', value: 2, x: 234, y: 96 },
  SAG_KOSE_2: { name: 'Sağ köşe', range: 'Orta mesafe', value: 2, x: 258, y: 50 },
  SERBEST: { name: 'Serbest atış', range: 'Serbest atış', value: 1, x: 170, y: 120 },
} as const;

export type ZoneCode = keyof typeof ZONES;
export const ZONE_CODES = Object.keys(ZONES) as ZoneCode[];

export const THREES: ZoneCode[] = ['SOL_KOSE_3', 'SOL_KANAT_3', 'TEPE_3', 'SAG_KANAT_3', 'SAG_KOSE_3'];
export const MIDS: ZoneCode[] = ['SOL_KOSE_2', 'SOL_KANAT_2', 'TEPE_2', 'SAG_KANAT_2', 'SAG_KOSE_2'];

/** "Sol köşe · Üçlük" */
export function zoneLabel(code: ZoneCode) {
  const z = ZONES[code];
  return code === 'SERBEST' ? z.name : `${z.name} · ${z.range}`;
}
