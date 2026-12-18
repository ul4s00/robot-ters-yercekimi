# Yıldız Mağazası · 720×1280 px
- `shop-mockup.svg` Şapka sekmesini, `shop-colors.svg` Renk sekmesini gösterir. Rubik yazılar vektördür. Örnek bakiye 185 yıldızdır.
- Geri düğmesinin merkezi (67, 69), bakiyeninki (614, 69). Sekmeler (105, 132) noktasından başlar ve her biri 255×82 px alan kaplar.
- Şapka ızgarası (30, 655) noktasında başlar. 3×2 kartın her biri 208×278 px, sütun arası 18 px, satır arası 20 px. Renk kartları (30, 802) noktasından itibaren 3×1, 208×392 px ve 18 px aralıklıdır.
- Kapsül #061b32, kenar #33818b, yazı #fff6e6. Alınabilir fiyat ve yıldız #ffd84d, yetersiz bakiyede ikisi de %62 opaktır. Kilitli ödülün altında krem kilit ve #b5d7e0 koşul metni bulunur.
- “Giy” ve açık sekme turuncu `action.svg` düğmesini kullanır. “Giyili” kartında #62ffe6 çerçeve ve onay işareti vardır. Giyili karta dokunmak ürünü çıkarır.
- `cap.svg`, `beanie.svg`, `cowboy.svg`, `crown.svg`, `mushroomCap.svg`, `iceCrown.svg` 160×120 px’tir. `hats.json` merkezi 400×480 px pilota göredir. 5° eğim çizime dahildir. Kartta `pin` grubunu gizleyin, robotta antenle birlikte çizin.
- 80×96 px koşu karesinde merkezi ve ölçeği 5’e bölün. (42, 37) çevresinde merkeze ve şapkaya sırasıyla −1°, +1°, +1°, −1°, −3°, −3° farkını iki kez uygulayın. Y’ye `runOffsets` değerini ekleyin. Kaskın üstünü kırpmayın.
- `colors.json` iki kaynak SVG’nin gerçek boya kodlarını eşler. `pilot-mint.svg`, `pilot-sunset.svg` ve `pilot-midnight.svg` sırasıyla Nane, Gün batımı ve Gece mavisi örnekleridir.
