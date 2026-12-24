import { AnalysisResult, Course, RoleRecommendation } from '../types';

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatCandidateDisplayName(rawName: string): string {
  const cleaned = (rawName || 'Kandidat').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned || 'Kandidat';
}

function printHtmlViaHiddenIframe(html: string): boolean {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 250);

  return true;
}

const BASE_PRINT_STYLES = `
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0B130F; margin: 0; padding: 0; background: #fff; font-size: 12px; line-height: 1.5; }
  .banner { background: #072F1F; color: #fff; padding: 18px 22px; border-radius: 12px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 18px; }
  .brand { font-size: 20px; font-weight: 800; color: #B4F105; letter-spacing: -0.02em; }
  .banner-title { font-size: 15px; font-weight: 700; color: #fff; margin-top: 3px; }
  .banner-sub { font-size: 11px; color: #C7DDD1; margin-top: 2px; }
  .banner-meta { text-align: right; font-size: 11px; color: #D7E7DF; white-space: nowrap; }
  h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #072F1F; margin: 18px 0 8px; border-bottom: 1px solid #E2E8DF; padding-bottom: 4px; }
  .info-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; background: #F4F6F5; border: 1px solid #E2E8DF; border-radius: 10px; padding: 12px 14px; margin-bottom: 16px; }
  .info-label { font-size: 10px; color: #5A6D64; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 3px; }
  .info-val { font-size: 12px; font-weight: 700; color: #051C12; word-break: break-word; overflow-wrap: anywhere; }
  .pill { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 10.5px; font-weight: 600; background: #EEF3EE; color: #072F1F; margin: 0 5px 5px 0; }
  .pill-ok { background: #DCFCE7; color: #166534; }
  .pill-gap { background: #FEF3C7; color: #92400E; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; page-break-inside: avoid; }
  .box { border-radius: 10px; padding: 12px; border: 1px solid #E2E8DF; }
  .box-ok { background: #F0FDF4; border-color: #BBF7D0; }
  .box-gap { background: #FFFBEB; border-color: #FDE68A; }
  .rec-card { border: 1px solid #DCE5DF; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px; page-break-inside: avoid; }
  .rec-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .rec-head h3 { margin: 2px 0 0; font-size: 14px; color: #051C12; }
  .rank { font-size: 10.5px; font-weight: 700; color: #5A6D64; }
  .score { background: #072F1F; color: #B4F105; font-weight: 800; font-size: 12px; padding: 5px 11px; border-radius: 999px; white-space: nowrap; }
  .desc { font-size: 11px; color: #4A5D54; margin: 6px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th, td { border: 1px solid #E2E8DF; padding: 7px 9px; text-align: left; vertical-align: top; word-break: break-word; }
  th { background: #F4F6F5; color: #072F1F; font-weight: 700; }
  .muted { font-size: 11px; color: #6C7E75; }
  .ok-text { color: #15803D; font-weight: 700; }
  .warn-text { color: #B45309; font-weight: 700; }
  .note-box { margin-top: 14px; padding: 10px 12px; border-radius: 8px; background: #F4F6F5; border: 1px solid #E2E8DF; font-size: 10.5px; color: #4A5D54; page-break-inside: avoid; }
  .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #E2E8DF; font-size: 10px; color: #6C7E75; display: flex; justify-content: space-between; }
`;

export function openPrintableAnalysisReport(
  candidateName: string,
  result: AnalysisResult
): boolean {
  const displayName = formatCandidateDisplayName(candidateName);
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
        <div class="two-col">
          <div>
            <div class="info-label">Keahlian Sudah Cocok (${rec.matched_skills.length})</div>
            <div>${
              rec.matched_skills.length
                ? rec.matched_skills.map((s) => `<span class="pill pill-ok">${escapeHtml(s)}</span>`).join('')
                : '<span class="muted">-</span>'
            }</div>
          </div>
          <div>
            <div class="info-label">Keahlian Perlu Ditingkatkan (${rec.missing_skills.length})</div>
            <div>${
              rec.missing_skills.length
                ? rec.missing_skills.map((s) => `<span class="pill pill-gap">${escapeHtml(s)}</span>`).join('')
                : '<span class="ok-text">Semua keahlian utama terpenuhi</span>'
            }</div>
          </div>
        </div>
      </div>`
    )
    .join('');

  const coursesHtml = result.recommended_courses
    .map(
      (crs, idx) => `
      <tr>
        <td>${idx + 1}</td>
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
  <title>Laporan Pemetaan Karier — ${escapeHtml(displayName)}</title>
  <style>${BASE_PRINT_STYLES}</style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="brand">Talenta</div>
      <div class="banner-title">Laporan Ringkasan Pemetaan Karier &amp; Rencana Belajar</div>
      <div class="banner-sub">Rekomendasi posisi karier &amp; kursus gratis berdasarkan profil keahlian</div>
    </div>
    <div class="banner-meta">
      <div><strong>Kandidat:</strong> ${escapeHtml(displayName)}</div>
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
      ? `<table><thead><tr><th>No</th><th>Judul Kursus</th><th>Target Keahlian</th><th>Platform</th><th>Durasi</th></tr></thead><tbody>${coursesHtml}</tbody></table>`
      : '<p class="muted">Belum ada rekomendasi kursus tambahan.</p>'
  }

  <div class="footer">
    <span>Dihasilkan oleh Talenta — Pemetaan Karier &amp; Pelatihan Cerdas</span>
    <span>Data pribadi pada CV telah disensor otomatis sebelum diproses.</span>
  </div>
