<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div class="modal-dialog-custom modal-xl" style="max-width: 960px;">
        <div class="modal-card-custom">
          
          <!-- Modal Header -->
          <div class="modal-header-custom bg-dark text-white">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-white text-success p-2 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 38px; height: 38px;">
                <i class="bi bi-file-earmark-excel-fill fs-5 text-success"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">Impor Data Pemilih (Excel / CSV)</h6>
                <small class="text-white-50" style="font-size: 0.75rem;">Tambahkan data pemilih DPT siswa melalui file Microsoft Excel (.xlsx, .xls) atau CSV</small>
              </div>
            </div>
            <button 
              type="button" 
              class="btn-close btn-close-white" 
              :disabled="isProcessing"
              @click="closeModal"
              aria-label="Tutup"
            ></button>
          </div>

          <!-- Modal Body -->
          <div class="modal-body-custom p-4">
            
            <!-- Global Feedback Alert -->
            <div v-if="feedbackMsg" class="alert alert-dismissible fade show d-flex align-items-center gap-2 py-2 px-3 mb-3" :class="feedbackType === 'success' ? 'alert-success' : 'alert-danger'">
              <i class="bi fs-5" :class="feedbackType === 'success' ? 'bi-check-circle-fill text-success' : 'bi-exclamation-triangle-fill text-danger'"></i>
              <div class="small flex-grow-1 fw-semibold">{{ feedbackMsg }}</div>
              <button type="button" class="btn-close p-2" @click="feedbackMsg = ''"></button>
            </div>

            <div class="row g-4">
              
              <!-- Left: Guide & Template Download -->
              <div class="col-12 col-lg-5">
                <div class="p-3 bg-light rounded-3 border h-100 d-flex flex-column justify-content-between">
                  <div>
                    <h6 class="fw-bold text-dark d-flex align-items-center gap-2 mb-2">
                      <i class="bi bi-info-circle text-primary"></i>
                      <span>Petunjuk Format Excel Siswa</span>
                    </h6>
                    <p class="text-secondary small mb-3 leading-relaxed">
                      Pastikan file Excel (.xlsx / .xls / .csv) memiliki kolom nama siswa. Kolom kelas, username, password, NISN, dan tanggal lahir bersifat opsional (akan otomatis dibuatkan jika kosong).
                    </p>

                    <div class="table-responsive rounded-2 border bg-white mb-3">
                      <table class="table table-sm table-bordered mb-0 text-center" style="font-size: 0.75rem;">
                        <thead class="table-light">
                          <tr>
                            <th>Nama (Wajib)</th>
                            <th>Kelas</th>
                            <th>Username</th>
                            <th>Password</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td class="text-start">Ahmad Faiz Al-Faruq</td>
                            <td>X MIPA 1</td>
                            <td>104829</td>
                            <td>104829</td>
                          </tr>
                          <tr>
                            <td class="text-start">Beatrix Natalia Siregar</td>
                            <td>X MIPA 1</td>
                            <td>205914</td>
                            <td>205914</td>
                          </tr>
                          <tr>
                            <td class="text-start">Citra Dewi Anggraini</td>
                            <td>XI IPS 1</td>
                            <td>308472</td>
                            <td>308472</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <button 
                      type="button" 
                      class="btn btn-outline-success btn-sm w-100 d-flex align-items-center justify-content-center gap-2 shadow-xs btn-bounce py-2 fw-semibold"
                      @click="downloadSampleExcelTemplate"
                    >
                      <i class="bi bi-file-earmark-arrow-down-fill text-success fs-6"></i>
                      <span>Unduh Contoh Template Excel Siswa</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Right: File Dropzone & Parsed Preview -->
              <div class="col-12 col-lg-7">
                
                <!-- Dropzone -->
                <div 
                  class="border-2 border-dashed rounded-4 p-4 text-center cursor-pointer transition-all bg-white"
                  :class="{ 'border-primary bg-primary bg-opacity-10': isDragging, 'border-secondary border-opacity-50': !isDragging }"
                  @dragover.prevent="isDragging = true"
                  @dragleave.prevent="isDragging = false"
                  @drop.prevent="handleExcelDrop"
                  @click="triggerExcelFileInput"
                >
                  <input 
                    type="file" 
                    ref="excelFileInputRef" 
                    class="d-none" 
                    accept=".xlsx, .xls, .csv" 
                    @change="handleExcelFileSelect"
                  />

                  <div class="d-inline-flex p-3 rounded-circle bg-success bg-opacity-10 text-success mb-2">
                    <i class="bi bi-file-earmark-spreadsheet-fill fs-2"></i>
                  </div>
                  <h6 class="fw-bold text-dark mb-1">
                    {{ excelFileName ? excelFileName : 'Klik atau Tarik File Excel ke Sini' }}
                  </h6>
                  <p class="text-muted small mb-0">
                    Mendukung format Microsoft Excel (.xlsx, .xls) dan CSV
                  </p>
                </div>

                <!-- Parsed Preview Table -->
                <div v-if="parsedExcelData.length > 0" class="mt-3 animate-fade-in">
                  <div class="d-flex align-items-center justify-content-between mb-2">
                    <span class="badge bg-success bg-opacity-10 text-success border border-success px-2.5 py-1.5 rounded-pill small">
                      <i class="bi bi-check2-circle me-1"></i> {{ parsedExcelData.length }} Siswa Siap Diimpor
                    </span>
                    <button 
                      type="button" 
                      class="btn btn-link btn-sm text-danger p-0 text-decoration-none"
                      @click="clearExcelParsed"
                    >
                      <i class="bi bi-trash me-1"></i> Bersihkan
                    </button>
                  </div>

                  <div class="table-responsive border rounded-3 bg-white" style="max-height: 250px; overflow-y: auto;">
                    <table class="table table-sm table-hover mb-0 text-nowrap align-middle" style="font-size: 0.8rem;">
                      <thead class="table-light sticky-top">
                        <tr>
                          <th style="width: 40px;">No</th>
                          <th>Nama Siswa</th>
                          <th>Kelas</th>
                          <th>Username</th>
                          <th>Password</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(item, idx) in parsedExcelData" :key="idx">
                          <td class="text-center text-muted">{{ idx + 1 }}</td>
                          <td class="fw-semibold text-dark">{{ item.name }}</td>
                          <td>
                            <span class="badge bg-light text-dark border">{{ item.class_name || 'Otomatis' }}</span>
                          </td>
                          <td class="font-monospace text-primary small">{{ item.username }}</td>
                          <td class="font-monospace text-secondary small">{{ item.password }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>

          </div>

          <!-- Modal Footer -->
          <div class="modal-footer-custom bg-white">
            <button 
              type="button" 
              class="btn btn-outline-secondary btn-sm px-3"
              :disabled="isProcessing"
              @click="closeModal"
            >
              Batal
            </button>

            <!-- Save Excel Button -->
            <button 
              type="button" 
              class="btn btn-success btn-sm d-flex align-items-center gap-1.5 shadow-sm btn-bounce px-3 py-1.5 fw-bold"
              :disabled="parsedExcelData.length === 0 || isProcessing"
              @click="saveExcelImport"
            >
              <span v-if="isProcessing" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check2-circle"></i>
              <span>Simpan {{ parsedExcelData.length > 0 ? `(${parsedExcelData.length})` : '' }} Data Pemilih ke Sistem</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { state, bulkImportStudents, generateVoterCode6Digits } from '../services/store';
import * as XLSX from 'xlsx';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'success', count: number): void;
}>();

