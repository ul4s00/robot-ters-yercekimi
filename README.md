# Ters Yerçekimi

Tek dokunuşla oynanan mobil web oyunu: ekrana dokun, robotun yerçekimi ters dönsün; dikenlerden kaç, yıldızları topla.

**Teknoloji:** Phaser 3 · TypeScript · Vite — ileride Capacitor ile Android/iOS.

## Kurulum
Gerekli: [Node.js](https://nodejs.org) 20 veya üstü.

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` açılır.

### Telefonda test
1. Bilgisayar ve telefon **aynı Wi-Fi**'de olsun.
2. `npm run dev` çıktısındaki **Network** adresini (ör. `http://192.168.1.20:5173`) telefonda aç.
3. Kodu kaydettiğinde telefondaki oyun kendini yeniler.

## Komutlar
| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run typecheck` | TypeScript hata kontrolü |
| `npm run build` | Yayın için `dist/` klasörü üretir |
| `npm run preview` | `dist/` klasörünü yerelde çalıştırır |

## Kontroller
- **Dokun / tıkla / Boşluk:** yerçekimini çevir

## Geliştirici modu
Yalnızca `npm run dev` ile çalışır; yayın derlemesinde hiç yoktur. Adrese `?dev` ve istediğin seçenekleri ekle:

| Seçenek | Ne yapar |
|---|---|
| `level=crystal-3` | Menüyü atlayıp bu bölümü başlatır (kilitli olsa da) |
| `endless` | Menüyü atlayıp sonsuz modu başlatır |
| `pattern=saw,bouncer` | Yalnızca bu engel desenleri gelir |
| `god` | Ölümsüz başlar |
| `box` | Çarpışma kutularını gösterir |
| `speed=0.5` | Hız çarpanı |
| `power=shield,magnet` | Bu güçlendirmelerle başlar |
| `bot` | Ölçüm botu bu bölümü oynar |
| `bot=all` | Bot bütün bölümleri sırayla oynar; sonunda konsolda tablo (`window.botReport`) |
| `react=0.3` | Botun tepki gecikmesi (s): 0.18 iyi, 0.3 ortalama, 0.45 yeni başlayan oyuncu |
| `turbo=3` | Bot karede kaç adım oynar (hızlandırma) |

Örnek: `http://localhost:5173/?dev&level=ice-1&pattern=stalactite&god&box`

Desenler: `spikes`, `pillar`, `doubleSpike`, `crystal`, `crystalGate`, `saw`, `bouncer`, `stalactite`, `icicles`.
Bölümler: `sand`, `crystal`, `mushroom`, `ice` + `-1` … `-5`.

Denge ölçümü: `?dev&bot=all&react=0.3` → her bölüm için bitti/öldü, nerede ve neye çarptı, yıldız, çevirme sayısı.

Klavye: **G** ölümsüzlük · **B** kutular · **1/2/3** kalkan/mıknatıs/yavaşlatma · **N** kapının önüne atla · **K** turu bitir · **+ / -** hız.
Ölümsüzlük, atlama, hız, desen ya da güç kullanılan turda bölüm sonucu, hayalet ve rekor **kaydedilmez**.

## Belgeler
- [`GAME_DESIGN.md`](GAME_DESIGN.md) — oyunun kuralları ve yol haritası
- [`AGENTS.md`](AGENTS.md) — kod kuralları (Claude, GPT, Antigravity için ortak)

## Yapay zekâ ile geliştirme ipuçları
- Asistana her seferinde **tek bir özellik** iste.
- İsteğe şunu ekle: *"Önce AGENTS.md ve GAME_DESIGN.md'yi oku."*
- Çalışan her adımdan sonra **commit at**. Bir şey bozulursa: `git restore .` (henüz commit'lenmemiş değişiklikleri geri alır).
- Ayar denemeleri (hız, zıplama hissi) için sadece `src/config/` altındaki dosyaları değiştir.

## Mobil uygulamaya geçiş (ileride)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Ters Yerçekimi" com.example.tersyercekimi --web-dir dist
npm run build && npx cap add android && npx cap open android
```
`com.example.tersyercekimi` yerine kendi paket adını yaz.

## Yayın (salvastudio.co/tersyercekimi/)
Oyun, `ul4s00/salvastudio` deposunun (GitHub Pages, `main`) içinde `tersyercekimi/` klasöründen yayınlanır.
1. `npm run build`
2. `dist/` içindekileri salvastudio deposundaki `tersyercekimi/` klasörüne kopyala (eskisinin yerine).
3. salvastudio'da commit + push → birkaç dakika içinde https://salvastudio.co/tersyercekimi/ güncellenir.

Yeni sürümde `public/sw.js` içindeki `CACHE` adını artırmak (ör. `ty-v2`) eski önbelleği temizler.
PWA: `public/manifest.webmanifest`, simgeler `public/icons/`, paylaşım görseli `public/og.jpg` (kaynakları `designs/approved/app/`).

## iOS uygulaması (Capacitor)
- Paket kimliği `co.salvastudio.tersyercekimi`, yalnızca iPhone, dikey, tam ekran. Ayarlar `capacitor.config.ts` ve `ios/App/App/Info.plist`.
- Güncel oyunu uygulamaya almak: `npm run ios`, ardından Xcode'da ▶ (Xcode açık değilse `npx cap open ios`). Uygulama kendiliğinden güncellenmez.
- Capacitor 8 kullanılıyor (9, Node 24 istiyor).
- Font: Rubik `@fontsource/rubik` paketinden uygulamaya gömülü (internet gerekmez).
- Titreşim: uygulamada `@capacitor/haptics` (iOS web titreşimini desteklemez), tarayıcıda `navigator.vibrate` — ikisi de `utils/sfx.ts` içinde.
- Kayıt: oyun localStorage'dan okur; uygulamada her yazma `@capacitor/preferences`'a da yansır ve açılışta eksikler geri yüklenir (`utils/persist.ts`). Yeni kayıt anahtarı `ty-` ile başlamalı.
- Simge `ios/App/App/Assets.xcassets/AppIcon.appiconset` (1024, saydamlıksız); açılış ekranı `Splash.imageset` + `LaunchScreen.storyboard`.
