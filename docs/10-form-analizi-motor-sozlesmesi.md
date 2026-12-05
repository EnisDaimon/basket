# Form Analizi: Motor Sözleşmesi

Bu belge, görüntü işleme motoru projesinin şut formu analizi için uygulamaya ne teslim etmesi gerektiğini tanımlar. Uygulama tarafı hazır. Motor gelene kadar uygulama sahte sonuçlarla çalışıyor.

## Uygulamadaki karşılığı

- Sözleşme: `src/features/form/form-engine.ts`. Motor, bu dosyadaki `FormEngine` arayüzünü uygulamalı ve dosyadaki `formEngine` değişkeni onu döndürmeli. Ekranlar başka bir değişiklik gerektirmez.
- Ekranlar: `src/app/form/` (giriş, çekim, sonuç). İdman › Şut › Form analizi kartından açılır.

## Arayüz

```ts
type FormEngine = {
  analyzeVideo(uri: string): Promise<FormShot[]>;
  startLive(onShot: (shot: FormShot) => void): () => void;
};

type FormShot = { score: number; checks: FormCheck[] }; // score: 0–100

type FormCheck = {
  id: 'elbow' | 'knee' | 'release' | 'followThrough';
  grade: 'good' | 'fix' | 'unknown';
  value?: number;
  hint?: 'elbowOut' | 'elbowAngle' | 'kneeShallow' | 'releaseLate' | 'releaseLow' | 'followShort';
};
```

- `analyzeVideo`: Uygulama 5 saniyelik, sessiz, arka kamerayla çekilmiş bir video kaydeder ve dosya yolunu (`file://…`) verir. Motor videodaki her şut için bir `FormShot` döndürür. Şut bulamazsa boş dizi döndürür.
- `startLive`: Canlı modda her şut algılandığında `onShot` çağrılır. Dönen fonksiyon dinlemeyi durdurur.
- Her şutta dört kısmın dördü de dönmeli. Ölçülemeyen kısım `grade: 'unknown'` olur.
- `hint`, `grade: 'fix'` olduğunda neyin düzeltileceğini seçer. Uygulama her `hint` için hazır bir Türkçe öneri metni gösterir. Yeni bir `hint` gerekirse uygulamaya metni de eklenmeli.

## Ölçülecek kısımlar

| Kısım | `id` | Ne ölçülür | `value` birimi | Olası `hint` |
|---|---|---|---|---|
| Dirsek | `elbow` | Atış anında dirsek açısı ve dirseğin potaya hizası | derece | `elbowOut`, `elbowAngle` |
| Diz | `knee` | Şut öncesi en derin diz bükülmesi | derece | `kneeShallow` |
| Bırakma | `release` | Bırakma yüksekliği ve diz açılmasıyla zamanlaması | saniye (diz açılması ile bırakma arası) | `releaseLate`, `releaseLow` |
| Bitiriş | `followThrough` | Bilek kırılması ve kolun bırakmadan sonra havada kalma süresi | saniye | `followShort` |

Eşikler (hangi değerin `good`, hangisinin `fix` olduğu) ve `score` hesabı motorun kararıdır.

## Koşullar

- Platform: iOS ve Android birlikte.
- Bütün işlem cihazda yapılır. Görüntü ve poz noktaları telefondan çıkmaz, sunucuya gönderilmez. Poz noktalarının KVKK açısından durumu docs/06'da açık soru olarak duruyor.
- Çekim kurulumu, uygulamanın kullanıcıya gösterdiği ipuçlarıyla aynı varsayılmalı: telefon oyuncunun yanında, 3–4 m uzakta, bel hizasında; bütün vücut kadrajda; şut atan kol kameraya dönük.
- Kullanılan modellerin lisansı ticari kullanıma uygun olmalı (Apache-2.0, MIT ya da platformun kendi aracı: Apple Vision, ML Kit). AGPL/GPL modeller kullanılamaz.

## Canlı mod için not

Uygulamadaki çekim ekranı şu an `expo-camera` ile önizleme gösteriyor. `expo-camera` kare kare görüntü vermediği için gerçek canlı analizde kamerayı motorun kendi kamera katmanı (ör. VisionCamera kare işleyicisi) açmalı. Motor teslim edilirken canlı çekim ekranının bu katmana geçirilmesi gerekecek; video modu `expo-camera` ile kalabilir.
