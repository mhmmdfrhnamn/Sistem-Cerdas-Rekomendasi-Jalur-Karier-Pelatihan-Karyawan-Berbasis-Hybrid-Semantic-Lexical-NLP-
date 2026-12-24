import { AnalysisResult } from '../types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function openPrintableAnalysisReport(
  candidateName: string,
  result: AnalysisResult
): boolean {
  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) return false;

  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const skillsHtml = result.extracted_skills
    .map((s) => `<span class="pill">${escapeHtml(s)}</span>`)
    .join('');

  const recsHtml = result.top_recommendations
    .map(
      (rec, idx) => `
      <div class="rec-card">
        <div class="rec-head">
          <div>
            <div class="rank">Peringkat #${idx + 1} · ${escapeHtml(rec.division)} (${escapeHtml(rec.career_level)})</div>
            <h3>${escapeHtml(rec.role_title)}</h3>
          </div>
          <div class="score">${Math.round(rec.overall_match_percentage)}% Cocok</div>
        </div>
        <p class="desc">${escapeHtml(rec.description)}</p>
        <div class="meta-grid">
          <div>
            <div class="meta-label">Keahlian Sudah Cocok (${rec.matched_skills.length})</div>
            <div>${
              rec.matched_skills.length
                ? rec.matched_skills.map((s) => `<span class="pill pill-ok">${escapeHtml(s)}</span>`).join('')
                : '<span class="muted">-</span>'
            }</div>
          </div>
          <div>
            <div class="meta-label">Keahlian Perlu Ditingkatkan (${rec.missing_skills.length})</div>
            <div>${
              rec.missing_skills.length
                ? rec.missing_skills.map((s) => `<span class="pill pill-gap">${escapeHtml(s)}</span>`).join('')
                : '<span class="muted">Semua terpenuhi</span>'
            }</div>
          </div>
        </div>
      </div>`
    )
    .join('');

  const coursesHtml = result.recommended_courses
    .map(
      (crs) => `
      <tr>
        <td><strong>${escapeHtml(crs.title)}</strong></td>
        <td>${escapeHtml(crs.target_skill)}</td>
        <td>${escapeHtml(crs.platform)}</td>
        <td>${crs.duration_hours} Jam</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Pemetaan Karier — ${escapeHtml(candidateName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0B130F; margin: 0; padding: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #072F1F; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 22px; font-weight: 800; color: #072F1F; }
    .sub { font-size: 12px; color: #5A6D64; margin-top: 2px; }
    .meta { text-align: right; font-size: 12px; color: #5A6D64; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; color: #072F1F; margin: 22px 0 10px; }
    .pill { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #EEF3EE; color: #072F1F; margin: 0 6px 6px 0; }
    .pill-ok { background: #DCFCE7; color: #166534; }
    .pill-gap { background: #FEF3C7; color: #92400E; }
    .rec-card { border: 1px solid #DCE5DF; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; page-break-inside: avoid; }
    .rec-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .rec-head h3 { margin: 2px 0 0; font-size: 16px; color: #051C12; }
    .rank { font-size: 11px; font-weight: 700; color: #5A6D64; }
    .score { background: #072F1F; color: #B4F105; font-weight: 800; font-size: 13px; padding: 6px 12px; border-radius: 999px; white-space: nowrap; }
    .desc { font-size: 12px; color: #4A5D54; margin: 8px 0 12px; line-height: 1.5; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .meta-label { font-size: 11px; font-weight: 700; color: #5A6D64; margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #E2E8DF; padding: 8px 10px; text-align: left; }
    th { background: #F4F6F5; color: #072F1F; font-weight: 700; }
    .muted { font-size: 11px; color: #6C7E75; }
    .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #E2E8DF; font-size: 11px; color: #6C7E75; display: flex; justify-content: space-between; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Talenta</div>
      <div class="sub">Laporan Ringkasan Pemetaan Karier &amp; Rencana Belajar</div>
    </div>
    <div class="meta">
      <div><strong>Kandidat:</strong> ${escapeHtml(candidateName)}</div>
      <div><strong>Tanggal:</strong> ${escapeHtml(dateLabel)}</div>
    </div>
  </div>

  <h2>Keahlian Terdeteksi (${result.extracted_skills.length})</h2>
  <div>${skillsHtml || '<span class="muted">Tidak ada keahlian tercatat.</span>'}</div>

  <h2>3 Rekomendasi Posisi Karier Teratas</h2>
  ${recsHtml}

  <h2>Rekomendasi Kursus Gratis</h2>
  ${
    result.recommended_courses.length
      ? `<table><thead><tr><th>Judul Kursus</th><th>Target Keahlian</th><th>Platform</th><th>Durasi</th></tr></thead><tbody>${coursesHtml}</tbody></table>`
      : '<p class="muted">Belum ada rekomendasi kursus tambahan.</p>'
  }

  <div class="footer">
    <span>Dihasilkan oleh Talenta — Pemetaan Karier &amp; Pelatihan Cerdas</span>
    <span>Data pribadi pada CV telah disensor otomatis sebelum diproses.</span>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
