# Ters Yerçekimi — Oyun Tasarım Belgesi

> Bu belge oyunun "ne" olduğunu anlatır. Kod kuralları için `AGENTS.md`'ye bak.
> Bir özellik eklemeden önce burayı oku; tasarım değişirse burayı güncelle.

## Tek cümle
Ekrana dokunarak yerçekimini ters çeviren küçük bir robotla, zemin ve tavandaki engellerden kaçtığın, tek parmakla oynanan sonsuz koşu oyunu.

## Hedef
- **Platform:** Mobil web (dikey, 9:16). Sonra Capacitor ile Android, ardından iOS.
- **Oturum süresi:** 30 sn – 2 dk. "Bir tur daha" hissi her şeyden önemli.
- **Kitle:** Herkes. Öğrenmesi 3 saniye sürmeli.

## Çekirdek döngü
1. Robot sağa doğru otomatik koşar (dünya sola kayar).
2. Dokun → yerçekimi döner, robot karşı yüzeye uçar.
3. Engellerden kaç, yıldız topla.
4. Çarpınca oyun biter → skor → **Tekrar**.

## Kurallar (şu anki hali — v0.1)
| Konu | Değer | Nerede |
|---|---|---|
| Sanal ekran | 720×1280 | `src/config.ts` |
| Koridor | y=240 (tavan) – y=1040 (zemin) | `CEIL_Y`, `FLOOR_Y` |
| Hız | 460 → 940 px/s, mesafeyle artar | `SPEED` |
| Çevirme | Sadece yüzeye değerken; 0.08 sn coyote time, 0.14 sn tampon | `PLAYER` |
| Skor | Her 20 px = 1 puan, yıldız = +10 | `SCORE` |
| Rekor | Tarayıcıda saklanır (localStorage) | `src/utils/storage.ts` |

### Engeller
- **Diken sırası:** 1–3 diken, zeminde ya da tavanda. Çarpışma kutusu affedici (küçük).
- **Sütun:** Uzun blok, zeminden ya da tavandan çıkar; karşı tarafa geçmeyi zorlar.
- **Çift diken:** Önce bir tarafta, kısa süre sonra diğer tarafta — zamanlama testi.
- Yıldızlar genelde engelin **karşı** tarafında 3'lü sıra halinde çıkar (doğru tarafı ödüllendirir).

## His ("juice") listesi
- [x] Çevirmede parçacık + ses
- [x] Yere inişte ezilme animasyonu
- [x] Ölümde patlama, ekran sarsıntısı, titreşim
- [x] Paralaks arka plan
- [ ] Yakın kaçışta ("near miss") bonus ve efekt
- [ ] Hız arttıkça arka plan renginin değişmesi
- [ ] Müzik

## Yol haritası
### v0.2 — Oynanış derinliği
- [ ] Yeni engel: hareketli testere (yukarı-aşağı gider)
- [ ] Yeni engel: koridorun ortasında yüzen blok
- [ ] Zorluk eğrisi: desenleri hıza göre seç (başta kolay desenler)
- [ ] Duraklat düğmesi

### v0.3 — Tekrar oynatma sebebi
- [ ] Yıldızlar kalıcı para birimi olsun (toplam yıldız)
- [ ] Robot kostümleri (yıldızla açılır)
- [ ] Günlük görevler ("bir turda 20 yıldız topla")

### v0.4 — Yayın hazırlığı
- [ ] Gerçek çizimler ve ses dosyaları
- [ ] PWA (ana ekrana ekle, çevrimdışı)
- [ ] itch.io'da web sürümü
- [ ] Capacitor ile Android paketi → Google Play (kapalı test)

### Sonra — Para kazanma (karar verilmedi)
- Ödüllü reklam: "Reklam izle, kaldığın yerden devam et" (tur başına 1 kez)
- Reklam kaldırma satın alımı
- Kostüm paketleri

## Görsel stil
- Koyu deniz yeşili mağara (`#0c2e2d`), kum turuncusu tavan/zemin (`#f2a541`), kırmızı tehlike (`#e63946`), sarı yıldız (`#ffd84d`).
- Robot: krem gövde, koyu vizör, turkuaz gözler, kırmızı antenli.
- Tehlikeli olan her şey **kırmızı**. Toplanabilir olan her şey **sarı**. Bu kural bozulmasın.
- Yazı tipi: Rubik (500 ve 800).

## Açık sorular
- Oyunun adı kesin mi? (İngilizce ad: "Gravity Flip"? "Flipbot"?)
- Bölümlü mod olacak mı, yoksa sadece sonsuz mod mu?
