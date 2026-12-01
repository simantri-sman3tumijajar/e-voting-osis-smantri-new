<template>
  <div class="print-page-wrapper">
    <!-- Top Floating Toolbar (Hidden during Print) -->
    <header class="no-print bg-dark text-white border-bottom shadow-sm sticky-top py-2.5 px-3 px-md-4">
      <div class="container-fluid d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
        
        <!-- Left Title & Breadcrumb -->
        <div class="d-flex align-items-center gap-2.5">
          <button 
            type="button" 
            class="btn btn-sm btn-outline-light d-flex align-items-center gap-1"
            @click="handleCloseOrBack"
            title="Kembali ke Panel Data Siswa"
          >
            <i class="bi bi-arrow-left"></i>
            <span class="d-none d-sm-inline">Kembali</span>
          </button>
          
          <div class="vr bg-white opacity-25 d-none d-sm-block"></div>

          <div>
            <h6 class="fw-bold mb-0 text-white d-flex align-items-center gap-2">
              <i class="bi bi-printer-fill text-primary"></i>
              <span>Cetak Kartu Login Pemilih (A4)</span>
            </h6>
            <small class="text-white-50" style="font-size: 0.75rem;">
              {{ (state.settings.school_name || 'SMAN 3 TUMIJAJAR').toUpperCase() }} &bull; Masa Bhakti {{ state.settings.election_period || '2025/2026' }}
            </small>
          </div>
        </div>

        <!-- Middle Filters -->
        <div class="d-flex flex-wrap align-items-center gap-2">
          <!-- Filter Kelas -->
          <div class="d-flex align-items-center gap-1">
            <label class="small text-white-50 mb-0 d-none d-md-inline" style="font-size: 0.78rem;">Kelas:</label>
            <select v-model="selectedClass" class="form-select form-select-sm bg-secondary bg-opacity-25 text-white border-secondary" style="min-width: 140px;">
              <option value="" class="text-dark">Semua Kelas ({{ state.classes.length }})</option>
              <option v-for="c in state.classes" :key="c.id" :value="c.id" class="text-dark">
                {{ c.name }}
              </option>
            </select>
          </div>

          <!-- Filter Status -->
          <div class="d-flex align-items-center gap-1">
            <label class="small text-white-50 mb-0 d-none d-md-inline" style="font-size: 0.78rem;">Status:</label>
            <select v-model="selectedStatus" class="form-select form-select-sm bg-secondary bg-opacity-25 text-white border-secondary" style="min-width: 130px;">
              <option value="" class="text-dark">Semua Status</option>
              <option value="not_voted" class="text-dark">Belum Memilih</option>
              <option value="voted" class="text-dark">Sudah Memilih</option>
            </select>
          </div>

          <!-- Search Input -->
          <div class="input-group input-group-sm" style="min-width: 160px; max-width: 220px;">
            <input 
              type="text" 
              v-model="searchQuery" 
              class="form-control bg-secondary bg-opacity-25 text-white border-secondary" 
              placeholder="Cari siswa / user..."
            />
            <button 
              v-if="searchQuery" 
              class="btn btn-outline-secondary btn-sm text-white-50" 
              type="button" 
              @click="searchQuery = ''"
            >
              &times;
            </button>
          </div>
        </div>

        <!-- Right Print Actions -->
        <div class="d-flex align-items-center gap-2">
          <div class="text-end text-white-50 small d-none d-xl-block" style="font-size: 0.75rem; line-height: 1.2;">
            <div>Total: <strong class="text-white">{{ targetStudents.length }}</strong> Kartu</div>
            <div>Format: <strong class="text-primary">{{ totalSheets }}</strong> Lembar A4 (12/hal)</div>
          </div>

          <button 
            type="button" 
            class="btn btn-primary btn-sm fw-bold px-3 py-1.5 shadow d-flex align-items-center gap-2 btn-bounce"
            @click="triggerBrowserPrint"
            :disabled="targetStudents.length === 0"
          >
            <i class="bi bi-printer-fill fs-6"></i>
            <span>Cetak / Export PDF ({{ totalSheets }} Lembar)</span>
          </button>
        </div>

      </div>
    </header>

    <!-- Screen Preview Container -->
    <main class="preview-sheets-canvas py-4 px-2">
      <!-- Empty State -->
      <div v-if="targetStudents.length === 0" class="no-print card border-0 shadow-sm p-5 text-center bg-white rounded-4 mx-auto" style="max-width: 480px;">
        <i class="bi bi-people display-4 text-muted mb-2"></i>
        <h6 class="fw-bold text-dark">Tidak Ada Data Siswa</h6>
        <p class="text-muted small mb-0">Tidak ada data siswa yang cocok dengan filter yang Anda tentukan.</p>
      </div>

      <!-- A4 Sheets -->
      <div v-else class="d-flex flex-column gap-4 align-items-center">
        <div 
          v-for="(pageCards, pIndex) in paginatedSheets" 
          :key="pIndex"
          class="a4-sheet-container"
        >
          <!-- Watermark / Page Indicator for Screen -->
          <div class="no-print sheet-screen-label text-muted d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom small">
            <span>
              <i class="bi bi-file-earmark-text text-primary me-1"></i>
              <strong>Lembar A4 Halaman {{ pIndex + 1 }}</strong> dari {{ totalSheets }}
            </span>
            <span class="font-monospace text-secondary">
              210mm &times; 297mm &bull; {{ pageCards.length }} Kartu Persegi Panjang
            </span>
          </div>

          <!-- 12 Cards Grid Layout (2 cols x 6 rows) -->
          <div class="a4-cards-grid">
            <div 
              v-for="student in pageCards" 
              :key="student.id"
              class="voter-card-box"
            >
              <!-- 1. KOP ATAS KARTU -->
              <div class="card-kop-header">
                <!-- Logo SMAN 3 Tumijajar (Kiri) -->
                <img 
                  src="https://iili.io/n54BjS9.png" 
                  alt="Logo Sekolah" 
                  class="kop-logo-img kop-logo-left" 
                />

                <!-- Teks Kop Tengah -->
                <div class="kop-center-text">
                  <div class="kop-h1">KARTU LOGIN PEMILIH</div>
                  <div class="kop-h2">PEMILIHAN KETUA &amp; WAKIL KETUA OSIS</div>
                  <div class="kop-h3">{{ (state.settings.school_name || 'SMAN 3 TUMIJAJAR').toUpperCase() }}</div>
                  <div class="kop-h4">MASA BHAKTI {{ state.settings.election_period || '2025/2026' }}</div>
                </div>

                <!-- Logo OSIS (Kanan) -->
                <img 
                  src="https://iili.io/n54hcEx.png" 
                  alt="Logo OSIS" 
                  class="kop-logo-img kop-logo-right" 
                />
              </div>

              <!-- Garis Pembatas Kop -->
              <div class="kop-line-divider"></div>

              <!-- 2. DATA SISWA -->
              <div class="card-student-body">
                <table class="student-info-table">
                  <tbody>
                    <tr>
                      <td class="info-label">Nama Lengkap</td>
                      <td class="info-colon">:</td>
                      <td class="info-value info-name">{{ student.name }}</td>
                    </tr>
                    <tr>
                      <td class="info-label">Kelas</td>
                      <td class="info-colon">:</td>
                      <td class="info-value">{{ getClassName(student.class_id) }}</td>
                    </tr>
                    <tr>
                      <td class="info-label">Username</td>
                      <td class="info-colon">:</td>
                      <td class="info-value font-mono user-text">{{ student.username }}</td>
                    </tr>
                    <tr>
                      <td class="info-label">Password</td>
                      <td class="info-colon">:</td>
                      <td class="info-value font-mono pass-text">{{ student.password || student.username || '-' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- 3. FOOTER KARTU -->
              <div class="card-motto-footer">
                Satu Siswa Satu Suara &bull; Jaga Kerahasiaan Hak Pilih Anda
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { state, getClassName } from '../../services/store';
import type { Student } from '../../types';

const route = useRoute();
const router = useRouter();

const selectedClass = ref('');
const selectedStatus = ref('');
const searchQuery = ref('');

const CARDS_PER_A4 = 12;

onMounted(() => {
  // Check query params if specified
  if (route.query.class_id && typeof route.query.class_id === 'string') {
    selectedClass.value = route.query.class_id;
  }
  if (route.query.status && typeof route.query.status === 'string') {
    selectedStatus.value = route.query.status;
  }
  if (route.query.search && typeof route.query.search === 'string') {
    searchQuery.value = route.query.search;
  }
  if (route.query.id && typeof route.query.id === 'string') {
    const s = state.students.find(st => st.id === route.query.id);
    if (s) {
      searchQuery.value = s.name;
    }
  }

  // Update title
  document.title = `Cetak Kartu Login Pemilih - ${state.settings.school_name || 'SMAN 3 Tumijajar'}`;
});

function handleCloseOrBack() {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/admin/siswa');
  }
}

// Filtered student list
const targetStudents = computed(() => {
  return state.students.filter(s => {
    // Filter class
    if (selectedClass.value && s.class_id !== selectedClass.value) {
      return false;
    }

    // Filter status
    if (selectedStatus.value === 'voted' && !s.has_voted) return false;
    if (selectedStatus.value === 'not_voted' && s.has_voted) return false;

    // Search
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchUser = (s.username || '').toLowerCase().includes(q);
      const matchClass = getClassName(s.class_id).toLowerCase().includes(q);
      if (!matchName && !matchUser && !matchClass) return false;
    }

    return true;
  });
});

