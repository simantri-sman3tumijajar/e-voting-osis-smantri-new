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
                <h6 class="modal-title fw-bold mb-0 text-white">Impor Data Guru / Warga Sekolah (Excel / CSV)</h6>
                <small class="text-white-50" style="font-size: 0.75rem;">Tambahkan data pemilih guru, staf tata usaha, dan pegawai melalui file Excel (.xlsx, .xls) atau CSV</small>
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
                      <span>Petunjuk Format Excel Guru/Staf</span>
                    </h6>
                    <p class="text-secondary small mb-3 leading-relaxed">
                      Pastikan file Excel (.xlsx / .xls / .csv) memiliki kolom nama dan jabatan. Kolom username dan password bersifat opsional (akan otomatis dibuatkan jika kosong).
                    </p>

                    <div class="table-responsive rounded-2 border bg-white mb-3">
                      <table class="table table-sm table-bordered mb-0 text-center" style="font-size: 0.75rem;">
                        <thead class="table-light">
                          <tr>
                            <th>Nama Lengkap</th>
                            <th>Jabatan</th>
                            <th>Username</th>
                            <th>Password</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td class="text-start">Drs. H. M. Supriyadi, M.Pd.</td>
                            <td>Kepala Sekolah</td>
                            <td>614820</td>
                            <td>614820</td>
                          </tr>
                          <tr>
                            <td class="text-start">Budi Santoso, S.Pd.</td>
                            <td>Guru / Pembina</td>
                            <td>725931</td>
                            <td>725931</td>
                          </tr>
                          <tr>
                            <td class="text-start">Siti Rahmawati, S.Kom.</td>
                            <td>Guru</td>
                            <td>839104</td>
                            <td>839104</td>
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
                      <span>Unduh Template Excel Guru/Staf</span>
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
                      <i class="bi bi-check2-circle me-1"></i> {{ parsedExcelData.length }} Guru/Staf Siap Diimpor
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
                          <th>Nama Lengkap</th>
                          <th>Jabatan</th>
                          <th>Username</th>
                          <th>Password</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(item, idx) in parsedExcelData" :key="idx">
                          <td class="text-center text-muted">{{ idx + 1 }}</td>
                          <td class="fw-semibold text-dark">{{ item.name }}</td>
                          <td>
                            <span class="badge bg-light text-dark border">{{ item.role_title || 'Guru' }}</span>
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
              <span>Simpan {{ parsedExcelData.length > 0 ? `(${parsedExcelData.length})` : '' }} Data Guru/Staf ke Sistem</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { bulkImportStaff, generateVoterCode6Digits } from '../services/store';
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
const parsedExcelData = ref<Array<{ name: string; role_title: string; username: string; password: string }>>([]);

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
      
      let nameIdx = headers.findIndex(h => h.includes('nama') || h.includes('name') || h.includes('guru') || h.includes('staf'));
      let roleIdx = headers.findIndex(h => h.includes('jabatan') || h.includes('role') || h.includes('posisi') || h.includes('tugas'));
      let userIdx = headers.findIndex(h => h.includes('user') || h.includes('nip') || h.includes('username'));
      let passIdx = headers.findIndex(h => h.includes('pass') || h.includes('sandi') || h.includes('kode'));

      if (nameIdx === -1) {
        nameIdx = 0; // default first column
      }

      const parsed: Array<{ name: string; role_title: string; username: string; password: string }> = [];
      const usedCodes = new Set<string>();

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;
        const nameVal = row[nameIdx]?.toString().trim();
        if (!nameVal) continue;

        const roleVal = roleIdx !== -1 && row[roleIdx] ? row[roleIdx].toString().trim() : 'Guru';
        const rawUser = userIdx !== -1 && row[userIdx] ? row[userIdx].toString().trim() : '';
        const rawPass = passIdx !== -1 && row[passIdx] ? row[passIdx].toString().trim() : '';
        const autoCode = (!rawUser || !rawPass) ? generateVoterCode6Digits(usedCodes) : '';
        const userVal = rawUser || (/^\d{6}$/.test(rawPass) ? rawPass : autoCode);
        const passVal = rawPass || (/^\d{6}$/.test(userVal) ? userVal : autoCode);
        usedCodes.add(userVal);
        usedCodes.add(passVal);

        parsed.push({
          name: nameVal,
          role_title: roleVal,
          username: userVal,
          password: passVal,
        });
      }

      parsedExcelData.value = parsed;
      feedbackType.value = 'success';
      feedbackMsg.value = `Berhasil membaca ${parsed.length} data guru/staf dari file Excel.`;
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
    { 'Nama Lengkap': 'Drs. H. M. Supriyadi, M.Pd.', 'Jabatan': 'Kepala Sekolah', 'Username': '614820', 'Password': '614820' },
    { 'Nama Lengkap': 'Budi Santoso, S.Pd.', 'Jabatan': 'Guru / Pembina OSIS', 'Username': '725931', 'Password': '725931' },
    { 'Nama Lengkap': 'Siti Rahmawati, S.Kom.', 'Jabatan': 'Guru Informatika', 'Username': '839104', 'Password': '839104' },
    { 'Nama Lengkap': 'Dedi Kurniawan, S.Pd.', 'Jabatan': 'Guru BK', 'Username': '942715', 'Password': '942715' },
    { 'Nama Lengkap': 'Nurul Hidayah, A.Md.', 'Jabatan': 'Staf Tata Usaha', 'Username': '558263', 'Password': '558263' },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Guru dan Staf');
  XLSX.writeFile(wb, 'Format_Impor_Guru_Staf_eOSIS.xlsx');
}

async function saveExcelImport() {
  if (parsedExcelData.value.length === 0) return;
  isProcessing.value = true;

  try {
    const result = await bulkImportStaff(parsedExcelData.value);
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
