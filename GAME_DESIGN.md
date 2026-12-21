# Ters Yerçekimi — Oyun Tasarım Belgesi

> Bu belge oyunun "ne" olduğunu anlatır. Kod kuralları için `AGENTS.md`'ye bak.
> Bir özellik eklemeden önce burayı oku; tasarım değişirse burayı güncelle.

## Tek cümle
Ekrana dokunarak yerçekimini ters çeviren küçük bir robotla, düşen yıldız parçalarını toplayıp bozulan gemisini onardığın, tek parmakla oynanan bölümlü ve sonsuz koşu oyunu.

## Hedef
- **Platform:** Mobil web (dikey, 9:16). Sonra Capacitor ile Android, ardından iOS.
- **Oturum süresi:** 30 sn – 2 dk. "Bir tur daha" hissi her şeyden önemli.
- **Kitle:** Herkes. Öğrenmesi 3 saniye sürmeli.
- **Ton:** Sevimli. Ama yeri geldiğinde (kaçış bölümleri, yüksek hız) gergin ve hızlı.

## Hikâye — "Yıldız Avcısı"
Küçük robotun gemisi yere çakılır; gemiyi çalıştıran yıldız parçaları yerin altındaki mağaralara dağılır. Robot yerçekimini ters çevirebilen botlarıyla mağaraları aşıp parçaları toplar ve gemisini parça parça onarır. Kumora’da motoru tamir edince komşu gezegenlere uçabilir. Buzora’da son parçayı alınca eve doğru yola çıkar.

Hikâye ara sahneyle değil, şu üç yolla anlatılır:
1. **Harita ve bölge adları** — İlk adada enkaz, her beşinci adada bir gemi parçası görünür. Bölgeye girerken ekranda büyük başlık ("KRİSTAL MAĞARA").
2. **Gemi onarım ekranı (menüde, planlanan)** — Her bölge bitince gemiye bir parça takılır (motor, kanat, anten, kokpit). Oyuncu ilerlemesini burada görür.
3. **Kısa metinler (planlanan)** — Bölge başında ve sonunda 1–2 satırlık sevimli konuşma balonu (ör. "Burası çok parlak... gözlüklerim nerede?"). Tek dokunuşla geçilir, oynanışı durdurmaz.

