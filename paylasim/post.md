Yazılım Gerçekleme ve Test dersinde hocamız Dr. Öğr. Üyesi Nurettin Şenyer'in verdiği dördüncü ödev için, kullanım koşulları ve gizlilik politikalarındaki riskli maddeleri tarayan bir Chrome uzantısı ve web demosu geliştirdim: MaddeGöz.

Amaç özet yazıp geçmek değil, her iddiayı kanıtlamak. Bu yüzden sistem yalnızca orijinal metinde birebir geçen alıntıları doğrulayarak rapora alıyor; alıntısı doğrulanmayan hiçbir madde listeye giremiyor. Ayrıca metin içine gizlenmiş prompt injection talimatlarını (örneğin risk skorunu sıfırlamaya çalışan ifadeleri) tespit edip yok sayıyor ve açık risk kalıbı bulamadığında bunu dürüstçe belirtiyor.

Çalışma mantığı ve sonuçlar:
- Chrome uzantısı (extension/) aktif sekmedeki metni okur; web demosu aynı motoru tarayıcıda çalıştırır.
- 5 örnek sözleşme metni ve 1 prompt injection senaryosu üzerinde eval/tos-eval.mjs çalıştırıldı: 12/12 madde yakalandı, 0 kaçırılan, 0 yanlış alarm ve prompt injection manipülasyonu engellendi.
- Arayüzde ve raporda uygulamanın hukuki tavsiye vermediği açıkça yer alıyor.

Projeyi Antigravity ile geliştirdim.

Kaynak kod: https://github.com/SHdikici/maddegoz
Canlı demo: https://maddegoz.vercel.app
