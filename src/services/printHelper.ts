import { state, getClassName, electionStats } from './store';
import type { Student } from '../types';

const LOGO_SEKOLAH = 'https://iili.io/n54BjS9.png';
const LOGO_OSIS = 'https://iili.io/n54hcEx.png';
export const CARDS_PER_A4_PAGE = 12;

/**
 * Generate full standalone HTML for A4 Voter Login Cards
 */
export function generateVoterCardsHTML(students: Student[], schoolName = 'SMAN 3 TUMIJAJAR', period = '2025/2026'): string {
  const currentPeriod = period || state.settings.election_period || '2025/2026';
  const currentSchool = schoolName || state.settings.school_name || 'SMAN 3 TUMIJAJAR';

  // Chunk students into pages of 12
  const pages: Student[][] = [];
  for (let i = 0; i < students.length; i += CARDS_PER_A4_PAGE) {
    pages.push(students.slice(i, i + CARDS_PER_A4_PAGE));
  }

  if (pages.length === 0) {
    pages.push([]);
  }

  const pagesHTML = pages.map((pageStudents, pageIndex) => {
    const cardsHTML = pageStudents.map(student => {
      const roleOrClassLabel = (student as any).role_title ? 'Jabatan' : 'Kelas';
      const roleOrClassVal = (student as any).role_title || getClassName(student.class_id);
      const studentPass = student.password || student.username || '-';
      
      return `
        <div class="voter-card">
          <!-- KOP KARTU -->
          <div class="kop-container">
            <img src="${LOGO_SEKOLAH}" class="kop-logo kop-logo-left" alt="Logo Sekolah" />
            <div class="kop-center">
              <div class="kop-line-1">KARTU LOGIN PEMILIH</div>
              <div class="kop-line-2">PEMILIHAN KETUA &amp; WAKIL KETUA OSIS</div>
              <div class="kop-line-3">${currentSchool.toUpperCase()}</div>
              <div class="kop-line-4">MASA BHAKTI ${currentPeriod}</div>
            </div>
            <img src="${LOGO_OSIS}" class="kop-logo kop-logo-right" alt="Logo OSIS" />
          </div>

          <!-- GARIS PEMISAH KOP -->
          <div class="kop-divider"></div>

          <!-- BIODATA KREDENSIAL PEMILIH -->
          <div class="card-data-body">
            <table class="data-table">
              <tbody>
                <tr>
                  <td class="col-label">Nama Lengkap</td>
                  <td class="col-colon">:</td>
                  <td class="col-val text-bold name-val">${escapeHtml(student.name)}</td>
                </tr>
                <tr>
                  <td class="col-label">${escapeHtml(roleOrClassLabel)}</td>
                  <td class="col-colon">:</td>
                  <td class="col-val">${escapeHtml(roleOrClassVal)}</td>
                </tr>
                <tr>
                  <td class="col-label">Username</td>
                  <td class="col-colon">:</td>
                  <td class="col-val font-mono user-val">${escapeHtml(student.username)}</td>
                </tr>
                <tr>
                  <td class="col-label">Password</td>
                  <td class="col-colon">:</td>
                  <td class="col-val font-mono pass-val">${escapeHtml(studentPass)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- FOOTER / MOTTO KARTU -->
          <div class="card-footer-msg">
            Satu Siswa Satu Suara &bull; Jaga Kerahasiaan Hak Pilih Anda
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="a4-page">
        <div class="page-grid">
          ${cardsHTML}
        </div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cetak Kartu Login Pemilih - ${currentSchool}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 6mm 5mm 6mm 5mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: "Times New Roman", Times, serif !important;
      background-color: #f1f5f9;
      color: #000000;
      margin: 0;
      padding: 10px 0;
    }

    /* Screen Preview Container */
    .a4-page {
      width: 200mm;
      min-height: 285mm;
      max-height: 285mm;
      margin: 0 auto 15px auto;
      background: #ffffff;
      padding: 4mm 2mm;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      page-break-after: always;
      break-after: page;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .page-grid {
      display: grid;
      grid-template-columns: repeat(2, 96mm);
      grid-template-rows: repeat(6, 44mm);
      gap: 3mm 4mm;
      justify-content: center;
      width: 100%;
    }

    /* Rectangular Card */
    .voter-card {
      width: 96mm;
      height: 44mm;
      border: 1.5px solid #0f172a;
      border-radius: 3.5px;
      padding: 3mm 3.5mm 2.5mm 3.5mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-inside: avoid;
      break-inside: avoid;
      overflow: hidden;
    }

    /* KOP STYLES */
    .kop-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 3px;
      width: 100%;
    }

    .kop-logo {
      width: 27px;
      height: 27px;
      object-fit: contain;
      flex-shrink: 0;
    }

    .kop-center {
      text-align: center;
      flex-grow: 1;
      line-height: 1.15;
    }

    .kop-line-1 {
      font-size: 7.8pt;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: 0.3px;
    }

    .kop-line-2 {
      font-size: 6.2pt;
      font-weight: 700;
      color: #1e293b;
    }

    .kop-line-3 {
      font-size: 6.8pt;
      font-weight: 800;
      color: #0369a1;
    }

    .kop-line-4 {
      font-size: 5.8pt;
      font-weight: 600;
      color: #334155;
    }

    /* DIVIDER */
    .kop-divider {
      border-top: 1.4px solid #0f172a;
      border-bottom: 0.5px solid #0f172a;
      height: 2px;
      margin: 1.5px 0 2.5px 0;
    }

    /* DATA TABLE */
    .card-data-body {
      flex-grow: 1;
      display: flex;
      align-items: center;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 6.9pt;
      line-height: 1.3;
    }

    .data-table td {
      padding: 0.5px 1px;
      vertical-align: middle;
    }

    .col-label {
      width: 28%;
      color: #334155;
      font-weight: 600;
    }

    .col-colon {
      width: 3%;
      text-align: center;
      font-weight: 700;
    }

    .col-val {
      width: 69%;
      color: #0f172a;
    }

    .text-bold {
      font-weight: 700;
    }

    .name-val {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 64mm;
      display: inline-block;
    }

    .font-mono {
      font-family: Consolas, "Courier New", Courier, monospace;
    }

    .user-val {
      font-weight: 700;
      color: #0f172a;
    }

    .pass-val {
      font-weight: 800;
      color: #0284c7;
      letter-spacing: 0.4px;
    }

    /* FOOTER */
    .card-footer-msg {
      border-top: 0.8px dashed #94a3b8;
      padding-top: 1.5px;
      margin-top: 1.5px;
      text-align: center;
      font-size: 5.5pt;
      font-weight: 600;
      color: #475569;
      letter-spacing: 0.2px;
    }

    /* PRINT RULES */
    @media print {
      body {
        background: transparent !important;
        padding: 0 !important;
        margin: 0 !important;
      }

      .a4-page {
        margin: 0 !important;
        padding: 4mm 2mm !important;
        box-shadow: none !important;
        width: 200mm !important;
        min-height: 285mm !important;
        max-height: 285mm !important;
        page-break-after: always !important;
        break-after: page !important;
      }

      .a4-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }

      .voter-card {
        border-color: #000000 !important;
      }

      .kop-line-1, .kop-line-2, .kop-line-3, .kop-line-4, .kop-divider {
        color: #000000 !important;
        border-color: #000000 !important;
      }

      .pass-val {
        color: #000000 !important;
      }

      .card-footer-msg {
        color: #000000 !important;
        border-color: #000000 !important;
      }
    }
  </style>
</head>
<body>
  ${pagesHTML}
</body>
</html>`;
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Executes a clean browser print via window popup / Blob URL or frame.
 * Directly triggers Chrome's native Print Preview dialog (Cetak / Save as PDF).
 */
export function executePrintCards(students: Student[], schoolName = 'SMAN 3 TUMIJAJAR', period = '2025/2026'): Promise<boolean> {
  return new Promise((resolve) => {
    const htmlContent = generateVoterCardsHTML(students, schoolName, period);

    // Create printable blob URL
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);

    // Try opening popup tab
    const printWin = window.open(blobUrl, '_blank');
    if (printWin) {
      printWin.onload = () => {
        setTimeout(() => {
          printWin.focus();
          printWin.print();
          resolve(true);
        }, 350);
      };
      // Backup trigger
      setTimeout(() => {
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {}
        resolve(true);
      }, 600);
      return;
    }

    // Fallback if popup blocked: use hidden iframe
    const iframeId = '__voter_cards_print_frame__';
    let iframe = document.getElementById(iframeId) as HTMLIFrameElement | null;
    if (iframe) {
      document.body.removeChild(iframe);
    }

    iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      resolve(true);
      return;
    }

    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      try {
        iframe?.contentWindow?.focus();
        iframe?.contentWindow?.print();
      } catch (e) {
        window.print();
      }
      resolve(true);
    }, 400);
  });
}

/**
 * Open cards in a new window/tab for preview or manual printing
 */
export function openCardsInNewWindow(students: Student[], schoolName = 'SMAN 3 TUMIJAJAR', period = '2025/2026') {
  const htmlContent = generateVoterCardsHTML(students, schoolName, period);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const printWindow = window.open(blobUrl, '_blank');
  if (printWindow) {
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 350);
    };
  }
}