const isProcessing = ref(false);
const feedbackMsg = ref('');
const feedbackType = ref<'success' | 'error'>('success');

// ==========================================
// EXCEL IMPORT STATE
// ==========================================
const isDragging = ref(false);
const excelFileInputRef = ref<HTMLInputElement | null>(null);
const excelFileName = ref('');
const parsedExcelData = ref<Array<{ name: string; class_name: string; username: string; password: string; nisn?: string; birth_date?: string }>>([]);

function triggerExcelFileInput() {
  excelFileInputRef.value?.click();
}

function handleExcelDrop(e: DragEvent) {
  isDragging.value = false;
  if (e.dataTransfer?.files && e.dataTransfer.files[0]) {
    processExcelFile(e.dataTransfer.files[0]);
  }
}

function handleExcelFileSelect(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    processExcelFile(target.files[0]);
  }
}

function processExcelFile(file: File) {
  excelFileName.value = file.name;
  isProcessing.value = true;
  feedbackMsg.value = '';

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      if (rows.length < 2) {
        feedbackType.value = 'error';
        feedbackMsg.value = 'File Excel tidak memiliki baris data yang cukup.';
        isProcessing.value = false;
        return;
      }

      const headers: string[] = (rows[0] as string[]).map(h => (h || '').toString().toLowerCase().trim());
      
      let nameIdx = headers.findIndex(h => h.includes('nama') || h.includes('name') || h.includes('siswa'));
      let classIdx = headers.findIndex(h => h.includes('kelas') || h.includes('class') || h.includes('rombel'));
      let userIdx = headers.findIndex(h => h.includes('user') || h.includes('username'));
      let passIdx = headers.findIndex(h => h.includes('pass') || h.includes('sandi') || h.includes('kode'));
      let nisnIdx = headers.findIndex(h => h.includes('nisn') || h.includes('nis'));
      let birthIdx = headers.findIndex(h => h.includes('lahir') || h.includes('birth') || h.includes('tgl'));

      if (nameIdx === -1) {
        nameIdx = 0; // default first column
      }

      const parsed: Array<{ name: string; class_name: string; username: string; password: string; nisn?: string; birth_date?: string }> = [];
      const usedCodes = new Set<string>();

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;
        const nameVal = row[nameIdx]?.toString().trim();
        if (!nameVal) continue;

        const classVal = classIdx !== -1 && row[classIdx] ? row[classIdx].toString().trim() : (state.classes[0]?.name || 'Umum');
        const rawUser = userIdx !== -1 && row[userIdx] ? row[userIdx].toString().trim() : '';
        const rawPass = passIdx !== -1 && row[passIdx] ? row[passIdx].toString().trim() : '';
        const autoCode = (!rawUser || !rawPass) ? generateVoterCode6Digits(usedCodes) : '';
        const userVal = rawUser || (/^\d{6}$/.test(rawPass) ? rawPass : autoCode);
        const passVal = rawPass || (/^\d{6}$/.test(userVal) ? userVal : autoCode);
        usedCodes.add(userVal);
        usedCodes.add(passVal);
        const nisnVal = nisnIdx !== -1 && row[nisnIdx] ? row[nisnIdx].toString().trim() : undefined;
        const birthVal = birthIdx !== -1 && row[birthIdx] ? row[birthIdx].toString().trim() : undefined;

        parsed.push({
          name: nameVal,
          class_name: classVal,
          username: userVal,
          password: passVal,
          nisn: nisnVal,
          birth_date: birthVal,
        });
      }

      parsedExcelData.value = parsed;
      feedbackType.value = 'success';
      feedbackMsg.value = `Berhasil membaca ${parsed.length} data siswa dari file Excel.`;
    } catch (err: any) {
      feedbackType.value = 'error';
      feedbackMsg.value = `Gagal membaca file Excel: ${err?.message || 'Format berkas tidak sesuai'}`;
    } finally {
      isProcessing.value = false;
    }
  };

  reader.onerror = () => {
    feedbackType.value = 'error';
    feedbackMsg.value = 'Gagal membaca berkas dari penyimpanan lokal.';
    isProcessing.value = false;
  };

  reader.readAsArrayBuffer(file);
}

