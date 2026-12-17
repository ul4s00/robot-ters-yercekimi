# CLAUDE.md

Bu projenin tüm kuralları `AGENTS.md` dosyasında (diğer yapay zekâ araçlarıyla ortak).
Oyun tasarımı `GAME_DESIGN.md` dosyasında. Her görevde önce ikisini oku.

@AGENTS.md

## Tasarım işleri (sprite, arka plan, arayüz) — Codex ile, Ulaş'ın onayıyla
1. Tasarım gerekince işi `codex exec` ile Codex'e ver (ne istendiğini, ölçüleri, renk kurallarını ve dosya adlarını açıkça yaz).
2. Codex'in çıkardığı dosyaları oyuna bağlama; `designs/pending/` klasörüne koy.
3. Yanıtında tek başına bir satır olarak `TASARIM ONAY BEKLİYOR: <tasarımın kısa adı>` yaz. Ulaş onaylayana kadar o tasarımı oyuna ekleme.
4. Ulaş onaylarsa dosyaları oyuna bağla (gerçek yerine taşı, `BootScene`/anahtarlar) ve tarayıcıda test et. Değişiklik isterse Codex'e tekrar ver ve aynı adımları izle.