</body>
</html>`;

  return printHtmlViaHiddenIframe(html);
}

export function openPrintableIDPReport(
  candidateName: string,
  recommendation: RoleRecommendation,
  courses: Course[],
  alphaWeight: number
): boolean {
  const displayName = formatCandidateDisplayName(candidateName);
  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const refCode = `IDP-${Math.floor(100000 + Math.random() * 900000)}`;

  const matchedHtml = recommendation.matched_skills.length
    ? recommendation.matched_skills.map((s) => `<span class="pill pill-ok">${escapeHtml(s)}</span>`).join('')
    : '<span class="muted">Belum ada keahlian tercatat.</span>';

  const missingHtml = recommendation.missing_skills.length
    ? recommendation.missing_skills.map((s) => `<span class="pill pill-gap">${escapeHtml(s)}</span>`).join('')
    : '<span class="ok-text">Semua keahlian utama untuk posisi ini sudah terpenuhi!</span>';

  const coursesRows = courses
    .map(
      (crs, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(crs.target_skill)}</strong></td>
        <td>${escapeHtml(crs.title)}</td>
        <td>${escapeHtml(crs.platform)}</td>
        <td>${crs.duration_hours} Jam</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Rencana Belajar Individu — ${escapeHtml(displayName)}</title>
  <style>${BASE_PRINT_STYLES}</style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="brand">Talenta</div>
      <div class="banner-title">Laporan Rencana Belajar Individu (IDP)</div>
      <div class="banner-sub">Rekomendasi Karier &amp; Peningkatan Keahlian Personal</div>
    </div>
    <div class="banner-meta">
      <div><strong>Ref:</strong> ${escapeHtml(refCode)}</div>
      <div><strong>Tanggal:</strong> ${escapeHtml(dateLabel)}</div>
    </div>
  </div>

  <div class="info-grid">
    <div>
      <div class="info-label">Nama Kandidat</div>
      <div class="info-val">${escapeHtml(displayName)}</div>
    </div>
    <div>
      <div class="info-label">Target Karier</div>
      <div class="info-val">${escapeHtml(recommendation.role_title)}</div>
    </div>
    <div>
      <div class="info-label">Divisi / Level</div>
      <div class="info-val">${escapeHtml(recommendation.division)} (${escapeHtml(recommendation.career_level)})</div>
    </div>
    <div>
      <div class="info-label">Skor Kecocokan</div>
      <div class="info-val" style="color:#072F1F;font-size:15px;">${recommendation.overall_match_percentage}%</div>
    </div>
  </div>

  <h2>1. Ringkasan Kecocokan Keahlian</h2>
  <div class="two-col">
    <div class="box box-ok">
      <div class="info-label" style="color:#166534;">✓ Keahlian Terpenuhi (${recommendation.matched_skills.length})</div>
      <div>${matchedHtml}</div>
    </div>
    <div class="box ${recommendation.missing_skills.length ? 'box-gap' : 'box-ok'}">
      <div class="info-label" style="color:${recommendation.missing_skills.length ? '#92400E' : '#166534'};">
        ${recommendation.missing_skills.length ? '•' : '✓'} Perlu Ditingkatkan (${recommendation.missing_skills.length})
      </div>
      <div>${missingHtml}</div>
    </div>
  </div>

  <h2>2. Rencana Pelatihan &amp; Kursus Gratis</h2>
  ${
    courses.length
      ? `<table><thead><tr><th>No</th><th>Target Skill</th><th>Judul Modul Pelatihan</th><th>Platform</th><th>Durasi</th></tr></thead><tbody>${coursesRows}</tbody></table>`
      : '<p class="muted">Tidak ada modul kursus tambahan yang diperlukan saat ini.</p>'
  }

  <div class="note-box">
    <strong>Catatan Penilaian:</strong> Skor kecocokan dihitung dari perbandingan keahlian pada CV (${Math.round(alphaWeight * 100)}%) dan kesesuaian konteks pengalaman (${Math.round((1 - alphaWeight) * 100)}%) terhadap standar posisi target.
  </div>

  <div class="footer">
    <span>Talenta — Pemetaan Karier &amp; Pelatihan Cerdas</span>
    <span>Dokumen Rencana Belajar Individu · ${escapeHtml(dateLabel)}</span>
  </div>
</body>
</html>`;

  return printHtmlViaHiddenIframe(html);
}

