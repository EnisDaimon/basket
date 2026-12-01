import { create } from 'zustand';

// Realtime sinyallerinin ekranlara ulaştığı sayaçlar (bağımlılıksız; döngüsel import olmasın).

type Live = {
  /** Açık düello detayı bu düellonun sinyali gelince yeniden yüklenir. */
  duelTick: Record<string, number>;
  /** Lig tabloları (sıralama, lig detayı) sinyal gelince yeniden yüklenir. */
  leagueTick: number;
};

export const useLive = create<Live>(() => ({ duelTick: {}, leagueTick: 0 }));

export const useDuelTick = (id: string) => useLive((s) => s.duelTick[id] ?? 0);
export const useLeagueTick = () => useLive((s) => s.leagueTick);