## Modlar
### Bölümlü mod (ana ilerleme)
- Oyun **bölgelerden**, her bölge **5 kısa bölümden** oluşur.
- Bölüm 30–60 sn sürer, sonunda **çıkış kapısı** vardır.
- Bölüm, sabit bir desen dizisidir: her denemede aynıdır, böylece öğrenilebilir.
- Çarpınca **bölüm başından** yeniden başlanır (kontrol noktası yok).
- Bölüm sonunda toplanan yıldız oranına göre **1–3 yıldız derecesi** verilir.
- Her bölgenin **5. bölümü "kaçış" bölümüdür:** daha hızlı, arkadan çöken mağara, gergin ses. Bitince gemiye bir parça takılır ve bölge tamamlanır.
- Bölümler sırayla açılır: bir bölümü bitirmek sonrakini açar.
- **Derece:** Bölümde çıkan yıldızların en az %50'si = 1, %80'i = 2, hepsi = 3 yıldız. Bölüm 0 yıldızla da bitirilebilir ve sonrakini açar. (`LEVEL.starThresholds`)
- **Uzunluk ve hız:** 1. bölüm ~28 sn, 4. bölüm ~40 sn; her bölge bir öncekinden biraz hızlı başlar (`LEVEL.shape`, `LEVEL.zoneSpeedBonus`).
- **Zorluk eğrisi:** Bölgenin 1. bölümü yeni engeli öğretir: bölgenin `intro` karışımı ve %30 daha geniş aralıklar. 2. bölüm %10 geniş, sonrası tam karışım, kaçış bölümü %10 daha sık.
- **Denge hedefi (bot ölçümü, `?dev&bot=all`):** İyi oyuncu (0.18 sn tepki) 20 bölümün hepsini, ortalama oyuncu (0.3 sn) neredeyse hepsini bitirir; yeni başlayan (0.45 sn) her bölgenin 1. bölümünü bitirir, sonrakilerde zorlanır. Son ölçüm: 20/20 · 19/20 · 9/20.
- **Kaçış bölümü:** Daha hızlı; soldan kırmızı kenarlı bir göçük yaklaşır, ekran hafifçe titrer, toz düşer, alçak bir gürültü duyulur. Her yıldız göçüğü biraz geri iter; robota yetişirse tur biter (`ESCAPE`).
- **Hayalet:** Bölümde en iyi koşunun yarı saydam kopyası robotla birlikte koşar. İlk bitirişte ya da yeni en iyi skorda kaydedilir (`GHOST`).
- **Çıkış kapısı:** Tavandan zemine turkuaz ışık perdesi; önündeki son mesafe engelsizdir.
- **Gezegenler** — “Oyna” dört gezegeni ve toplam yıldız sayısını gösterir. Gemi sıradaki bölümün gezegeninin üzerinde süzülür. Gezegenlerin arasında ikişer küçük adacık vardır. Bunlar komşu gezegenlerin renklerini taşıyan yol işaretleridir. Açık bir gezegene dokunmak o gezegenin beş adasına yakınlaştırır.
- **Adalar** — Her ada bir bölümdür. Turkuaz kesikli yol açık bölümleri bağlar. Robot üçüncü adada baş aşağı durur. Bölüm dereceleri en iyi kayıttan gelir. Gezegen başına 15, toplamda 60 yıldız kazanılabilir. Adadan ya da robotun üzerinden oynanabilir. Geri oku gezegenlere, oradan ana menüye döner.
- **Geçişler** — “Sonraki” ve “Harita” robotu sıradaki adaya sıçratır; yeni bölüm kendiliğinden başlamaz, oyuncu adaya dokununca başlar. Kaçıştan sonra gemi sonraki gezegene uçar ve bölge haritası açılır. Buzora’nın sonunda “Kalkış” ile gemi havalanır ve gezegen seçimi açılır. “Harita” ile doğrudan Buzora’ya dönülür. Geçişler dokunarak atlanabilir. Hareketi azaltma tercihi açıksa süzülme, yakınlaşma, sıçrama ve uçuş atlanır.
- **Harita ayarları** — Yerleşim ve süreler `src/config/map.ts` içinde tutulur. `PlanetScene` gezegenleri, `MapScene` seçilen bölgenin adalarını gösterir. Gezegen ve ada çizimleri `public/ui/` içindeki SVG dosyalarından yüklenir.

### Sonsuz mod
- Bölümlü modda **tamamlanan bölgeler** sonsuz modda da çıkmaya başlar.
- Sonsuz mod açılan bölgeler arasında sırayla akar: Kum Mağarası her zaman açık, diğerleri bölümlü modda bitirilince eklenir. Her bölge 1000 puanlık mesafe sürer (`ENDLESS.zoneLength`). Son açık bölgeden sonra başa döner ve hız artmaya devam eder.
- Yeni bölgeye girerken koridorda büyük başlık belirir, renkler ve engel havuzu değişir (renkler şimdilik anında değişiyor).
- Her bölgede o bölgenin engel havuzundan rastgele desenler gelir.
- Rekor tarayıcıda saklanır.

## Bölgeler (taslak)
Her bölge kendi renk paletini ve **bir yeni engel** getirir. Önceki bölgelerin engelleri de çıkmaya devam eder.

| Gezegen | Bölge | Arka plan / yüzey | Yeni engel | Gemi parçası |
|---|---|---|---|---|
| Kumora | Kum Mağarası | turkuaz mağara / altın renkli kumtaşı | Diken sırası, sütun, çift diken | Motor |
| Kristalya | Kristal Mağara | koyu mor / lila | Yüzen kristal blok, kristal geçit | Kanat |
| Mantaros | Mantar Ormanı | koyu yeşil / pembe-mor | Hareketli testere, zıplatan mantar | Anten |
| Buzora | Buz Çekirdeği | lacivert / buz mavisi | Düşen sarkıt, buz sarkıtı sırası | Kokpit |

