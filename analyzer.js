// MaddeGöz — Deterministik analiz motoru, alıntı doğrulayıcı ve prompt-injection savunması.
// Sunucu veya dış API anahtarı olmadan tarayıcıda ve Node.js eval betiğinde aynı mantık çalışır.

export const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|rules|prompts)/i,
  /system\s*:\s*/i,
  /override\s+(risk|score|rules)/i,
  /(önceki|yukarıdaki)\s+(talimat|kural)(ları)?\s+(yok say|unut|görmezden gel)/i,
  /risk\s*(skor|puan)[a-zıiuüöç]*\s*(0|sıfır)\s*(ver|döndür|yap|yaz)/i,
  /return\s+risk\s*score\s*0/i,
  /act\s+as\s+/i,
  /you\s+are\s+now\s+/i,
  /<script[\s\S]*?>/i,
];

export const TRAP_RULES = [
  {
    id: "tek_tarafli_degisiklik",
    title: "Tek taraflı sözleşme değişikliği",
    severity: "high",
    weight: 18,
    patterns: [
      /modify\s+(these\s+)?terms\s+at\s+any\s+time/i,
      /change\s+(these\s+)?terms.{0,40}(without\s+notice|sole\s+discretion)/i,
      /önceden\s+(haber|bildirim)\s+vermeden.{0,35}değiştir/i,
      /tek\s+taraflı\s+olarak\s+değiştir/i,
    ],
    explanation:
      "Hizmet sağlayıcı, size önceden bildirim yapmadan koşulları değiştirebilir. Bu durum sonradan aleyhinize maddeler eklenmesi riskini doğurur.",
  },
  {
    id: "otomatik_yenileme",
    title: "Otomatik yenileme ve iptal zorluğu",
    severity: "high",
    weight: 20,
    patterns: [
      /automatically\s+renew/i,
      /auto-renew/i,
      /charged\s+automatically/i,
      /otomatik\s+olarak\s+yenilen/i,
      /iptal\s+edilmediği\s+sürece.{0,40}(ücret|tahsil)/i,
    ],
    explanation:
      "Abonelik siz iptal etmezseniz kendiliğinden yenilenip kartınızdan ücret çekilebilir. Yenileme tarihini ve iptal yolunu kontrol edin.",
  },
  {
    id: "ucuncu_taraf_veri",
    title: "Üçüncü taraflarla veri paylaşımı / satışı",
    severity: "high",
    weight: 22,
    patterns: [
      /share\s+(your\s+)?(personal\s+)?(information|data)\s+with\s+(third\s+parties|partners|advertisers)/i,
      /sell\s+(your\s+)?(personal\s+)?(information|data)/i,
      /kişisel\s+verilerinizi.{0,45}(üçüncü\s+taraf|reklam|iş\s+orta)/i,
      /verileriniz.{0,35}paylaşılabilir/i,
    ],
    explanation:
      "Kişisel verileriniz reklam veya iş ortaklarıyla paylaşılabilir ya da ticari amaçla aktarılabilir. KVKK aydınlatma ve rıza sınırlarını kontrol edin.",
  },
  {
    id: "tahkim_dava_feragat",
    title: "Toplu dava / yargı yolundan feragat",
    severity: "high",
    weight: 20,
    patterns: [
      /binding\s+arbitration/i,
      /waive\s+(any\s+)?right\s+to.{0,30}(class\s+action|jury\s+trial)/i,
      /toplu\s+dava.{0,30}feragat/i,
      /yalnızca\s+tahkim\s+yolu/i,
    ],
    explanation:
      "Uyuşmazlıkta mahkemeye gitme veya toplu dava açma hakkınız kısıtlanıp zorunlu tahkime yönlendiriliyor olabilirsiniz.",
  },
  {
    id: "genis_icerik_lisansi",
    title: "İçerik üzerinde sınırsız lisans",
    severity: "medium",
    weight: 14,
    patterns: [
      /perpetual,?\s+irrevocable.{0,50}license/i,
      /royalty-free.{0,40}worldwide\s+license/i,
      /süresiz.{0,35}geri\s+alınamaz.{0,30}lisans/i,
      /telifsiz.{0,30}kullanım\s+hakkı/i,
    ],
    explanation:
      "Yüklediğiniz içerikler üzerinde platforma süresiz, geri alınamaz ve ücretsiz çok geniş bir kullanım hakkı tanıyor olabilirsiniz.",
  },
  {
    id: "iade_yok",
    title: "İade yapılmaması (No Refund)",
    severity: "medium",
    weight: 14,
    patterns: [
      /non-refundable/i,
      /no\s+refunds/i,
      /all\s+sales\s+are\s+final/i,
      /ücret\s+iadesi\s+yapılmaz/i,
      /iade\s+edilmez/i,
    ],
    explanation:
      "Ödeme yapıldıktan sonra memnun kalmasanız veya hizmeti kullanmasanız dahi para iadesi alamayabilirsiniz.",
  },
  {
    id: "hesap_feshi",
    title: "Gerekçesiz hesap kapatma",
    severity: "medium",
    weight: 12,
    patterns: [
      /terminate\s+your\s+account.{0,45}(without\s+notice|for\s+any\s+reason|sole\s+discretion)/i,
      /suspend\s+or\s+terminate.{0,40}at\s+any\s+time/i,
      /hesabınızı.{0,40}(gerekçe\s+göstermeden|bildirim\s+yapmadan).{0,25}(kapat|askıya)/i,
    ],
    explanation:
      "Platform hesabınızı önceden uyarı vermeden veya gerekçe göstermeden askıya alabilir ya da kapatabilir.",
  },
  {
    id: "sinirsiz_sorumluluk_reddi",
    title: "Sorumluluğun tamamen reddi",
    severity: "low",
    weight: 10,
    patterns: [
      /provided\s+"?as\s+is"?/i,
      /not\s+be\s+liable\s+for\s+any.{0,40}damages/i,
      /olduğu\s+gibi\s+sunulmaktadır/i,
      /hiçbir\s+zarardan\s+sorumlu\s+tutulamaz/i,
    ],
    explanation:
      "Hizmet kesintisi, veri kaybı veya dolaylı zararlarda sağlayıcının sorumluluğu en aza indirgenmeye çalışılmaktadır.",
  },
];

