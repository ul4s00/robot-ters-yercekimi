# AGENTS.md — Yapay zekâ asistanları için proje kuralları

Bu dosya Claude, GPT, Antigravity (Gemini) ve diğer kod asistanları içindir.
**Her göreve başlamadan önce bu dosyayı ve `GAME_DESIGN.md`'yi oku.**

## Proje
Mobil web oyunu "Ters Yerçekimi". Tek dokunuşla yerçekimi çevrilen sonsuz koşu oyunu.
Teknoloji: **Phaser 3.90 + TypeScript (strict) + Vite 7**. iOS uygulaması Capacitor 8 ile paketlenir (`ios/`, paket kimliği `co.salvastudio.tersyercekimi`).

## Komutlar
- `npm install` — bağımlılıklar
- `npm run dev` — geliştirme sunucusu (telefondan aynı Wi-Fi'de `http://<bilgisayar-ip>:5173`)
- `npm run typecheck` — tip kontrolü (**her değişiklikten sonra çalıştır, hata kalmamalı**)
- `npm run build` — üretim derlemesi `dist/` klasörüne
- `npm run ios` — derler ve iOS uygulamasına kopyalar (`npm run build && npx cap sync ios`); **iOS uygulaması kendiliğinden güncellenmez, her değişiklikten sonra çalıştır**; sonra `npx cap open ios` ile Xcode'da çalıştır (Capacitor 8, `capacitor.config.ts`, Xcode projesi `ios/`)
- Geliştirici modu: `npm run dev` açıkken adrese `?dev` ekle (ör. `?dev&level=ice-1&pattern=saw&god&box`). Seçenekler ve tuşlar README'de ve `src/systems/dev.ts` başında. Yeni mekaniği tarayıcıda bununla dene. Zorluk değişince `?dev&bot=all&react=0.18` (hepsi bitmeli) ve `react=0.3` ile ölç.

## Klasör yapısı
```
src/
  main.ts                 Phaser oyun ayarları, sahne listesi
  config/                 TÜM sayısal ayarlar ve renkler; '../config' ile içe aktarılır
    game.ts               ekran, robot, hız, engeller, güçlendirme, kombo, renkler
    zones.ts              bölgeler: ad, palet, engel ağırlıkları
    modes.ts              bölümlü ve sonsuz mod
    shop.ts               mağaza ürünleri, fiyatlar, hoş geldin yıldızı, elmas (GEMS)
    quests.ts             günlük görev havuzu ve seri ödülleri
    achievements.ts       başarım listesi, kademe eşikleri ve elmas ödülleri
    ui.ts                 arayüz yerleşimi
  scenes/
    BootScene.ts          Görselleri üretir/yükler, sonra Menu'ye geçer
    IntroScene.ts         İlk açılıştaki gemi çakılma girişi
    MenuScene.ts          Başlangıç ekranı
    GameScene.ts          Oyun döngüsü: girdi, skor, çarpışma, ölüm
    GameOverScene.ts      Game'in üstünde açılan sonuç ekranı (çarpınca)
    PauseScene.ts         Duraklatma menüsü ve 3-2-1 geri sayımı
    ShopScene.ts          Yıldız mağazası: şapka/renk al, giy, çıkar
    SettingsScene.ts      Ayarlar: ses, titreşim
    QuestsScene.ts        Görevler: günlük seri ve bugünün 3 görevi
    AchievementsScene.ts  Başarımlar: kaydırılan madalya listesi, kurdeleli bronz/gümüş/altın madalya, elmas ödülü
    LevelCompleteScene.ts Bölüm sonu ekranı (yıldız derecesi)
    MapScene.ts           Bölüm seçme: kaydırılabilir yol haritası
  objects/
    Player.ts             Robot: kendi fiziği (yerçekimi çevirme, coyote time, tampon)
    Background.ts         Paralaks arka plan ve kayan şeritler
    Gate.ts               Bölüm sonundaki çıkış kapısı
    Collapse.ts           Kaçış bölümünde yaklaşan göçük
    Ghost.ts              Bölümde en iyi koşunun hayaleti
    Effects.ts            Parçacık patlamaları
    Hat.ts                Giyilen şapka: robot görüntüsünü izler
    FlipTrail.ts          Çevirmede robotun arkasında kalan soluk iz (havuz)
    StarFlight.ts         Toplanan yıldızın sayaca uçuşu (havuz)
  systems/
    ObstacleSpawner.ts    Engel/mantar/yıldız/güçlendirme üretimi ve kaydırma (bölümde tohumlu)
    obstacleTypes.ts      Engel tipleri, hareket (testere, sarkıt), çarpışma kutuları
    obstacleArt.ts        Engel çizimleri
    Combo.ts              Yakın kaçış, kombo, tam sıra bonusu
    PowerUps.ts           Kalkan, mıknatıs, yavaşlatma
    LevelRun.ts           Bölümlü koşu: kapı, hayalet, göçük, sonuç kaydı
    pause.ts              Koşuyu duraklatan tuşlar ve arka plana geçme/odak kaybı
    shop.ts               Mağaza: ürün durumu, satın alma, giyme
    collect.ts            Koşuda yıldız ve güçlendirme toplama
    hits.ts               Engel çarpışması (kalkan engeli kırar)
    quests.ts             Günlük görevler ve seri: bugünün görevleri, ilerleme, ödül (ty-quests, ty-streak)
    QuestTracker.ts       Koşudan görev ve başarım ilerlemesi taşır
    achievements.ts       Başarım sayaçları ve ödülleri (ty-stats, ty-achievements)
    Tutorial.ts           Öğretici: ilk bölümde ağır çekim, ilk görülen şeylere ipucu
    outfit.ts             Robot dokularını giyilen renkle üretir, şapka/mağaza çizimlerini yükler
    dev.ts                Geliştirici modu: ?dev adres seçenekleri (yalnızca npm run dev)
    Bot.ts                Ölçüm botu: insan gecikmesiyle oynar, bölümleri raporlar
    DevTools.ts           Oyun içi geliştirici araçları: ölümsüzlük, kutular, tuşlar
    levels.ts             Bölüm listesi, kilit/ilerleme, yıldız derecesi
    endless.ts            Sonsuz modda açık bölgelerin sırası ve sıradaki bölge
  ui/
    Button.ts             Yeniden kullanılabilir düğme
    MenuDock.ts           Ana menüdeki ikon düğmeleri sırası (Sonsuz, Mağaza, Görevler, Sıralama)
    gem.ts                Elmas simgesi ('gem' dokusu; geçici çizim)
    panel.ts              Görevler/Başarımlar ortak paneli: çerçeve, başlık şeridi, bölüm başlığı, Tamam, ödül hapı
  utils/
    sfx.ts                WebAudio ses efektleri + titreşim
    storage.ts            localStorage (rekor, ses, titreşim, ilerleme) — her zaman try/catch
    persist.ts            Uygulamada kayıtların kalıcı kopyası (Capacitor Preferences): açılışta geri yükler, her yazmayı yansıtır
    wallet.ts             Yıldız ve elmas cüzdanı (ty-wallet, ty-gems), satın alınan/giyilen ürünler, kayıt sürümü (migrateSave)
```

## Kod kuralları
1. **Sihirli sayı yok.** Ayarlanabilir her değer `src/config/` altında durur. Kodda `460` değil `SPEED.start` yazılır.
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
| Hız, yerçekimi, zorluk | `src/config/game.ts` |
| Bölge adı, renkleri, engel ağırlıkları | `src/config/zones.ts` → `ZONES` |
| Yeni engel tipi | `PatternId` + bölge ağırlıkları (`config/zones.ts`), ölçüler (`OBSTACLE`), desen `ObstacleSpawner.spawn`, çizim `obstacleArt.ts`, hareket/çarpışma `obstacleTypes.ts` |
| Güçlendirme, kombo, kaçış göçüğü, hayalet | `config/game.ts` → `POWER`, `COMBO`, `ESCAPE`, `GHOST`; `systems/PowerUps.ts`, `Combo.ts`, `objects/Collapse.ts`, `Ghost.ts` |
| Robotun hareketi/hissi | `src/objects/Player.ts` |
| Skor, ölüm, efektler | `src/scenes/GameScene.ts` |
| Menü/sonuç ekranı | `src/scenes/MenuScene.ts`, `GameOverScene.ts`, `LevelCompleteScene.ts` |
| Bölüm uzunluğu, hızı, yıldız eşikleri | `src/config/modes.ts` → `LEVEL` |
| Yol haritası yerleşimi | `src/config/ui.ts` → `UI.map`, `src/scenes/MapScene.ts` |
| Yeni ses | `src/utils/sfx.ts` |
