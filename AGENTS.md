# AGENTS.md — Yapay zekâ asistanları için proje kuralları

Bu dosya Claude, GPT, Antigravity (Gemini) ve diğer kod asistanları içindir.
**Her göreve başlamadan önce bu dosyayı ve `GAME_DESIGN.md`'yi oku.**

## Proje
Mobil web oyunu "Ters Yerçekimi". Tek dokunuşla yerçekimi çevrilen sonsuz koşu oyunu.
Teknoloji: **Phaser 3.90 + TypeScript (strict) + Vite 7**. İleride Capacitor ile mobil uygulamaya paketlenecek.

## Komutlar
- `npm install` — bağımlılıklar
- `npm run dev` — geliştirme sunucusu (telefondan aynı Wi-Fi'de `http://<bilgisayar-ip>:5173`)
- `npm run typecheck` — tip kontrolü (**her değişiklikten sonra çalıştır, hata kalmamalı**)
- `npm run build` — üretim derlemesi `dist/` klasörüne

## Klasör yapısı
```
src/
  main.ts                 Phaser oyun ayarları, sahne listesi
  config.ts               TÜM sayısal ayarlar ve renkler (hız, yerçekimi, boyutlar)
  scenes/
    BootScene.ts          Görselleri üretir/yükler, sonra Menu'ye geçer
    IntroScene.ts         İlk açılıştaki gemi çakılma girişi
    MenuScene.ts          Başlangıç ekranı
    GameScene.ts          Oyun döngüsü: girdi, skor, çarpışma, ölüm
    GameOverScene.ts      Game'in üstünde açılan sonuç ekranı (çarpınca)
    LevelCompleteScene.ts Bölüm sonu ekranı (yıldız derecesi)
    MapScene.ts           Bölüm seçme: kaydırılabilir yol haritası
  objects/
    Player.ts             Robot: kendi fiziği (yerçekimi çevirme, coyote time, tampon)
    Background.ts         Paralaks arka plan ve kayan şeritler
    Gate.ts               Bölüm sonundaki çıkış kapısı
  systems/
    ObstacleSpawner.ts    Engel/yıldız üretimi, kaydırma, çarpışma kutuları (bölümde tohumlu)
    levels.ts             Bölüm listesi, kilit/ilerleme, yıldız derecesi
    endless.ts            Sonsuz modda açık bölgelerin sırası ve sıradaki bölge
  ui/
    Button.ts             Yeniden kullanılabilir düğme
  utils/
    sfx.ts                WebAudio ses efektleri + titreşim
    storage.ts            localStorage (rekor) — her zaman try/catch
```

## Kod kuralları
1. **Sihirli sayı yok.** Ayarlanabilir her değer `src/config.ts`'de durur. Kodda `460` değil `SPEED.start` yazılır.
2. **Sanal çözünürlük 720×1280.** Tüm koordinatlar buna göredir; ekran ölçeğini Phaser yapar. `window.innerWidth` kullanma.
3. **Zaman tabanlı hareket.** Hareket `dt` (saniye) ile çarpılır, kare sayısına bağlı olmaz. `dt` en fazla 0.033 ile sınırlanır.
4. **Fizik motoru yok.** Arcade/Matter Physics eklenmez; çarpışma `circleHitsRect` ile yapılır. Değiştirmek gerekirse önce sor.
5. **Her sahne/nesne kendi dosyasında**, bir dosyada bir sınıf. Dosya 250 satırı geçerse böl.
6. **Görseller anahtar ile kullanılır** (`'robot'`, `'star'`...). Şimdilik `BootScene`'de kodla üretiliyor. Gerçek resme geçerken sadece `BootScene` değişir, anahtarlar aynı kalır.
7. **Ses ve titreşim** sadece `utils/sfx.ts` üzerinden.
8. **Türkçe arayüz metinleri**, kod (değişken/fonksiyon adları) İngilizce. Yorumlar Türkçe olabilir.
9. TypeScript `strict` açık. `any` kullanma; gerekiyorsa tip tanımla.
10. Yeni npm paketi eklemeden önce sor. Phaser'ın zaten yaptığı bir iş için paket ekleme.

## Çalışma şekli
- **Küçük adımlar:** Bir istekte bir özellik. Değişiklikten sonra `npm run typecheck` çalıştır.
- **Mevcut yapıyı koru:** Çalışan kodu "temizlemek" için yeniden yazma; istenen şeyi değiştir.
- **Tasarım değişirse** `GAME_DESIGN.md`'yi güncelle (kurallar tablosu, yol haritası kutucukları).
- **Mobil önce:** Her şey dokunmatikle, tek parmakla çalışmalı. Hover'a dayanan bir şey yapma.
- **Performans:** Her karede yeni nesne oluşturma (`new` / `add.*`) yapma; ekrandan çıkanı `destroy()` et.
- Emin olmadığın bir tasarım kararında tahmin etme, sor.

## Yaygın görevler için yerler
| Görev | Dosya |
|---|---|
| Hız, yerçekimi, zorluk | `src/config.ts` |
| Bölge adı, renkleri, engel ağırlıkları | `src/config.ts` → `ZONES` |
| Yeni engel tipi | `src/systems/ObstacleSpawner.ts` (`spawn`, `draw`, `hitbox`) + `PatternId` ve bölge ağırlıkları `src/config.ts` |
| Robotun hareketi/hissi | `src/objects/Player.ts` |
| Skor, ölüm, efektler | `src/scenes/GameScene.ts` |
| Menü/sonuç ekranı | `src/scenes/MenuScene.ts`, `GameOverScene.ts`, `LevelCompleteScene.ts` |
| Bölüm uzunluğu, hızı, yıldız eşikleri | `src/config.ts` → `LEVEL` |
| Yol haritası yerleşimi | `src/config.ts` → `UI.map`, `src/scenes/MapScene.ts` |
| Yeni ses | `src/utils/sfx.ts` |
