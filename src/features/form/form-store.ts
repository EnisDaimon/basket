import { create } from 'zustand';

import { formEngine, type FormShot } from './form-engine';

// Son form analizinin sonucu: çekim ekranı doldurur, sonuç ekranı okur.

type State = {
  status: 'idle' | 'analyzing' | 'done' | 'error';
  shots: FormShot[];
  /** Video modunda kaydı analiz ettirir. */
  analyze: (uri: string) => Promise<void>;
  /** Canlı modda gelen şutları doğrudan yazar. */
  setShots: (shots: FormShot[]) => void;
};

export const useFormAnalysis = create<State>((set) => ({
  status: 'idle',
  shots: [],
  analyze: async (uri) => {
    set({ status: 'analyzing', shots: [] });
    try {
      const shots = await formEngine.analyzeVideo(uri);
      set({ status: 'done', shots });
    } catch {
      set({ status: 'error', shots: [] });
    }
  },
  setShots: (shots) => set({ status: 'done', shots }),
}));