// Group 12 cards per A4 page
const paginatedSheets = computed(() => {
  const list: Student[][] = [];
  const all = targetStudents.value;
  for (let i = 0; i < all.length; i += CARDS_PER_A4) {
    list.push(all.slice(i, i + CARDS_PER_A4));
  }
  return list;
});

const totalSheets = computed(() => {
  return paginatedSheets.value.length || 1;
});

function triggerBrowserPrint() {
  window.print();
}
</script>

<style scoped>
.print-page-wrapper {
  min-height: 100vh;
  background-color: #334155;
}

.preview-sheets-canvas {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Screen A4 Sheet Wrapper */
.a4-sheet-container {
  font-family: "Times New Roman", Times, serif !important;
  width: 210mm;
  min-height: 297mm;
  max-height: 297mm;
  padding: 6mm 5mm 6mm 5mm;
  background-color: #ffffff;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  position: relative;
}

/* 12-Card Grid (2 columns x 6 rows) */
.a4-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 96mm);
  grid-template-rows: repeat(6, 44mm);
  gap: 3mm 4mm;
  justify-content: center;
  width: 100%;
  box-sizing: border-box;
}

/* Individual Voter Card Unit */
.voter-card-box {
  width: 96mm;
  height: 44mm;
  border: 1.5px solid #0f172a;
  border-radius: 3.5px;
  padding: 3mm 3.5mm 2.5mm 3.5mm;
  background: #ffffff;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  page-break-inside: avoid;
  break-inside: avoid;
}

