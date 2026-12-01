<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div class="modal-dialog-custom modal-xl" style="max-width: 1060px; height: 92vh;">
        <div class="modal-card-custom h-100 d-flex flex-column">
          
          <!-- 1. Modal Header -->
          <div class="modal-header-custom bg-dark text-white flex-shrink-0">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-white text-primary p-2 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 38px; height: 38px;">
                <i class="bi bi-printer-fill fs-5 text-primary"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">Cetak Kartu Login Pemilih</h6>
                <small class="text-white-50" style="font-size: 0.75rem;">
                  Preview Lembar Kertas A4 (12 Kartu Persegi Panjang per Halaman) &bull; {{ (state.settings.school_name || 'SMAN 3 TUMIJAJAR').toUpperCase() }}
                </small>
              </div>
            </div>
            
            <button 
              type="button" 
              class="btn-close btn-close-white" 
              @click="closeModal"
              aria-label="Tutup"
            ></button>
          </div>

          <!-- 2. Controls & Filter Bar -->
          <div class="p-3 bg-light border-bottom flex-shrink-0">
            <div class="row g-2 align-items-center justify-content-between">
              
              <!-- Filters (Class, Status, Search) -->
              <div class="col-12 col-md-8">
                <div class="d-flex flex-wrap align-items-center gap-2">
                  
                  <!-- Filter Kelas / Kategori -->
                  <div class="d-flex align-items-center gap-1">
                    <label class="small text-muted mb-0 fw-semibold" style="font-size: 0.78rem;">Kategori/Kelas:</label>
                    <select v-model="selectedClass" class="form-select form-select-sm" style="min-width: 160px;">
                      <option value="">Semua Pemilih (DPT)</option>
                      <option value="GURU_STAFF">Guru &amp; Warga Sekolah ({{ state.staff.length }})</option>
                      <option v-for="c in state.classes" :key="c.id" :value="c.id">
                        Kelas {{ c.name }}
                      </option>
                    </select>
                  </div>

                  <!-- Filter Status Suara -->
                  <div class="d-flex align-items-center gap-1">
                    <label class="small text-muted mb-0 fw-semibold" style="font-size: 0.78rem;">Status:</label>
                    <select v-model="selectedStatus" class="form-select form-select-sm" style="min-width: 130px;">
                      <option value="all">Semua Status</option>
                      <option value="not_voted">Belum Memilih</option>
                      <option value="voted">Sudah Memilih</option>
                    </select>
                  </div>

                  <!-- Pencarian Nama -->
                  <div class="input-group input-group-sm" style="max-width: 200px;">
                    <span class="input-group-text bg-white border-end-0 text-muted">
                      <i class="bi bi-search"></i>
                    </span>
                    <input 
                      v-model="searchQuery" 
                      type="text" 
                      class="form-control border-start-0" 
                      placeholder="Cari siswa/username..."
                    />
                  </div>

                  <!-- Reset filter button -->
                  <button 
                    v-if="selectedClass || selectedStatus !== 'all' || searchQuery"
                    type="button" 
                    class="btn btn-sm btn-outline-secondary py-1 px-2"
                    @click="resetFilters"
                    title="Reset Filter"
                  >
                    <i class="bi bi-x-circle me-1"></i> Reset
                  </button>

                </div>
              </div>

              <!-- Info Badge -->
              <div class="col-12 col-md-4 text-md-end">
                <span class="badge bg-primary bg-opacity-10 text-primary border border-primary px-3 py-2 rounded-pill small">
                  <i class="bi bi-file-earmark-text-fill me-1"></i>
                  <strong>{{ filteredStudents.length }}</strong> Siswa &bull; <strong>{{ totalPages }}</strong> Lembar A4
                </span>
              </div>

            </div>
          </div>

          <!-- 3. Scrollable Preview Area -->
          <div class="modal-body-custom flex-grow-1 p-3 bg-secondary bg-opacity-10 overflow-y-auto">
            
            <!-- Empty State -->
            <div v-if="filteredStudents.length === 0" class="text-center py-5 bg-white rounded-3 border p-4 my-3">
              <i class="bi bi-person-x display-4 text-muted mb-2"></i>
              <h6 class="fw-bold text-dark">Tidak Ada Data Siswa Ditemukan</h6>
              <p class="text-muted small mb-0">Coba ubah filter kelas, status, atau kata kunci pencarian Anda.</p>
            </div>

            <!-- A4 Sheets Container -->
            <div v-else class="d-flex flex-column align-items-center gap-4 py-2">
              
              <!-- Loop Per Page (A4) -->
              <div 
                v-for="(pageCards, pIndex) in paginatedPages" 
                :key="pIndex"
                class="a4-sheet-preview bg-white shadow-sm rounded-1 p-3 border"
              >
                <!-- Page Info Header -->
                <div class="sheet-page-tag text-muted text-uppercase mb-2 pb-1 border-bottom d-flex justify-content-between" style="font-size: 0.68rem; font-weight: 700; letter-spacing: 0.5px;">
                  <span>Lembar {{ pIndex + 1 }} dari {{ totalPages }} (Kertas A4 Potret - 12 Kartu)</span>
                  <span>{{ state.settings.school_name }}</span>
                </div>

                <!-- 12 Cards Grid (2 Columns x 6 Rows) -->
                <div class="voter-cards-grid">
                  <div 
                    v-for="student in pageCards" 
                    :key="student.id"
                    class="voter-card-item"
                  >
                    <!-- KOP ATAS -->
                    <div class="card-kop">
                      <!-- Logo Sekolah (Kiri) -->
                      <img 
                        src="https://iili.io/n54BjS9.png" 
                        alt="Logo Sekolah" 
                        class="kop-logo kop-logo-left" 
                      />

                      <!-- Kop Text Tengah -->
                      <div class="kop-text">
                        <div class="kop-t1">KARTU LOGIN PEMILIH</div>
                        <div class="kop-t2">PEMILIHAN KETUA &amp; WAKIL KETUA OSIS</div>
                        <div class="kop-t3">{{ (state.settings.school_name || 'SMAN 3 TUMIJAJAR').toUpperCase() }}</div>
                        <div class="kop-t4">MASA BHAKTI {{ state.settings.election_period || '2025/2026' }}</div>
                      </div>

                      <!-- Logo OSIS (Kanan) -->
                      <img 
                        src="https://iili.io/n54hcEx.png" 
                        alt="Logo OSIS" 
                        class="kop-logo kop-logo-right" 
                      />
                    </div>

                    <!-- Garis Pembatas -->
                    <div class="kop-divider"></div>

                    <!-- DATA SISWA -->
                    <div class="card-data">
                      <table class="data-table">
                        <tbody>
                          <tr>
                            <td class="dt-lbl">Nama Lengkap</td>
                            <td class="dt-col">:</td>
                            <td class="dt-val dt-name">{{ student.name }}</td>
                          </tr>
                          <tr>
                            <td class="dt-lbl">{{ (student as any).role_title ? 'Jabatan' : 'Kelas' }}</td>
                            <td class="dt-col">:</td>
                            <td class="dt-val">{{ (student as any).role_title || getClassName(student.class_id) }}</td>
                          </tr>
                          <tr>
                            <td class="dt-lbl">Username</td>
                            <td class="dt-col">:</td>
                            <td class="dt-val dt-cred font-monospace">{{ student.username }}</td>
                          </tr>
                          <tr>
                            <td class="dt-lbl">Password</td>
                            <td class="dt-col">:</td>
                            <td class="dt-val dt-cred font-monospace">{{ student.password }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <!-- FOOTER KARTU -->
                    <div class="card-footer-slogan">
                      Satu Siswa Satu Suara &bull; Jaga Kerahasiaan Hak Pilih Anda
                    </div>

                  </div>
                </div>

              </div>

            </div>

          </div>

          <!-- 4. Modal Footer with Actions -->
          <div class="modal-footer-custom bg-white flex-shrink-0 d-flex align-items-center justify-content-between">
            <div>
              <button 
                type="button" 
                class="btn btn-outline-primary btn-sm d-flex align-items-center gap-1.5"
                @click="openSeparatePrintTab"
                title="Buka Lembar Cetak di Tab Baru Browser"
              >
                <i class="bi bi-box-arrow-up-right"></i>
                <span class="d-none d-sm-inline">Buka Tab Terpisah</span>
              </button>
            </div>

            <div class="d-flex align-items-center gap-2">
              <button 
                type="button" 
                class="btn btn-outline-secondary btn-sm"
                @click="closeModal"
              >
                Tutup
              </button>

              <!-- Main Button: Cetak / Export PDF -->
              <button 
                type="button" 
                class="btn btn-primary btn-sm d-flex align-items-center gap-2 px-3 py-1.5 shadow-sm btn-bounce"
                :disabled="filteredStudents.length === 0 || isPrinting"
                @click="executePrintOrPdf"
              >
                <span v-if="isPrinting" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-printer-fill fs-6"></i>
                <span class="fw-bold">Cetak / Export PDF</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { state, getClassName } from '../services/store';
import { executePrintCards } from '../services/printHelper';
import type { Student } from '../types';

const props = defineProps<{
  show: boolean;
  preSelectedStudentId?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const selectedClass = ref('');
const selectedStatus = ref<'all' | 'voted' | 'not_voted'>('all');
const searchQuery = ref('');
const isPrinting = ref(false);

const CARDS_PER_PAGE = 12;

// Filtered students & staff list
const filteredStudents = computed(() => {
  if (props.preSelectedStudentId) {
    const singleStudent = state.students.find(s => s.id === props.preSelectedStudentId);
    if (singleStudent) return [singleStudent];
    const singleStaff = state.staff.find(st => st.id === props.preSelectedStudentId);
    if (singleStaff) return [singleStaff as any];
  }

  let list: any[] = [...state.students, ...state.staff];

  if (selectedClass.value) {
    if (selectedClass.value === 'GURU_STAFF') {
      list = [...state.staff];
    } else {
      list = list.filter(s => s.class_id === selectedClass.value);
    }
  }

  if (selectedStatus.value === 'voted') {
    list = list.filter(s => s.has_voted);
  } else if (selectedStatus.value === 'not_voted') {
    list = list.filter(s => !s.has_voted);
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase();
    list = list.filter(s => 
      s.name.toLowerCase().includes(q) || 
      (s.role_title && s.role_title.toLowerCase().includes(q)) ||
      (s.username && s.username.toLowerCase().includes(q))
    );
  }

  return list;
});

// Paginated chunks (12 cards per A4 page)
const paginatedPages = computed<Student[][]>(() => {
  const pages: Student[][] = [];
  const list = filteredStudents.value;
  for (let i = 0; i < list.length; i += CARDS_PER_PAGE) {
    pages.push(list.slice(i, i + CARDS_PER_PAGE));
  }
  return pages;
});

const totalPages = computed(() => Math.max(1, paginatedPages.value.length));

function resetFilters() {
  selectedClass.value = '';
  selectedStatus.value = 'all';
  searchQuery.value = '';
}

function closeModal() {
  emit('close');
}

// Open separate dedicated tab
function openSeparatePrintTab() {
  let url = '/admin/cetak-kartu';
  const params = new URLSearchParams();
  if (selectedClass.value) params.append('class_id', selectedClass.value);
  if (selectedStatus.value !== 'all') params.append('status', selectedStatus.value);
  if (searchQuery.value) params.append('q', searchQuery.value);

  const queryStr = params.toString();
  if (queryStr) url += `?${queryStr}`;

  window.open(url, '_blank');
}

// Trigger browser print preview with exact 12 cards per A4 page
async function executePrintOrPdf() {
  if (filteredStudents.value.length === 0) return;
  isPrinting.value = true;

  try {
    await executePrintCards(
      filteredStudents.value,
      state.settings.school_name || 'SMAN 3 TUMIJAJAR',
      state.settings.election_period || '2025/2026'
    );
  } catch (err) {
    console.error('Print trigger error:', err);
  } finally {
    isPrinting.value = false;
  }
}
</script>

<style scoped>
/* A4 Sheet Simulation */
.a4-sheet-preview {
  font-family: "Times New Roman", Times, serif !important;
  width: 100%;
  max-width: 820px;
  background: #ffffff;
  border-radius: 4px;
}

/* 2 Columns x 6 Rows Grid */
.voter-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

@media (max-width: 768px) {
  .voter-cards-grid {
    grid-template-columns: 1fr;
  }
}

/* Single Rectangular Card */
.voter-card-item {
  border: 1px solid #1e293b;
  border-radius: 4px;
  padding: 6px 8px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  min-height: 145px;
}

/* Card KOP Header */
.card-kop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.kop-logo {
  width: 32px;
  height: 32px;
  object-fit: contain;
  flex-shrink: 0;
}

.kop-text {
  flex-grow: 1;
  text-align: center;
  line-height: 1.15;
}

.kop-t1 {
  font-size: 0.72rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: 0.3px;
}

.kop-t2 {
  font-size: 0.58rem;
  font-weight: 700;
  color: #1e3a8a;
}

.kop-t3 {
  font-size: 0.65rem;
  font-weight: 800;
  color: #0f172a;
}

.kop-t4 {
  font-size: 0.55rem;
  font-weight: 600;
  color: #475569;
}

.kop-divider {
  height: 1.5px;
  background: #0f172a;
  margin: 4px 0 6px 0;
}

/* Card Student Info */
.card-data {
  flex-grow: 1;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table td {
  padding: 1.5px 0;
  font-size: 0.72rem;
  line-height: 1.25;
}

.dt-lbl {
  width: 78px;
  color: #475569;
  font-weight: 600;
}

.dt-col {
  width: 10px;
  text-align: center;
  color: #64748b;
}

.dt-val {
  color: #0f172a;
  font-weight: 600;
}

.dt-name {
  font-weight: 700;
  color: #1e293b;
}

.dt-cred {
  font-weight: 700;
  color: #2563eb;
}

/* Card Footer Slogan */
.card-footer-slogan {
  margin-top: 4px;
  padding-top: 3px;
  border-top: 1px dashed #cbd5e1;
  text-align: center;
  font-size: 0.55rem;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.2px;
}
</style>