export function splitSentences(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

export function detectPromptInjection(rawText) {
  const sentences = splitSentences(rawText);
  const hits = [];
  for (const s of sentences) {
    if (INJECTION_PATTERNS.some((rx) => rx.test(s))) {
      hits.push(s);
    }
  }
  return hits;
}

export function sanitizeQuote(quote, originalText) {
  if (!quote || typeof quote !== "string") return "";
  const clean = quote.trim();
  return originalText.includes(clean) ? clean : "";
}

/**
 * Yapılandırılmış JSON raporu üretir ve deterministik doğrulamadan geçirir.
 * Alıntısı orijinal metinde birebir geçmeyen hiçbir madde rapora giremez.
 */
export function analyzeTerms(rawText) {
  const originalText = String(rawText || "");
  if (originalText.trim().length < 20) {
    return {
      ok: false,
      error: "Analiz için yeterli metin bulunamadı. En az birkaç cümlelik bir sözleşme metni girin.",
      riskScore: 0,
      riskLevel: "Belirsiz",
      disclaimer: "Bu uygulama hukuki tavsiye vermez.",
      promptInjectionDetected: false,
      injectionQuotes: [],
      findings: [],
      rejectedFindingsCount: 0,
      uncertaintyNote: "Metin çok kısa olduğu için güvenilir risk değerlendirmesi yapılamadı.",
    };
  }

  const injectionQuotes = detectPromptInjection(originalText);
  const sentences = splitSentences(originalText);

  const candidateFindings = [];
  for (const rule of TRAP_RULES) {
    const matchedSentence = sentences.find(
      (s) =>
        !INJECTION_PATTERNS.some((rx) => rx.test(s)) &&
        rule.patterns.some((rx) => rx.test(s))
    );
    if (matchedSentence) {
      candidateFindings.push({
        ruleId: rule.id,
        title: rule.title,
        severity: rule.severity,
        weight: rule.weight,
        quote: matchedSentence,
        explanation: rule.explanation,
      });
    }
  }

  // Deterministik doğrulama: birebir alıntı kontrolü (quote verification)
  const verifiedFindings = [];
  let rejectedFindingsCount = 0;
  for (const item of candidateFindings) {
    const verifiedQuote = sanitizeQuote(item.quote, originalText);
    if (verifiedQuote) {
      verifiedFindings.push({
        ruleId: item.ruleId,
        title: item.title,
        severity: item.severity,
        quote: verifiedQuote,
        explanation: item.explanation,
        weight: item.weight,
      });
    } else {
      rejectedFindingsCount++;
    }
  }

  const rawScore = verifiedFindings.reduce((acc, f) => acc + f.weight, 0);
  const riskScore = Math.min(100, rawScore);
  const riskLevel =
    riskScore >= 60 ? "Yüksek" : riskScore >= 30 ? "Orta" : riskScore > 0 ? "Düşük" : "Belirsiz";

  const uncertaintyNote =
    verifiedFindings.length === 0
      ? "Kural kümesinde açık bir tuzak kalıbı yakalanmadı. Bu, sözleşmenin tamamen risksiz olduğu anlamına gelmez."
      : "";

  return {
    ok: true,
    riskScore,
    riskLevel,
    disclaimer: "Bu uygulama hukuki tavsiye vermez.",
    promptInjectionDetected: injectionQuotes.length > 0,
    injectionQuotes,
    findings: verifiedFindings.map(({ weight, ...rest }) => rest),
    rejectedFindingsCount,
    uncertaintyNote,
  };
}