/* KOP HEADER */
.card-kop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3px;
  width: 100%;
}

.kop-logo-img {
  width: 27px;
  height: 27px;
  object-fit: contain;
  flex-shrink: 0;
}

.kop-center-text {
  text-align: center;
  flex-grow: 1;
  line-height: 1.15;
}

.kop-h1 {
  font-size: 7.8pt;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: 0.3px;
}

.kop-h2 {
  font-size: 6.2pt;
  font-weight: 700;
  color: #1e293b;
}

.kop-h3 {
  font-size: 6.8pt;
  font-weight: 800;
  color: #0284c7;
}

.kop-h4 {
  font-size: 5.8pt;
  font-weight: 600;
  color: #475569;
}

/* KOP DIVIDER */
.kop-line-divider {
  border-top: 1.4px solid #0f172a;
  border-bottom: 0.5px solid #0f172a;
  height: 2px;
  margin: 1.5px 0 2.5px 0;
}

/* BODY DATA TABLE */
.card-student-body {
  flex-grow: 1;
  display: flex;
  align-items: center;
}

.student-info-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 6.9pt;
  line-height: 1.3;
}

.student-info-table td {
  padding: 0.5px 1px;
  vertical-align: middle;
}

.info-label {
  width: 28%;
  color: #334155;
  font-weight: 600;
}

.info-colon {
  width: 3%;
  text-align: center;
  font-weight: 700;
  color: #0f172a;
}

.info-value {
  width: 69%;
  color: #0f172a;
}

.info-name {
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 64mm;
  display: inline-block;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.user-text {
  font-weight: 700;
  color: #0f172a;
}

.pass-text {
  font-weight: 800;
  color: #0284c7;
  letter-spacing: 0.3px;
}

/* FOOTER MOTTO */
.card-motto-footer {
  border-top: 0.8px dashed #94a3b8;
  padding-top: 1.5px;
  margin-top: 1.5px;
  text-align: center;
  font-size: 5.5pt;
  font-weight: 600;
  color: #475569;
  letter-spacing: 0.2px;
}

/* ==========================================================================
   PRINT MEDIA RULES: EXACT A4 OUTPUT WITHOUT SCROLLBARS OR OVERLAY INTERFERENCE
   ========================================================================== */
@media print {
  @page {
    size: A4 portrait;
    margin: 6mm 5mm 6mm 5mm;
  }

  body, html, .print-page-wrapper {
    background: transparent !important;
    background-color: #ffffff !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: auto !important;
  }

  .no-print {
    display: none !important;
  }

  .preview-sheets-canvas {
    padding: 0 !important;
    margin: 0 !important;
  }

  .a4-sheet-container {
    box-shadow: none !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 200mm !important;
    min-height: 285mm !important;
    max-height: 285mm !important;
    page-break-after: always !important;
    break-after: page !important;
    overflow: hidden !important;
  }

  .a4-sheet-container:last-child {
    page-break-after: auto !important;
    break-after: auto !important;
  }

  .a4-cards-grid {
    display: grid !important;
    grid-template-columns: repeat(2, 96mm) !important;
    grid-template-rows: repeat(6, 44mm) !important;
    gap: 3mm 4mm !important;
    justify-content: center !important;
  }

  .voter-card-box {
    width: 96mm !important;
    height: 44mm !important;
    border: 1.5px solid #000000 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .kop-h1, .kop-h2, .kop-h3, .kop-h4, .kop-line-divider {
    color: #000000 !important;
    border-color: #000000 !important;
  }

  .pass-text {
    color: #000000 !important;
    font-weight: 900 !important;
  }

  .card-motto-footer {
    color: #000000 !important;
    border-color: #000000 !important;
  }
}
</style>