/**
 * Generate full standalone HTML for Official Berita Acara
 */
export function generateBeritaAcaraHTML(): string {
  const schoolName = state.settings.school_name || 'SMAN 3 TUMIJAJAR';
  const period = state.settings.election_period || '2025/2026';
  const stats = electionStats.value;

  const todayStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const timeStr = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const sortedCandidates = [...stats.candidateVotes].sort((a, b) => b.votes - a.votes);
  const winner = sortedCandidates.length > 0 && sortedCandidates[0].votes > 0 ? sortedCandidates[0] : null;

  const headmasterName = state.settings.headmaster_name || 'Drs. H. M. Supriyadi, M.Pd.';
  const headmasterNip = state.settings.headmaster_nip || 'NIP. 19680512 199403 1 004';
  const pembinaName = state.settings.pembina_name || 'Budi Santoso, S.Pd.';
  const pembinaNip = state.settings.pembina_nip || 'NIP. 19820315 200801 1 008';

  const candidateRows = sortedCandidates.map((item, index) => {
    const isWinner = winner && item.candidate.id === winner.candidate.id;
    return `
      <tr style="${isWinner ? 'background-color: #f0fdf4;' : ''}">
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-weight: bold;">${item.candidate.candidate_number}</td>
        <td style="padding: 8px; border: 1px solid #000;">
          <strong>${escapeHtml(item.candidate.chairman_name)}</strong>
          <br><small style="color: #4b5563;">& ${escapeHtml(item.candidate.vice_chairman_name)}</small>
        </td>
        <td style="padding: 8px; border: 1px solid #000; font-style: italic; font-size: 10.5pt;">
          "${escapeHtml(item.candidate.slogan || '-')}"
        </td>
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-weight: bold; font-size: 13pt;">
          ${item.votes}
        </td>
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-weight: bold; font-size: 11pt;">
          ${item.percentage}%
        </td>
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-size: 10pt;">
          ${isWinner ? '<span style="color: #15803d; font-weight: bold;">[ TERPILIH ]</span>' : 'Calon Kandidat'}
        </td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Berita Acara Hasil Pemilihan OSIS - ${escapeHtml(schoolName)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 1.5cm 1.8cm 1.5cm 1.8cm;
    }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 11.5pt;
      line-height: 1.4;
      color: #000;
      background: #fff;
      margin: 0;
      padding: 0;
    }
    .kop-surat {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 3px solid #000;
      padding-bottom: 6px;
      margin-bottom: 2px;
    }
    .kop-surat-line {
      border-bottom: 1px solid #000;
      margin-bottom: 16px;
    }
    .logo-kop {
      width: 70px;
      height: 70px;
      object-fit: contain;
    }
    .header-text {
      text-align: center;
      flex-grow: 1;
      padding: 0 10px;
    }
    .header-text h3 {
      margin: 0;
      font-size: 12.5pt;
      font-weight: bold;
      text-transform: uppercase;
    }
    .header-text h2 {
      margin: 3px 0;
      font-size: 17pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .header-text p {
      margin: 0;
      font-size: 9pt;
    }
    .document-title {
      text-align: center;
      margin-bottom: 16px;
    }
    .document-title h4 {
      margin: 0;
      font-size: 12pt;
      font-weight: bold;
      text-decoration: underline;
      text-transform: uppercase;
    }
    .document-title p {
      margin: 2px 0 0 0;
      font-size: 10.5pt;
      font-weight: bold;
    }
    .content-paragraph {
      text-align: justify;
      text-indent: 32px;
      margin-bottom: 10px;
    }
    .table-data {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 14px 0;
    }
    .table-data th {
      background-color: #f3f4f6;
      font-weight: bold;
      text-align: center;
      padding: 7px;
      border: 1px solid #000;
      font-size: 10.5pt;
    }
    .table-summary {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
    }
    .table-summary td {
      padding: 5px 8px;
      font-size: 10.5pt;
    }
    .winner-box {
      border: 2px solid #166534;
      background-color: #f0fdf4;
      padding: 10px 14px;
      border-radius: 6px;
      margin: 14px 0;
      text-align: center;
    }
    .signature-section {
      margin-top: 24px;
      page-break-inside: avoid;
    }
    .sig-table {
      width: 100%;
      border-collapse: collapse;
      text-align: center;
    }
    .sig-table td {
      width: 50%;
      padding: 8px 5px;
      vertical-align: top;
    }
    .sig-space {
      height: 55px;
    }
    @media print {
      body {
        margin: 0;
        background: #fff;
      }
    }
  </style>
</head>
<body>

  <!-- KOP SURAT RESMI -->
  <div class="kop-surat">
    <img src="${LOGO_SEKOLAH}" class="logo-kop" alt="Logo Sekolah" />
    <div class="header-text">
      <h3>PEMERINTAH PROVINSI LAMPUNG</h3>
      <h3>ORGANISASI SISWA INTRA SEKOLAH (OSIS)</h3>
      <h2>${escapeHtml(schoolName)}</h2>
      <p>Alamat: Tiyuh Makarti Suku 003, Kec. Tumijajar, Kab. Tulang Bawang Barat, Lampung 34594</p>
      <p>Website: sman3tumijajar.sch.id &bull; Pos-el: info@sman3tumijajar.sch.id</p>
    </div>
    <img src="${LOGO_OSIS}" class="logo-kop" alt="Logo OSIS" />
  </div>
  <div class="kop-surat-line"></div>

  <!-- JUDUL DOKUMEN -->
  <div class="document-title">
    <h4>BERITA ACARA HASIL REKAPITULASI PENGHITUNGAN SUARA</h4>
    <h4>PEMILIHAN KETUA DAN WAKIL KETUA OSIS PERIODE ${escapeHtml(period)}</h4>
    <p>Nomor: 005 / PAN-PILKETOS / SMAN3-TMJ / ${new Date().getFullYear()}</p>
  </div>

  <!-- PARAGRAF PEMBUKA -->
  <div class="content-paragraph">
    Pada hari ini, <strong>${todayStr}</strong> pukul <strong>${timeStr} WIB</strong>, bertempat di ${escapeHtml(schoolName)}, Panitia Pemilihan Ketua dan Wakil Ketua OSIS bersama Pembina OSIS dan Saksi-Saksi Perwakilan Siswa telah melaksanakan rapat rekapitulasi penghitungan suara Pemilihan Ketua dan Wakil Ketua OSIS Periode ${escapeHtml(period)} secara elektronik (e-Voting eOSIS).
  </div>

  <!-- REKAPITULASI PEMILIH -->
  <p style="margin-bottom: 4px; font-weight: bold;">I. DATA REKAPITULASI PEMILIH &amp; SUARA:</p>
  <table class="table-summary" style="border: 1px solid #000;">
    <tr style="border-bottom: 1px solid #ddd;">
      <td style="width: 58%;">1. Total Daftar Pemilih Tetap (DPT Siswa + Guru &amp; Warga Sekolah)</td>
      <td style="width: 4%;">:</td>
      <td style="font-weight: bold;">${stats.totalDPT} Pemilih <span style="font-size: 9.5pt; font-weight: normal; color: #374151;">(${stats.totalStudentsOnly} Siswa + ${stats.totalStaff} Guru/Warga Sekolah)</span></td>
    </tr>
    <tr style="border-bottom: 1px solid #ddd; background-color: #fafafa;">
      <td>2. Total Pemilih Menggunakan Hak Suara</td>
      <td>:</td>
      <td style="font-weight: bold; color: #166534;">${stats.totalVoted} Pemilih <span style="font-size: 9.5pt; font-weight: normal; color: #374151;">(${stats.totalVotedStudents} Siswa + ${stats.totalVotedStaff} Guru/Warga)</span></td>
    </tr>
    <tr style="border-bottom: 1px solid #ddd;">
      <td>3. Total Perolehan Suara Sah Paslon</td>
      <td>:</td>
      <td style="font-weight: bold; color: #166534;">${stats.totalCandidateVotes} Suara <span style="font-size: 9.5pt; font-weight: normal; color: #374151;">(${stats.totalCandidateVotes > 0 ? '100%' : '0%'} Terhitung Sah)</span></td>
    </tr>
    <tr style="border-bottom: 1px solid #ddd; background-color: #fafafa;">
      <td>4. Pemilih Tidak Menggunakan Hak Suara (Golput)</td>
      <td>:</td>
      <td style="font-weight: bold; color: #991b1b;">${stats.totalNotVoted} Pemilih (${stats.notVotedPercentage}%) <span style="font-size: 9.5pt; font-weight: normal; color: #374151;">(${stats.totalNotVotedStudents} Siswa + ${stats.totalNotVotedStaff} Guru/Warga)</span></td>
    </tr>
    <tr>
      <td>5. Tingkat Partisipasi Pemilihan Total</td>
      <td>:</td>
      <td style="font-weight: bold; color: #1d4ed8;">${stats.participationPercentage}% <span style="font-size: 9.5pt; font-weight: normal; color: #374151;">(dari ${stats.totalDPT} Total DPT)</span></td>
    </tr>
  </table>

  <!-- HASIL PEROLEHAN SUARA -->
  <p style="margin-bottom: 4px; font-weight: bold;">II. HASIL REKAPITULASI PEROLEHAN SUARA PASANGAN CALON:</p>
  <table class="table-data">
    <thead>
      <tr>
        <th style="width: 40px;">No.</th>
        <th>Pasangan Calon Ketua & Wakil Ketua</th>
        <th>Slogan / Visi</th>
        <th style="width: 95px;">Jumlah Suara</th>
        <th style="width: 85px;">Persentase</th>
        <th style="width: 105px;">Keterangan</th>
      </tr>
    </thead>
    <tbody>
      ${candidateRows}
    </tbody>
    <tfoot>
      <tr style="background-color: #f3f4f6; font-weight: bold;">
        <td colspan="3" style="padding: 8px; border: 1px solid #000; text-align: right;">TOTAL SUARA SAH PASANGAN CALON</td>
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-size: 12pt;">${stats.totalCandidateVotes}</td>
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-size: 11pt;">${stats.totalCandidateVotes > 0 ? '100%' : '0%'}</td>
        <td style="text-align: center; padding: 8px; border: 1px solid #000; font-size: 9.5pt;">${stats.voteDiscrepancy === 0 ? 'Sinkron 100%' : `Selisih ${Math.abs(stats.voteDiscrepancy)}`}</td>
      </tr>
    </tfoot>
  </table>

  <!-- PENETAPAN PEMENANG -->
  ${winner ? `
  <div class="winner-box">
    <div style="font-size: 10pt; font-weight: bold; color: #166534; text-transform: uppercase;">
      PASANGAN CALON TERPILIH KETUA & WAKIL KETUA OSIS PERIODE ${escapeHtml(period)}:
    </div>
    <div style="font-size: 13pt; font-weight: bold; margin-top: 3px; color: #000;">
      Paslon Nomor Urut ${winner.candidate.candidate_number} &mdash; ${escapeHtml(winner.candidate.chairman_name)} & ${escapeHtml(winner.candidate.vice_chairman_name)}
    </div>
    <div style="font-size: 9.5pt; margin-top: 2px; color: #374151;">
      Dengan total perolehan <strong>${winner.votes} Suara (${winner.percentage}%)</strong>
    </div>
  </div>
  ` : ''}

  <div class="content-paragraph" style="margin-top: 8px;">
    Demikian Berita Acara Hasil Rekapitulasi Penghitungan Suara ini dibuat dengan sebenarnya dan penuh rasa tanggung jawab untuk dapat dipergunakan sebagaimana mestinya.
  </div>

  <!-- LEMBAR TANDA TANGAN DINAMIS PEJABAT SEKOLAH -->
  <div class="signature-section">
    <table class="sig-table">
      <tr>
        <td style="text-align: center; width: 50%;">
          <p style="margin-bottom: 2px;">Mengetahui,</p>
          <p style="margin: 0 0 2px 0;">Pembina OSIS & Kesiswaan,</p>
          <div class="sig-space"></div>
          <p style="font-weight: bold; text-decoration: underline; margin: 0;">${escapeHtml(pembinaName)}</p>
          <p style="font-size: 9pt; margin: 2px 0 0 0;">${escapeHtml(pembinaNip)}</p>
        </td>
        <td style="text-align: center; width: 50%;">
          <p style="margin-bottom: 2px;">Tumijajar, ${todayStr}</p>
          <p style="margin: 0 0 2px 0;">Kepala ${escapeHtml(schoolName)},</p>
          <div class="sig-space"></div>
          <p style="font-weight: bold; text-decoration: underline; margin: 0;">${escapeHtml(headmasterName)}</p>
          <p style="font-size: 9pt; margin: 2px 0 0 0;">${escapeHtml(headmasterNip)}</p>
        </td>
      </tr>
    </table>
  </div>

</body>
</html>`;
}

/**
 * Execute print for Official Berita Acara via Blob popup / print window
 */
export function executePrintBeritaAcara(): Promise<boolean> {
  return new Promise((resolve) => {
    const htmlContent = generateBeritaAcaraHTML();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);

    const printWin = window.open(blobUrl, '_blank');
    if (printWin) {
      printWin.onload = () => {
        setTimeout(() => {
          printWin.focus();
          printWin.print();
          resolve(true);
        }, 350);
      };
      setTimeout(() => {
        try {
          printWin.focus();
          printWin.print();
        } catch (e) {}
        resolve(true);
      }, 600);
      return;
    }

    // Fallback if popup blocked
    const iframeId = '__berita_acara_print_frame__';
    let iframe = document.getElementById(iframeId) as HTMLIFrameElement | null;
    if (iframe) {
      document.body.removeChild(iframe);
    }

    iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      resolve(true);
      return;
    }

    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      try {
        iframe?.contentWindow?.focus();
        iframe?.contentWindow?.print();
      } catch (e) {
        window.print();
      }
      resolve(true);
    }, 400);
  });
}