function clearExcelParsed() {
  parsedExcelData.value = [];
  excelFileName.value = '';
  if (excelFileInputRef.value) excelFileInputRef.value.value = '';
}

function downloadSampleExcelTemplate() {
  const sampleData = [
    { 'Nama Lengkap': 'Ahmad Faiz Al-Faruq', 'Kelas': 'X MIPA 1', 'Username': '104829', 'Password': '104829', 'NISN': '0061234567', 'Tanggal Lahir': '2008-05-12' },
    { 'Nama Lengkap': 'Beatrix Natalia Siregar', 'Kelas': 'X MIPA 1', 'Username': '205914', 'Password': '205914', 'NISN': '0061234568', 'Tanggal Lahir': '2008-08-20' },
    { 'Nama Lengkap': 'Citra Dewi Anggraini', 'Kelas': 'XI IPS 1', 'Username': '308472', 'Password': '308472', 'NISN': '0059876543', 'Tanggal Lahir': '2007-03-15' },
    { 'Nama Lengkap': 'Dimas Satria Wibowo', 'Kelas': 'XI IPS 1', 'Username': '419605', 'Password': '419605', 'NISN': '0059876544', 'Tanggal Lahir': '2007-11-28' },
    { 'Nama Lengkap': 'Eka Nur Azizah', 'Kelas': 'XII MIPA 2', 'Username': '527381', 'Password': '527381', 'NISN': '0047654321', 'Tanggal Lahir': '2006-09-09' },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Siswa Pemilih');
  XLSX.writeFile(wb, 'Format_Impor_DPT_Siswa_eOSIS.xlsx');
}

async function saveExcelImport() {
  if (parsedExcelData.value.length === 0) return;
  isProcessing.value = true;

  try {
    const result = await bulkImportStudents(parsedExcelData.value);
    emit('success', result.added);
    closeModal();
  } catch (err: any) {
    feedbackType.value = 'error';
    feedbackMsg.value = `Gagal menyimpan data: ${err?.message}`;
  } finally {
    isProcessing.value = false;
  }
}

function closeModal() {
  if (isProcessing.value) return;
  clearExcelParsed();
  feedbackMsg.value = '';
  emit('close');
}

watch(
  () => props.show,
  (val) => {
    if (!val) {
      clearExcelParsed();
      feedbackMsg.value = '';
    }
  }
);
</script>