export function openPrintableHRDReport(
  stats: Record<string, any>,
  topMissingSkills: Array<{ skill: string; count: number }>,
  recentEvaluations: Array<Record<string, any>>
): boolean {
  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const totalEval = stats?.total_evaluations_run ?? recentEvaluations.length;
  const qualifiedPct = stats?.qualified_percentage ?? 0;
  const avgGap = stats?.avg_gap_per_candidate ?? 0;
  const feedbackTotal = stats?.feedback_total ?? 0;
  const feedbackRate = stats?.feedback_satisfaction_rate ?? 0;
  const prioritySkill = stats?.top_priority_skill || topMissingSkills[0]?.skill || '-';

  const skillRows = topMissingSkills
    .map(
      (item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(item.skill)}</strong></td>
        <td>${item.count} kandidat</td>
        <td>${idx < 2 ? '<span class="warn-text">Prioritas Tinggi</span>' : 'Prioritas Menengah'}</td>
      </tr>`
    )
    .join('');

  const evalRows = recentEvaluations
    .map((item, idx) => {
      const candidate = formatCandidateDisplayName(item.candidate_name || item.name || 'Kandidat');
      const hasMissing = Array.isArray(item.missing_skills) && item.missing_skills.length > 0;
      const missingText = hasMissing ? item.missing_skills.join(', ') : 'Semua Terpenuhi';
      const qualified = item.is_qualified !== false;
      return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(candidate)}</strong></td>
        <td>${escapeHtml(item.top_role || item.role || '-')}</td>
        <td><strong>${item.match_score ?? item.score ?? 0}%</strong></td>
        <td><span class="${qualified ? 'ok-text' : 'warn-text'}">${escapeHtml(item.status_label || (qualified ? 'Siap' : 'Perlu Kursus'))}</span></td>
        <td><span class="${hasMissing ? 'warn-text' : 'ok-text'}">${escapeHtml(missingText)}</span></td>
        <td>${escapeHtml(item.created_at || item.date || '-')}</td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Analitik HRD — Talenta</title>
  <style>${BASE_PRINT_STYLES}</style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="brand">Talenta</div>
      <div class="banner-title">Laporan Ringkasan Kesiapan Kompetensi &amp; Pelatihan HRD</div>
      <div class="banner-sub">Prioritas Pelatihan Utama: ${escapeHtml(prioritySkill)}</div>
    </div>
    <div class="banner-meta">
      <div><strong>Tanggal Cetak:</strong> ${escapeHtml(dateLabel)}</div>
      <div><strong>Total Data:</strong> ${totalEval} Evaluasi</div>
    </div>
  </div>

  <div class="info-grid">
    <div>
      <div class="info-label">Total Evaluasi CV</div>
      <div class="info-val" style="font-size:16px;">${totalEval} Kandidat</div>
    </div>
    <div>
      <div class="info-label">Kandidat Siap Kerja</div>
      <div class="info-val" style="font-size:16px;color:#15803D;">${qualifiedPct}%</div>
    </div>
    <div>
      <div class="info-label">Rata-rata Skill Kurang</div>
      <div class="info-val" style="font-size:16px;">${avgGap} Skill/Org</div>
    </div>
    <div>
      <div class="info-label">Kepuasan Rekomendasi</div>
      <div class="info-val" style="font-size:16px;color:#072F1F;">${feedbackTotal > 0 ? `${feedbackRate}% (${feedbackTotal})` : 'Belum ada'}</div>
    </div>
  </div>

  <h2>1. Prioritas Kebutuhan Pelatihan Tim</h2>
  ${
    topMissingSkills.length
      ? `<table><thead><tr><th>No</th><th>Keahlian yang Dibutuhkan</th><th>Jumlah Kandidat</th><th>Tingkat Prioritas</th></tr></thead><tbody>${skillRows}</tbody></table>`
      : '<p class="muted">Belum ada data kesenjangan keahlian.</p>'
  }

  <h2>2. Daftar Evaluasi Kandidat &amp; Karyawan Terkini</h2>
  ${
    recentEvaluations.length
      ? `<table><thead><tr><th>No</th><th>Kandidat</th><th>Posisi Cocok</th><th>Skor</th><th>Status</th><th>Keahlian Perlu Dipelajari</th><th>Waktu</th></tr></thead><tbody>${evalRows}</tbody></table>`
      : '<p class="muted">Belum ada riwayat evaluasi kandidat.</p>'
  }

  <div class="footer">
    <span>Analitik HRD Talenta — Ringkasan Eksekutif Kesiapan Kompetensi</span>
    <span>Dicetak pada ${escapeHtml(dateLabel)}</span>
  </div>
</body>
</html>`;

  return printHtmlViaHiddenIframe(html);
}
