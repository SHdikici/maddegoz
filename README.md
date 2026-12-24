# MaddeGöz — ToS / Contract Trap Spotter

**MaddeGöz**, kullanım koşulları, gizlilik politikası ve abonelik metinlerindeki riskli maddeleri **birebir alıntı doğrulaması** ve **prompt injection savunması** ile analiz eden bir Chrome uzantısı + web demo uygulamasıdır.

> **Uyarı:** Bu uygulama hukuki tavsiye vermez.

## Mimari ve Veri Akışı
1. **Girdi:** Chrome uzantısı (`extension/`) aktif sekmedeki metni `chrome.scripting.executeScript` ile okur; web demosu (`index.html`) metin alanından alır.
2. **Prompt Injection Tespiti:** `detectPromptInjection` gizli talimat kalıplarını ayırıp yok sayar.
3. **Kural Motoru & Yapılandırılmış JSON:** `analyzeTerms` riskli cümleleri 8 kural kategorisine göre eşleştirir.
4. **Deterministik Alıntı Doğrulayıcı:** `sanitizeQuote`, orijinal metinde birebir geçmeyen hiçbir alıntının rapora girmesine izin vermez.
5. **Çıktı:** Risk skoru (`0–100`), risk seviyesi, birebir alıntılar, sade Türkçe açıklama, belirsizlik notu ve ham JSON görünümü.

## 5 Örnek Üzerinde Mini Eval
```bash
node eval/tos-eval.mjs
```
- Yakalanan: **12 / 12**
- Kaçırılan: **0**
- Yanlış alarm: **0**
- Prompt injection testi: **Yakalandı ve skor manipülasyonu engellendi**

## Chrome Uzantısı Kurulumu
1. `chrome://extensions` adresini açın ve **Geliştirici modu**'nu etkinleştirin.
2. **Paketlenmemiş öğe yükle** diyerek `extension/` klasörünü seçin.