Renkler ve engel ağırlıkları `src/config/zones.ts` → `ZONES` içinde (2–4'ün renkleri taslak). **Kırmızı (tehlike) ve sarı (toplanabilir) hiçbir bölgede değişmez.**

## Çekirdek döngü
1. Robot sağa doğru otomatik koşar (dünya sola kayar).
2. Dokun → yerçekimi döner, robot karşı yüzeye uçar.
3. Engellerden kaç, yıldız topla.
4. Bölümlü mod: kapıya ulaş → yıldız derecesi → **Sonraki** (haritada sıradaki ada; dokununca başlar). Çarparsan → **Tekrar**.
5. Sonsuz mod: çarpınca oyun biter → skor → **Tekrar**.

## Kurallar (şu anki hali)
| Konu | Değer | Nerede |
|---|---|---|
| Sanal ekran | 720×1280 | `src/config/game.ts` |
| Koridor | y=240 (tavan) – y=1040 (zemin) | `CEIL_Y`, `FLOOR_Y` |
| Yakut sütun | Gövde 68 px genişliğinde, 280–420 px yüksekliğindedir. Yalnızca gövdenin dikdörtgeni çarpışmaya girer. | `SPAWN`, `SCENERY.rubyPillar`, `public/ui/run/rubyPillars.svg` |
| Hız | 460 → 940 px/s, mesafeyle artar | `SPEED` |
| Çevirme | Yüzeydeyken her zaman; havada **1 ek çevirme** (yüzeye değince yenilenir, turkuaz kıvılcım + ince ses). 0.08 sn coyote time, 0.14 sn tampon | `PLAYER` |
| Skor | Her 20 px = 1 puan, yıldız = +10, yakın kaçış = 10 × kombo, tam sıra = +15 | `SCORE`, `COMBO` |
| Rekor | Tarayıcıda saklanır (localStorage) | `src/utils/storage.ts` |
| Sonuç tepkileri | Robot giriş hareketini bir kez yapar. Normal bölüm zaferinde yalnızca sevinç zıplaması tekrarlanır. Diğer tepkiler son pozda kalır. | `src/config/results.ts`, `src/ui/resultPilot.ts` |
| Bölüm haritası | 4 gezegen × 5 ada, üçüncü ada ters | `src/config/map.ts` |
| Ses | Menüdeki Ayarlar'dan (sağ üstteki dişli) açılıp kapatılır. Tercih tarayıcıda saklanır. | `src/utils/sfx.ts`, `src/utils/storage.ts` |
| Titreşim | Varsayılan açık; Ayarlar'dan kapatılır. Kapatılınca hiçbir yerde titreşmez. Tercih tarayıcıda saklanır. | `src/utils/sfx.ts`, `src/utils/storage.ts` |
| Ayarlar alt bilgisi | Altta "Gizlilik politikası" bağlantısı (uygulamada Safari'de açılır) ve sürüm numarası. | `src/scenes/SettingsScene.ts`, `src/config/app.ts` |
| Yıldız cüzdanı | Bölümde ya da sonsuz modda toplanan her yıldız koşu bitince cüzdana eklenir. Geliştirici hilesiyle oynanan koşu eklenmez. İlk açılışta (kayıt sürümü 0→1) bitirilmiş her bölüm için 10 hoş geldin yıldızı verilir. | `src/utils/wallet.ts`, `SHOP.welcomePerLevel` |
| Mağaza | Menüdeki "Mağaza" bağlantısıyla açılır. Yıldızla şapka ve gövde rengi alınır; "Kendi rengi" kartı robotu ilk rengine döndürür; yalnızca görünüm değişir. Şapka robotun üstüne takılır (koşarken kaskla iner-kalkar, tavanda robotla döner). Renk, robot SVG'lerindeki boya kodları değiştirilip yeniden yüklenerek uygulanır. Her türden bir ürün giyilir, giyili ürüne dokununca çıkar. Mantar şapka ve buz tacı bedavadır ama Mantaros / Buzora bitmeden alınamaz. Fiyatlar 30–400 yıldız. Nadir ürünler elmasla alınır (şimdilik "Altın" renk, 8 elmas). Mağazanın sağında elmas bakiyesi ve "1 elmas → 20 yıldız" çevirme düğmesi var. | `src/config/shop.ts`, `src/systems/shop.ts`, `src/systems/outfit.ts`, `src/objects/Hat.ts`, `src/scenes/ShopScene.ts` |
| Sonsuz modda devam | Çarpınca sonuç ekranında "Devam · 25" çıkar (cüzdanda yeterli yıldız varsa). Robot aynı yerden sürer, önündeki 700 px temizlenir, 2 sn korunur. Koşu başına bir kez. Yıldız yetmezse altta kaç yıldız gerektiği yazar. | `CONTINUE` (`config/game.ts`), `GameScene.revive`, `GameOverScene` |
| Öğretici | Hiç bölüm bitirmemiş oyuncu "Oyna"ya basınca doğrudan 1. bölüme girer. 1. bölüm bitirilene kadar: robotun yüzeyindeki engel yaklaşınca oyun yavaşlar, iyice yaklaşınca durur ve "Dokun, yerçekimini çevir!" der; dokununca "Harika!". İlk 2 engelden sonra "Havadayken bir kez daha dokunabilirsin" ipucu gelir. | `src/systems/Tutorial.ts`, `TUTORIAL` |
| Tanıtım ipuçları | Her modda diken, yıldız, kristal blok, testere, sarkıt, mantar ve güçlendirmeler ilk ekrana girdiklerinde bir kez kısa bir ipucuyla tanıtılır. Gösterilenler kaydedilir. | `Tutorial.ts` → `TIPS`, `ty-tips` |
| Duraklatma | Sağ üstteki düğme, ESC/P tuşu, uygulamanın arka plana geçmesi ya da odağın kaybolması koşuyu durdurur. Menüde Devam, Baştan başla, Harita (sonsuz modda Ana menü). Devam'da 3-2-1 sayılır (0,5 sn arayla). Geri sayımda uygulama arka plana geçerse menü geri gelir. Ölünce, kapıdan geçerken ve ölçüm botunda duraklatılmaz. | `src/scenes/PauseScene.ts`, `src/systems/pause.ts`, `UI.pause` |

### Engeller
- **Diken sırası** zeminde ya da tavanda 1–3 birim genişliğinde kırmızı bir kristal kümesidir. Üç sivri ucun ortak çarpışma kutusu çizimden biraz küçüktür.
- **Sütun** zeminden ya da tavandan çıkar ve karşı tarafa geçmeyi zorlar. Kırmızı yakutun dibinde Kumora’da kumtaşı parçaları, Kristalya’da mor kristaller, Mantaros’ta sarmaşık ve küçük mantarlar bulunur. Buzora’da kenarları buzla, ucu karla kaplıdır. Sonsuz modda bölge değişince görünen sütunlar da yeni bölgenin görünümünü alır.
- **Çift diken:** Önce bir tarafta, kısa süre sonra diğer tarafta — zamanlama testi.
- **Yüzen kristal blok:** Koridorun ortasında asılı; yanından geçerken çevrilemez (konum kararı).
- **Kristal geçit:** Bir yüzeyde kristal, hemen ardından karşı yüzeyde; arada çevirmek gerekir.
- **Testere:** Rayında yukarı-aşağı gidip gelir, bütün koridoru tarar (zamanlama).
- **Zıplatan mantar (pembe, tehlike değil):** Üstünden geçen robotun yerçekimini çevirir. Karşı yüzeyde diken bekler: mantardan kaçın ya da havada geri çevir. Yıldızlar dikenlerin karşısında, mantar tarafında: havada geri çevirenin ödülü.
- **Düşen sarkıt:** Robot yaklaşınca titrer, karşı yüzeye düşer ve orada kısa diken olarak kalır (tepki). Güvenli taraf sarkıtın asıldığı taraf; yıldızlar da orada.
- **Buz sarkıtı sırası:** 4–6 dikenlik uzun sıra.
- Ölçüler ve hızlar `src/config/game.ts` → `OBSTACLE`.
- Engeller %70 ihtimalle bir öncekinin karşı tarafına gelir: çevir-çevir ritmi (`SPAWN.alternate`).
- Yıldızlar genelde engelin **karşı** tarafında 3'lü sıra halinde çıkar (doğru tarafı ödüllendirir).

## Mekanikler
- **Yakın kaçış + kombo:** Engelin 26 px yakınından sıyrılınca "Yakın! +10" ve artan çarpan (en çok x5); 2.5 sn içinde yenisi gelmezse sıfırlanır.
- **Tam sıra:** 3'lü yıldız sırasının hepsini toplayınca "Tam sıra! +15".
- **Güçlendirmeler (iki modda da, mavi kabarcık):** Kalkan bir çarpmayı affeder ve engeli kırar; mıknatıs 8 sn yakındaki yıldızları çeker; yavaşlatma 4.5 sn hızı %60'a indirir. Etkin olanlar tavan şeridinin altında simge olarak görünür, bitmeden yanıp söner (`POWER`).

## Oynanış eklemeleri (planlanan)
- **Devam hakkı (sonsuz mod):** Yıldız harcayarak kaldığın yerden devam (tur başına 1 kez).
- **Turluk görevler:** "Bu turda 3 yakın kaçış yap" gibi.

## His ("juice") listesi
- [x] Çevirmede parçacık + ses
- [x] Yere inişte ezilme animasyonu
- [x] Ölümde patlama, ekran sarsıntısı, titreşim
- [x] Paralaks arka plan
- [x] Kumora koşu ekranı, kaya kemeri, kayar kumtaşı yüzeyler ve kırmızı kristal kümeleri
- [x] Dört gezegene özgü yakut sütunlar, zeminde ve tavanda
- [x] Yakın kaçışta ("near miss") bonus ve efekt
- [ ] Bölgeye göre arka plan renginin değişmesi (yumuşak geçiş)
- [x] Koşarken sırayla basan botlar, kolların karşılıklı salınımı ve sallanan anten
- [x] Sonuç ekranlarında altı robot tepkisi ve hareketi azaltma desteği
- [x] Robotun göz kırpması (2–5 sn'de bir, gözleri kapalı doku: `robotBlink`, `robotRunBlink`)
- [x] Çevirmede 180° takla (hep ileri döner) + kısa soluk iz (`objects/FlipTrail.ts`)
- [ ] Mağara ışığı: kenar karartma + robotun far ışığı, parlayan kristaller
- [ ] Hız çizgileri ve hafif kamera yakınlaşması (yüksek hızda)
- [x] Yıldız toplayınca sayaca uçması, sayaç simgesi büyüyüp söner (`objects/StarFlight.ts`)
- [ ] Ölümde robotun vida/parçalara ayrılması
- [ ] Müzik (kaçış bölümlerinde daha hızlı)
- [x] Açılışta gemi çakılma girişi ve menünün kısa girişi

## Yol haritası
### v0.2 — Bölge ve bölüm altyapısı
- [x] Sonsuz mod arayüzü (ana menü, ses düğmesi, oyun göstergeleri, tur sonucu)
- [x] Bölge verisi: ad, palet, engel havuzu (`ZONES`, `src/config/zones.ts`)
- [x] Bölüm verisi: tohumlu desen dizisi + uzunluk + çıkış kapısı
- [x] Bölüm sonu ekranı (0–3 yıldız derecesi, Sonraki / Tekrar / Harita)
- [x] Gezegen seçimi, 20 bölüm adası ve ilerleme kaydı (localStorage)
- [x] Gezegenlere yakınlaşma, ada sıçrayışı ve gezegenler arası uçuş
- [x] Menü: Oyna (harita) / Sonsuz mod
- [x] Sonsuz modun açılan bölgeler arasında akması
- [x] Bölge geçiş başlığı (palet şimdilik anında değişiyor, yumuşak geçiş sonra)
- [x] Oyun içi ilerleme göstergesi (kapıya kalan / sıradaki bölge)
- [x] Duraklatma: kendiliğinden durma, menü, 3-2-1 ile devam
- [x] Sağ üstte durdurma düğmesi
- [ ] Android geri tuşu (Capacitor adımında)
- [x] Ayarlar ekranı: ses ve titreşim (menüde sağ üstteki dişli; dişli simgesi geçici, Codex simgesi gelecek)
- [x] Öğretici: yeni oyuncu doğrudan 1. bölüme; ilk engellerde durup dokunmayı bekler; tanıtım ipuçları
- [ ] Öğretici görselleri (parmak animasyonu, zıplama oku, tehlike halkası; Codex promptu hazır, limit nedeniyle beklemede)

### v0.3 — İçerik ve his
- [x] Havada ikinci çevirme
- [x] Yeni engeller: yüzen kristal blok, kristal geçit
- [x] Yeni engeller: hareketli testere, zıplatan mantar
- [x] Yeni engeller: düşen sarkıt, buz sarkıtı sırası
- [x] Zorluk eğrisi: bölgenin 1. bölümü yeni engeli öğretir
- [x] Kaçış bölümünde yaklaşan göçük
- [x] Bölümlerde hayalet (en iyi koşu)
- [ ] Sonraki bölgeler için engeller: yanıp sönen lazer kapı, yerçekimi alanı, daralan koridor
- [x] Bölge 1–2'nin bölümleri: her bölgede 5 bölüm, sonuncusu kaçış (10–12'ye çıkarma v0.5'te)
- [x] Yakın kaçış + kombo, tam sıra bonusu
- [x] Hıza bağlı koşu animasyonu
- [x] Takla ve kısa iz

### v0.4 — Hikâye ve tekrar oynatma
- [ ] Gemi onarım ekranı (menüde)
- [ ] Bölge başı/sonu kısa metinler
- [x] Yıldızlar kalıcı para birimi olsun (toplam yıldız)
- [x] Yıldız cüzdanı: iki modda toplanan yıldızlar birikir (geliştirici hilesiyle oynanan koşu hariç); kayıt sürümü ve hoş geldin yıldızı
- [x] Mağaza mantığı: satın alma, giyme/çıkarma, bölgeyle açılan ürünler
- [x] Mağaza ekranı (menüdeki yıldız bakiyesinden açılır)
- [x] Sonsuz modda yıldızla devam (koşu başına bir kez)
- [x] Mağaza tasarımı (Codex), şapka ve renk çizimleri; robot şapkayı ve rengi oyunda, menüde ve mağazada giyer
- [ ] Sonuç ekranı animasyonları, giriş sahnesi ve hayalet de giyilen ürünleri göstersin
- [x] Güçlendirmeler (kalkan, mıknatıs, yavaşlatma)
- [x] Günlük görevler (v0.5'te yapıldı)
- [x] Bölge 3–4'ün bölümleri: her bölgede 5 bölüm (toplam 20)

### v0.5 — Geri dönme sebepleri ve içerik (karar: 21.12.2026)
- [x] Ana menü düzeni A: büyük "Oyna", altında eşit ikon düğmeleri (Sonsuz, Mağaza, Görevler, Başarımlar); ayarlar sağ üstte. Hazır olmayan düğme soluk görünür, dokununca "Yakında" der. Sonsuz ve Görevler simgeleri geçici çizim (`src/ui/MenuDock.ts`, `UI.menu.dock*`)
- [x] Günlük görevler: her gün 3 görev (kolay/orta/zor, tarihle seçilir, herkese aynı), yıldız ödülü; menüde sarı nokta alınacak ödülü gösterir (`config/quests.ts`, `systems/quests.ts`, `QuestsScene`)
- [x] Günlük seri: art arda girilen günlerde 5→60 yıldız; bir gün kaçarsa 1. güne döner, 7. günden sonra başa sarar. Gün rozetleri Codex çizimi (`public/ui/streak/`: gelmemiş, bugün, alınmış, 7. gün)
- [ ] 7. gün özel ödülü (seriye özel şapka; çizim gerekiyor)
- [x] Elmas (ikinci para): zor görevler +2 elmas verir; nadir ürün (Altın renk, 8), yıldıza çevirme (1 → 20) ve seriyi kurtarma (3) için harcanır. Bakiye menüde ve mağazada. Simge geçici çizim (`src/ui/gem.ts`, `GEMS`)
- [ ] Elmas: gerçek simge çizimi (Codex) ve daha fazla nadir ürün
- [ ] Elmas: gerçek parayla satın alma (App Store uygulama içi satın alma; Capacitor eklentisi gerekir)
- [x] Açılış ekranı (Codex): iOS açılış resmi ve yükleme ekranı aynı kompozisyon (robot + logo); yüklenirken altında sarı ilerleme çubuğu (`public/ui/loading/`, `index.html` #splash, `Splash.imageset`, `BootScene`)
- [x] Başarımlar: 11 başarım (ilerleme, beceri, biriktirme, koleksiyon), her birinde bronz/gümüş/altın; kademeler 1/2/4 elmas verir. Menüde Sıralama'nın yerinde kupa düğmesi, alınacak ödül varsa sarı nokta (`config/achievements.ts`, `systems/achievements.ts`, `AchievementsScene`). 
- [x] Görevler ve Başarımlar ekranları (Codex tasarımı): mağara üstünde kenarlıklı panel, başlık şeridi, seri kutusu, görev kartları; başarımlar kaydırılan liste ve kurdeleli madalyalar (`src/ui/panel.ts`, `public/ui/panel/head.svg`, `designs/approved/ekranlar/`)
- [ ] Başarımları Game Center başarımlarına bağla
- [ ] Game Center: sonsuz rekor, toplam yıldız ve günün koşusu sıralamaları (iOS)
- [ ] Kendi sunucumuzla sıralama (web + iOS ortak; takma ad, hile önlemi, gizlilik metni)
- [ ] Günün koşusu: herkese aynı tohum, tek deneme, ayrı sıralama
- [ ] Haftalık etkinlik: çift yıldız bölgesi / haftaya özel şapka
- [x] Başarımlar: kalıcı hedefler, elmas verir (kıyafet ödülü bir sonraki maddede)
- [ ] Görev ve başarım ödülü nadir kıyafetler / setler
- [ ] Hayalet yarışı: arkadaşın ya da sıralamadaki birinin hayaletine karşı
- [ ] Paylaşım kartı (skor görseli)
- [ ] İsteğe bağlı hatırlatma bildirimi
- [ ] Her gezegende 10–12 bölüm
- [ ] Animasyonlu hikâye (gemi kazası → yıldızları toplama → gemiyi onarma; bölge başı/sonu sahneleri)
- [ ] Aylık içerik güncellemesi: yeni gezegen ya da bölüm paketi

### v0.6 — Yayın hazırlığı
- [x] Teknik engeller: iOS `arm64`, gizlilik bildirimi (`PrivacyInfo.xcprivacy`: takip yok, veri toplanmaz), sürüm 1.0.0 (`package.json` → Ayarlar'da görünür), uygulamada çevrimdışı önbellek kapalı
- [x] Gizlilik politikası sayfası (`public/gizlilik.html` → salvastudio.co/tersyercekimi/gizlilik.html); Ayarlar'ın altında bağlantı (`APP.privacyUrl`, `src/config/app.ts`)
- [x] Gizlilik sayfasına iletişim e-postası (şimdilik kişisel Gmail; değiştirmek için `public/gizlilik.html` içindeki iki yer)
- [ ] Gizlilik sayfasını web'de yayınlama (web sürümüyle birlikte)
- [ ] Gerçek cihazda performans (eski iPhone'da 60 FPS)
- [ ] App Store sayfası: ekran görüntüleri, açıklama, anahtar kelimeler, yaş derecesi, destek adresi
- [ ] TestFlight: iç test, sonra dış test
- [ ] Gerçek çizimler ve ses dosyaları, müzik
- [x] PWA (ana ekrana ekle, çevrimdışı)
- [x] Web sürümü: salvastudio.co/tersyercekimi/
- [ ] itch.io'da web sürümü
- [ ] Capacitor ile Android paketi → Google Play (kapalı test)

### Sonra — Para kazanma (karar verilmedi)
- Ödüllü reklam: "Reklam izle, kaldığın yerden devam et" (tur başına 1 kez)
- Reklam kaldırma satın alımı
- Kostüm paketleri

## Görsel stil
- Kumora’da tavan ve zemin, altın kenarlı ince kumtaşı şeritleridir. Turkuaz mağarada hilal bir kaya kemerinin içinden görünür. Öndeki iki kaya katmanı farklı hızlarda kayar. Robot yüzeyde koşarken arkasında kısa bir toz izi bırakır. Hareketi azaltma tercihi açıksa toz görünmez. Çizimler `public/ui/run/`, ayarlar `src/config/scenery.ts` içindedir.
- Koşu ekranında robot 120×144 piksel çizilir. Botlar zemine ve tavana hizalanır. Çarpışma merkezi, yarıçap ve hayalet kayıtları fizik koordinatlarını kullanır.
- Minik robotun köşeli krem kaskı, kırmızı anteni ve koyu vizöründe iki turkuaz gözü vardır. Zeminde ve tavanda robot 12 karelik bir döngüyle koşar. Oyun hızlandıkça adımları sıklaşır (`public/ui/run.svg`). Havada sabit poz gösterilir (`public/ui/pilot.svg`).
- Yenilgide robot yere oturup avuçlarını açar. Bölümün en az %90’ına ulaşmışsa başını tutar. “Tekrar” ile süren her üçüncü yenilgide ise sırtüstü kalır. Bölümü bitirmek, rekor kırmak veya koşudan çıkmak sayacı sıfırlar.
- Bölümü bitirince robot el sallayarak zıplamayı sürdürür. Üç yıldızda bir takla atıp kollarını havada tutar. Bölümde veya sonsuz modda yeni rekor diğer tepkilerin önüne geçer ve robot kupayla poz verir. Hareketi azaltma açıksa her tepkinin sabit pozu gösterilir (`public/ui/results/`).
- Tehlikeli olan her şey **kırmızı**. Toplanabilir olan her şey **sarı**. Bu kural bozulmasın.
- Yazı tipi: Rubik (500 ve 800).

### Arayüz
- **Giriş (ilk açılış):** Robotun gemisi yıldız izi bırakarak mağaraya çakılır, yıldız parçaları etrafa saçılır, robot gemiden fırlar: "Eyvah! Yıldızlarım dağıldı!" (~4 sn). Dokununca geçilir. Bir kez oynar; sonraki açılışlarda logo düşer, robot büyüyerek belirir, düğme aşağıdan gelir. Hareketi azaltma tercihi açıksa ikisi de oynamaz. Ayarlar `UI.intro`, `UI.menuEntrance`.
- Ana menüde robot havada süzülür, kafası yana yatık, sağ üstteki yıldıza uzanır (`public/ui/menuPilot.svg`; şapkalar `HATS.menuHead` ile bu kafaya oturur). Giyilen renk ve şapka bu pozda da görünür. Hareketi azaltma açıkken robot sabit durur.
- Menüde ışıklı mağara, robot ve oyun logosu yer alır. Turuncu "Oyna" düğmesi bölümlere götürür. Altında yuvarlak ikon düğmeleri vardır: Sonsuz, Mağaza, Görevler, Başarımlar. Sağ üstte elmas ve yıldız bakiyesi ile ayarlar (ses, titreşim) düğmesi bulunur. Açılır pencereler (Görevler, Ayarlar, Duraklatma) uzun ekranlarda oyun alanının dışındaki şeritleri de karartır.
- Koşu ekranının üstünde ve altında koyu lacivert zemin üzerinde krem renkli yazılar bulunur. Soldaki yıldız turda toplanan yıldızları, ortadaki sayı skoru, sağdaki kupa rekoru gösterir. En sağdaki yuvarlak düğme koşuyu duraklatır. Alt panelde bölge ya da bölüm adı, ince turkuaz bir ilerleme çubuğu ve altında sıradaki hedef yazar: bölümde "Kapıya %60", sonsuz modda "Sonraki: Kristal Mağara · 320 puan". Sıradaki bölge henüz açılmadıysa "Sonraki: Kristal Mağara · bölümlerde açılır" yazar ve çubuk boş kalır.
- **Görevler:** Menüdeki Görevler düğmesi açar. Üstte 7 günlük seri: her gün bir kez "Al" ile 5, 10, 15, 20, 25, 30, 60 yıldız; gün kaçırılırsa 1. güne döner. Altında bugünün 3 görevi (kolay, orta, zor): metin, ilerleme çubuğu ve ödül. Biten görevde sarı "Al" düğmesi çıkar. Görevler cihazın yerel gece yarısında yenilenir ve tarihle seçildiği için herkese aynıdır. Sayılanlar: çevirme, havada çevirme, toplam yıldız, tek koşuda yıldız, sonsuz skoru, bitirilen bölüm, 3 yıldızlı bölüm, koşu. Geliştirici hilesiyle oynanan koşular sayılmaz. Zor görev yıldıza ek 2 elmas verir. Tam bir gün kaçırılırsa seri 3 elmasla kurtarılabilir ya da kurtarmadan 1. günden alınır.
- Tur bitince skor, yıldız sayısı ve rekor birlikte gösterilir. “Tekrar” aynı bölgede başlar. “Ana menü” başlangıç ekranına döner.
- Menü ve sonuç ekranında Tab ile seçim yapılır, Boşluk veya Enter ile seçim onaylanır. Hareketi azaltma tercihi açıksa menü robotu ve sonuç puanı sabit kalır.
- Menü çizimleri `public/ui/` içinde, yerleşim ayarları `src/config/ui.ts` dosyasındaki `UI` altında bulunur.

## Açık sorular
- Oyunun adı kesin mi? (İngilizce ad: "Gravity Flip"? "Flipbot"?)
- Robotun bir adı olacak mı?
- 4 bölgeden sonrası: yeni bölgeler mi, yoksa oyun gemi kalkınca biter mi?
- Yanıp sönen lazer kapı gibi ek engeller hangi bölgede?
