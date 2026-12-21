// Tüm ayarlanabilir değerler bu klasörde (AGENTS.md kural 1). Dosyalar konuya göre bölündü:
//   game.ts  ekran, robot, hız, engeller, skor, renkler
//   zones.ts bölgeler (ad, palet, engel ağırlıkları)
//   modes.ts bölümlü ve sonsuz mod
//   ui.ts    arayüz yerleşimi
//   map.ts   gezegenler, ada yerleşimleri ve yolculuk animasyonları
//   quests.ts günlük görevler ve günlük seri
//   app.ts   sürüm ve dış bağlantılar (gizlilik politikası)
export * from './game';
export * from './zones';
export * from './modes';
export * from './ui';
export * from './map';
export * from './scenery';
export * from './results';
export * from './shop';
export * from './quests';
export * from './achievements';
export * from './app';
