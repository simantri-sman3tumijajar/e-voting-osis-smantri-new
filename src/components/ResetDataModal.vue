<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div class="modal-dialog-custom modal-md">
        <div class="modal-card-custom">
          
          <!-- Header -->
          <div class="modal-header-custom bg-danger text-white">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-white text-danger p-1.5 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 36px; height: 36px;">
                <i class="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">Reset Data Pemilihan OSIS</h6>
                <small class="text-white-50" style="font-size: 0.74rem;">Tindakan Sensitif Administrator</small>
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

          <!-- Body -->
          <div class="modal-body-custom">
            <div class="text-center mb-3">
              <div class="d-inline-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger rounded-circle p-3 mb-2">
                <i class="bi bi-arrow-counterclockwise display-5"></i>
              </div>
              <h5 class="fw-bold text-dark">Konfirmasi Reset Pemilihan</h5>
              <p class="text-secondary small mb-0">
                Tindakan ini akan mengembalikan seluruh progres pemilihan ke kondisi awal (0 suara).
              </p>
            </div>

            <!-- Pilihan Jenis Reset -->
            <div class="card bg-light border p-3 mb-3">
              <div class="fw-bold text-dark small mb-2">Pilih Aksi Reset:</div>
              
              <div class="form-check mb-2">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="resetType" 
                  id="resetTypeVotes" 
                  value="votes" 
                  v-model="resetType"
                />
                <label class="form-check-label text-dark" for="resetTypeVotes">
                  <strong class="d-block" style="font-size: 0.88rem;">Reset Perolehan Suara &amp; Status Pemilih (0 Suara)</strong>
                  <small class="text-muted d-block" style="font-size: 0.76rem;">
                    Mengosongkan perolehan suara semua kandidat menjadi 0, mengembalikan seluruh status pemilih (DPT Siswa + Guru &amp; Warga Sekolah) menjadi <em>Belum Memilih</em>. Seluruh data master tetap tersimpan.
                  </small>
                </label>
              </div>

              <hr class="my-2 text-muted opacity-25">

              <div class="form-check mb-2">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="resetType" 
                  id="resetTypeAll" 
                  value="all" 
                  v-model="resetType"
                />
                <label class="form-check-label text-dark" for="resetTypeAll">
                  <strong class="d-block text-danger" style="font-size: 0.88rem;">Reset Total + Bersihkan Data Siswa DPT</strong>
                  <small class="text-muted d-block" style="font-size: 0.76rem;">
                    Mereset semua perolehan suara paslon DAN menghapus seluruh data siswa DPT agar bisa diimpor ulang dari file baru.
                  </small>
                </label>
              </div>

              <hr class="my-2 text-muted opacity-25">

              <div class="form-check">
                <input 
                  class="form-check-input" 
                  type="radio" 
                  name="resetType" 
                  id="resetTypeSystem" 
                  value="system" 
                  v-model="resetType"
                />
                <label class="form-check-label text-dark" for="resetTypeSystem">
                  <strong class="d-block text-danger" style="font-size: 0.88rem;">Reset Bersih Seluruh Data Sistem (Kosong / 0 Baru)</strong>
                  <small class="text-muted d-block" style="font-size: 0.76rem;">
                    Mereset total seluruh data menjadi 0 (Siswa, Guru, Paslon, Kelas, Pengumuman, dan Suara) agar sekolah dapat mulai mengisi data riil dari nol.
                  </small>
                </label>
              </div>
            </div>

            <!-- Impact Summary Badge -->
            <div class="alert alert-warning border d-flex align-items-start gap-2 py-2 px-3 mb-3">
              <i class="bi bi-shield-exclamation text-warning fs-5 flex-shrink-0 mt-0.5"></i>
              <div class="small">
                <strong>Data yang akan direset:</strong>
                <ul class="mb-0 ps-3 mt-1">
                  <li>Total suara masuk: <strong>{{ electionStats.totalVoted }} suara &rarr; 0 suara</strong></li>
                  <li v-if="resetType === 'votes'">Status pemilih: <strong>{{ electionStats.totalStudents }} siswa &rarr; Belum Memilih</strong></li>
                  <li v-if="resetType === 'all'" class="text-danger fw-bold">Seluruh data siswa DPT akan dikosongkan (0 Siswa)</li>
                  <li v-if="resetType === 'system'" class="text-danger fw-bold">Seluruh data Siswa, Guru, Paslon, Kelas &amp; Pengumuman akan dikosongkan (0)</li>
                </ul>
              </div>
            </div>

            <!-- Confirmation Input -->
            <div class="mb-2">
              <label for="confirmInput" class="form-label fw-bold text-dark small mb-1">
                Ketik kata <span class="badge bg-danger">RESET</span> untuk mengonfirmasi:
              </label>
              <input 
                type="text" 
                id="confirmInput" 
                v-model="confirmText" 
                class="form-control text-center font-monospace fw-bold" 
                placeholder="Ketik RESET"
                autocomplete="off"
              />
            </div>

            <div v-if="errorMessage" class="alert alert-danger py-2 small mb-0 mt-2">
              <i class="bi bi-x-circle-fill me-1"></i> {{ errorMessage }}
            </div>
          </div>

          <!-- Footer -->
          <div class="modal-footer-custom">
            <button 
              type="button" 
              class="btn btn-outline-secondary px-3" 
              :disabled="isProcessing"
              @click="closeModal"
            >
              Batal
            </button>

            <button 
              type="button" 
              class="btn btn-danger px-4 fw-bold shadow-sm d-flex align-items-center gap-2"
              :disabled="confirmText.trim().toUpperCase() !== 'RESET' || isProcessing"
              @click="executeReset"
            >
              <span v-if="isProcessing" class="spinner-border spinner-border-sm" role="status"></span>
              <i v-else class="bi bi-arrow-counterclockwise"></i>
              <span>{{ isProcessing ? 'Mereset Data...' : 'Ya, Reset Data Sekarang' }}</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { electionStats, resetAllVotes, clearAllSystemData, state, deleteAllStudents } from '../services/store';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits(['close', 'success']);

const resetType = ref<'votes' | 'all' | 'system'>('votes');
const confirmText = ref('');
const isProcessing = ref(false);
const errorMessage = ref<string | null>(null);

function closeModal() {
  if (!isProcessing.value) {
    confirmText.value = '';
    errorMessage.value = null;
    emit('close');
  }
}

async function executeReset() {
  if (confirmText.value.trim().toUpperCase() !== 'RESET') {
    errorMessage.value = 'Silakan ketik kata "RESET" untuk melanjutkan.';
    return;
  }

  isProcessing.value = true;
  errorMessage.value = null;

  try {
    if (resetType.value === 'votes') {
      await resetAllVotes();
      emit('success', 'Semua data pemilihan dan perolehan suara berhasil direset ke 0.');
    } else if (resetType.value === 'all') {
      // Reset votes + Clear students
      await resetAllVotes();
      await deleteAllStudents();
      emit('success', 'Data pemilihan dan seluruh daftar siswa berhasil dikosongkan.');
    } else if (resetType.value === 'system') {
      await clearAllSystemData();
      emit('success', 'Seluruh data sistem berhasil dikosongkan ke kondisi awal (0) dan siap digunakan.');
    }
    closeModal();
  } catch (err: any) {
    errorMessage.value = err?.message || 'Gagal mereset data pemilihan.';
  } finally {
    isProcessing.value = false;
  }
}
</script>
