// Şut formu analizi: uygulama ile görüntü işleme motoru arasındaki sözleşme.
// Motor ayrı projede geliştiriliyor (iOS + Android, poz tespiti). Motor teslim edilene kadar `mockFormEngine` çalışır.
// TODO(vision): gerçek motor geldiğinde `formEngine` onu döndürecek; ekranlar değişmeden kalır.

/** Ölçülen dört kısım. */
export type FormCheckId = 'elbow' | 'knee' | 'release' | 'followThrough';

/** good: doğru · fix: düzeltilmeli · unknown: görüntüden ölçülemedi (kadraj, ışık, açı). */
export type FormGrade = 'good' | 'fix' | 'unknown';

export type FormCheck = {
  id: FormCheckId;
  grade: FormGrade;
  /** Ölçülen değer; birimi kısma göre: elbow/knee derece, release saniye farkı, followThrough saniye. */
  value?: number;
  /** grade 'fix' ise hangi yönde düzeltileceği (çeviri anahtarı seçer). */
  hint?: 'elbowOut' | 'elbowAngle' | 'kneeShallow' | 'releaseLate' | 'releaseLow' | 'followShort';
};

/** Tek bir şutun sonucu. */
export type FormShot = {
  /** 0–100 genel form puanı. */
  score: number;
  checks: FormCheck[];
};

export type FormEngine = {
  /** Kaydedilmiş videodaki her şutu analiz eder. Şut bulunamazsa boş dizi. */
  analyzeVideo(uri: string): Promise<FormShot[]>;
  /** Canlı mod: her şut algılandığında `onShot` çağrılır. Dönen fonksiyon dinlemeyi durdurur. */
  startLive(onShot: (shot: FormShot) => void): () => void;
};

export const FORM_CHECKS: FormCheckId[] = ['elbow', 'knee', 'release', 'followThrough'];

// --- Sahte motor: motor gelene kadar akışı denemek için sabit örnek sonuçlar. ---

const SAMPLES: FormShot[] = [
  {
    score: 72,
    checks: [
      { id: 'elbow', grade: 'fix', value: 104, hint: 'elbowOut' },
      { id: 'knee', grade: 'good', value: 118 },
      { id: 'release', grade: 'good', value: 0.08 },
      { id: 'followThrough', grade: 'fix', value: 0.2, hint: 'followShort' },
    ],
  },
  {
    score: 86,
    checks: [
      { id: 'elbow', grade: 'good', value: 92 },
      { id: 'knee', grade: 'good', value: 121 },
      { id: 'release', grade: 'fix', value: 0.22, hint: 'releaseLate' },
      { id: 'followThrough', grade: 'good', value: 0.6 },
    ],
  },
  {
    score: 58,
    checks: [
      { id: 'elbow', grade: 'good', value: 95 },
      { id: 'knee', grade: 'fix', value: 152, hint: 'kneeShallow' },
      { id: 'release', grade: 'unknown' },
      { id: 'followThrough', grade: 'fix', value: 0.1, hint: 'followShort' },
    ],
  },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockFormEngine: FormEngine = {
  async analyzeVideo() {
    await wait(1800);
    return SAMPLES.slice(0, 2);
  },
  startLive(onShot) {
    let i = 0;
    const id = setInterval(() => onShot(SAMPLES[i++ % SAMPLES.length]!), 6000);
    return () => clearInterval(id);
  },
};

export const formEngine: FormEngine = mockFormEngine;

export const isMockFormEngine = (formEngine as FormEngine) === mockFormEngine;
