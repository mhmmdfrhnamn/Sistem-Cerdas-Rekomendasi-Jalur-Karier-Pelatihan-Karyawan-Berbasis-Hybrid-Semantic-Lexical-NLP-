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
  @page { size: A4 portrait; margin: 18mm 16mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Segoe UI', -apple-system, Arial, sans-serif; color: #111827; margin: 0; padding: 0; background: #fff; font-size: 11px; line-height: 1.55; }

  /* Minimalist Executive Header */
  .doc-header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 16px; border-bottom: 2px solid #072F1F; margin-bottom: 24px; gap: 16px; }
  .brand-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .brand-dot { width: 10px; height: 10px; border-radius: 3px; background: #072F1F; display: inline-block; }
  .brand { font-size: 13px; font-weight: 800; color: #072F1F; letter-spacing: -0.01em; }
  .doc-title { font-size: 19px; font-weight: 800; color: #051C12; letter-spacing: -0.02em; margin: 0; line-height: 1.25; }
  .doc-sub { font-size: 11px; color: #64748B; margin-top: 4px; }
  .doc-meta { text-align: right; font-size: 10.5px; color: #64748B; white-space: nowrap; line-height: 1.6; }
  .doc-meta strong { color: #0F172A; font-weight: 600; }

  /* Section Headings */
  h2 { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #072F1F; margin: 26px 0 12px; }

  /* Clean Metric / Info Strip */
  .info-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; padding: 14px 0; border-top: 1px solid #E5E7EB; border-bottom: 1px solid #E5E7EB; margin-bottom: 8px; }
  .info-label { font-size: 9.5px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
  .info-val { font-size: 12.5px; font-weight: 700; color: #0F172A; word-break: break-word; overflow-wrap: anywhere; }
  .info-val-lg { font-size: 16px; font-weight: 800; color: #051C12; }

  /* Clean Pills */
  .pill { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 10px; font-weight: 600; background: #F1F5F9; color: #1E293B; margin: 0 6px 6px 0; }
  .pill-ok { background: #ECFDF5; color: #047857; }
  .pill-gap { background: #FFFBEB; color: #B45309; }

  /* Two-Column Clean Blocks */
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; page-break-inside: avoid; }
  .panel { border-radius: 10px; padding: 14px 16px; border: 1px solid #E5E7EB; background: #FAFAFA; }
  .panel-ok { background: #F8FDF9; border-color: #D1FAE5; }
  .panel-gap { background: #FFFDF5; border-color: #FEF3C7; }
  .panel-title { font-size: 10.5px; font-weight: 700; margin-bottom: 8px; }

  /* Career Match Cards */
  .rec-card { border: 1px solid #E5E7EB; border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; page-break-inside: avoid; }
  .rec-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 6px; }
  .rec-head h3 { margin: 2px 0 0; font-size: 13.5px; font-weight: 700; color: #051C12; }
  .rank { font-size: 10px; font-weight: 600; color: #64748B; }
  .score-tag { font-size: 12px; font-weight: 800; color: #072F1F; background: #ECFDF5; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
  .desc { font-size: 10.5px; color: #475569; margin: 0 0 10px; }

  /* Minimalist Borderless-Vertical Table */
  table { width: 100%; border-collapse: collapse; font-size: 10.5px; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th { text-align: left; padding: 9px 10px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748B; border-bottom: 1.5px solid #CBD5E1; white-space: nowrap; }
  td { padding: 10px 10px; border-bottom: 1px solid #F1F5F9; vertical-align: top; color: #1E293B; }
  tbody tr:last-child td { border-bottom: none; }
  .nowrap { white-space: nowrap; }
  .col-no { width: 28px; color: #64748B; white-space: nowrap; }
  .muted { font-size: 10.5px; color: #64748B; }
  .ok-text { color: #047857; font-weight: 600; }
  .warn-text { color: #B45309; font-weight: 600; }

  /* Footnote & Footer */
  .note-box { margin-top: 22px; padding: 12px 14px; border-left: 3px solid #072F1F; background: #F8FAFC; font-size: 10px; color: #475569; page-break-inside: avoid; }
  .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #E5E7EB; font-size: 9.5px; color: #94A3B8; display: flex; justify-content: space-between; }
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
          <div class="score-tag">${Math.round(rec.overall_match_percentage)}% Cocok</div>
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
            <div class="info-label">Perlu Ditingkatkan (${rec.missing_skills.length})</div>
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
        <td class="col-no">${idx + 1}</td>
        <td><strong>${escapeHtml(crs.title)}</strong></td>
        <td>${escapeHtml(crs.target_skill)}</td>
        <td>${escapeHtml(crs.platform)}</td>
        <td class="nowrap">${crs.duration_hours} Jam</td>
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
  <div class="doc-header">
    <div>
      <div class="brand-row"><span class="brand-dot"></span><span class="brand">Talenta</span></div>
      <h1 class="doc-title">Laporan Pemetaan Karier</h1>
      <div class="doc-sub">Ringkasan rekomendasi posisi &amp; rencana belajar personal</div>
    </div>
    <div class="doc-meta">
      <div>Kandidat: <strong>${escapeHtml(displayName)}</strong></div>
      <div>Tanggal: <strong>${escapeHtml(dateLabel)}</strong></div>
    </div>
  </div>

  <h2>Keahlian Terdeteksi (${result.extracted_skills.length})</h2>
  <div>${skillsHtml || '<span class="muted">Tidak ada keahlian tercatat.</span>'}</div>

  <h2>3 Rekomendasi Posisi Karier Teratas</h2>
  ${recsHtml}

  <h2>Rekomendasi Kursus Gratis</h2>
  ${
    result.recommended_courses.length
      ? `<table><thead><tr><th class="col-no">No</th><th>Judul Kursus</th><th>Target Skill</th><th>Platform</th><th>Durasi</th></tr></thead><tbody>${coursesHtml}</tbody></table>`
      : '<p class="muted">Belum ada rekomendasi kursus tambahan.</p>'
  }

  <div class="footer">
    <span>Talenta — Pemetaan Karier &amp; Pelatihan Cerdas</span>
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

  const hasMissing = recommendation.missing_skills.length > 0;
  const missingHtml = hasMissing
    ? recommendation.missing_skills.map((s) => `<span class="pill pill-gap">${escapeHtml(s)}</span>`).join('')
    : '<span class="ok-text">Semua keahlian utama untuk posisi ini sudah terpenuhi.</span>';

  const coursesRows = courses
    .map(
      (crs, idx) => `
      <tr>
        <td class="col-no">${idx + 1}</td>
        <td class="nowrap"><strong>${escapeHtml(crs.target_skill)}</strong></td>
        <td>${escapeHtml(crs.title)}</td>
        <td>${escapeHtml(crs.platform)}</td>
        <td class="nowrap">${crs.duration_hours} Jam</td>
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
  <div class="doc-header">
    <div>
      <div class="brand-row"><span class="brand-dot"></span><span class="brand">Talenta</span></div>
      <h1 class="doc-title">Laporan Rencana Belajar Individu</h1>
      <div class="doc-sub">Rekomendasi karier &amp; peningkatan keahlian personal</div>
    </div>
    <div class="doc-meta">
      <div>Ref: <strong>${escapeHtml(refCode)}</strong></div>
      <div>Tanggal: <strong>${escapeHtml(dateLabel)}</strong></div>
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
      <div class="info-val">${escapeHtml(recommendation.division)} · ${escapeHtml(recommendation.career_level)}</div>
    </div>
    <div>
      <div class="info-label">Skor Kecocokan</div>
      <div class="info-val-lg" style="color:#072F1F;">${recommendation.overall_match_percentage}%</div>
    </div>
  </div>

  <h2>1. Ringkasan Kecocokan Keahlian</h2>
  <div class="two-col">
    <div class="panel panel-ok">
      <div class="panel-title" style="color:#047857;">✓ Keahlian Terpenuhi (${recommendation.matched_skills.length})</div>
      <div>${matchedHtml}</div>
    </div>
    <div class="panel ${hasMissing ? 'panel-gap' : 'panel-ok'}">
      <div class="panel-title" style="color:${hasMissing ? '#B45309' : '#047857'};">
        ${hasMissing ? '•' : '✓'} Perlu Ditingkatkan (${recommendation.missing_skills.length})
      </div>
      <div>${missingHtml}</div>
    </div>
  </div>

  <h2>2. Rencana Pelatihan &amp; Kursus Gratis</h2>
  ${
    courses.length
      ? `<table><thead><tr><th class="col-no">No</th><th>Target Skill</th><th>Judul Modul Pelatihan</th><th>Platform</th><th>Durasi</th></tr></thead><tbody>${coursesRows}</tbody></table>`
      : '<p class="muted">Tidak ada modul kursus tambahan yang diperlukan saat ini.</p>'
  }

  <div class="note-box">
    <strong>Catatan Penilaian:</strong> Skor kecocokan dihitung dari perbandingan daftar keahlian (${Math.round(alphaWeight * 100)}%) dan kesesuaian konteks pengalaman (${Math.round((1 - alphaWeight) * 100)}%) terhadap standar posisi target.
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
        <td class="col-no">${idx + 1}</td>
        <td><strong>${escapeHtml(item.skill)}</strong></td>
        <td class="nowrap">${item.count} kandidat</td>
        <td class="nowrap">${idx < 2 ? '<span class="warn-text">Prioritas Tinggi</span>' : '<span class="muted">Prioritas Menengah</span>'}</td>
      </tr>`
    )
    .join('');

  const evalRows = recentEvaluations
    .map((item, idx) => {
      const candidate = formatCandidateDisplayName(item.candidate_name || item.name || 'Kandidat');
      const hasMissing = Array.isArray(item.missing_skills) && item.missing_skills.length > 0;
      const missingText = hasMissing ? item.missing_skills.join(', ') : 'Semua Terpenuhi';
      const qualified = item.is_qualified !== false;
      const statusShort = qualified ? 'Siap' : 'Perlu Kursus';
      return `
      <tr>
        <td class="col-no">${idx + 1}</td>
        <td><strong>${escapeHtml(candidate)}</strong></td>
        <td>${escapeHtml(item.top_role || item.role || '-')}</td>
        <td class="nowrap"><strong>${item.match_score ?? item.score ?? 0}%</strong></td>
        <td class="nowrap"><span class="${qualified ? 'ok-text' : 'warn-text'}">${statusShort}</span></td>
        <td><span class="${hasMissing ? 'warn-text' : 'ok-text'}">${escapeHtml(missingText)}</span></td>
        <td class="nowrap muted">${escapeHtml(item.created_at || item.date || '-')}</td>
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
  <div class="doc-header">
    <div>
      <div class="brand-row"><span class="brand-dot"></span><span class="brand">Talenta</span></div>
      <h1 class="doc-title">Laporan Kesiapan Kompetensi HRD</h1>
      <div class="doc-sub">Prioritas pelatihan utama saat ini: <strong>${escapeHtml(prioritySkill)}</strong></div>
    </div>
    <div class="doc-meta">
      <div>Tanggal Cetak: <strong>${escapeHtml(dateLabel)}</strong></div>
      <div>Total Data: <strong>${totalEval} Evaluasi</strong></div>
    </div>
  </div>

  <div class="info-grid">
    <div>
      <div class="info-label">Total Evaluasi CV</div>
      <div class="info-val-lg">${totalEval} <span class="muted">Kandidat</span></div>
    </div>
    <div>
      <div class="info-label">Kandidat Siap Kerja</div>
      <div class="info-val-lg" style="color:#047857;">${qualifiedPct}%</div>
    </div>
    <div>
      <div class="info-label">Rata-rata Skill Kurang</div>
      <div class="info-val-lg">${avgGap} <span class="muted">Skill/Org</span></div>
    </div>
    <div>
      <div class="info-label">Kepuasan Rekomendasi</div>
      <div class="info-val-lg" style="color:#072F1F;">${feedbackTotal > 0 ? `${feedbackRate}%` : '—'}</div>
    </div>
  </div>

  <h2>1. Prioritas Kebutuhan Pelatihan Tim</h2>
  ${
    topMissingSkills.length
      ? `<table><thead><tr><th class="col-no">No</th><th>Keahlian Dibutuhkan</th><th>Jumlah</th><th>Prioritas</th></tr></thead><tbody>${skillRows}</tbody></table>`
      : '<p class="muted">Belum ada data kesenjangan keahlian.</p>'
  }

  <h2>2. Daftar Evaluasi Kandidat &amp; Karyawan Terkini</h2>
  ${
    recentEvaluations.length
      ? `<table><thead><tr><th class="col-no">No</th><th>Kandidat</th><th>Posisi Cocok</th><th>Skor</th><th>Status</th><th>Keahlian Perlu Dipelajari</th><th>Waktu</th></tr></thead><tbody>${evalRows}</tbody></table>`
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
