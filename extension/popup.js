import { analyzeTerms } from "./analyzer.js";

document.getElementById("scanBtn").addEventListener("click", async () => {
  const out = document.getElementById("out");
  out.textContent = "Sayfa metni okunuyor...";
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [res] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.body?.innerText || "",
    });
    const report = analyzeTerms(res?.result || "");
    if (!report.ok) {
      out.textContent = report.error;
      return;
    }
    out.innerHTML = `
      <div class="score">Risk skoru: ${report.riskScore}/100 (${report.riskLevel})</div>
      ${report.promptInjectionDetected ? `<div class="notice">Gizli talimat (prompt injection) şüphesi yakalandı ve yok sayıldı.</div>` : ""}
      ${report.findings.map((f) => `
        <div class="item">
          <strong>${f.title}</strong> (${f.severity})
          <blockquote>"${f.quote}"</blockquote>
          <div>${f.explanation}</div>
        </div>
      `).join("") || `<div class="item">${report.uncertaintyNote}</div>`}
    `;
  } catch (err) {
    out.textContent = "Bu sayfa okunamadı: " + err.message;
  }
});
