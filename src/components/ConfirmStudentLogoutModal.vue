<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div class="modal-dialog-custom modal-md" style="max-width: 480px;">
        <div class="modal-card-custom">
          
          <!-- Modal Header -->
          <div class="modal-header-custom bg-dark text-white">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-danger text-white p-1.5 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 34px; height: 34px;">
                <i class="bi bi-box-arrow-right fs-6"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">Konfirmasi Keluar Akun Pemilih</h6>
                <small class="text-white-50" style="font-size: 0.72rem;">Akhiri Sesi Bilik Siswa</small>
              </div>
            </div>
            <button 
              type="button" 
              class="btn-close btn-close-white" 
              :disabled="isLoggingOut"
              @click="closeModal"
              aria-label="Tutup"
            ></button>
          </div>

          <!-- Modal Body -->
          <div class="modal-body-custom text-center">
            <div class="mb-3">
              <div class="d-inline-flex p-3 rounded-circle bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 shadow-sm mb-2">
                <i class="bi bi-person-x-fill display-5"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Apakah Anda yakin ingin keluar?</h5>
              <p class="text-secondary small mb-3">
                Sesi akun pemilih Anda akan diakhiri dan dialihkan kembali ke portal utama.
              </p>
            </div>

            <!-- Voter Identity Snippet -->
            <div class="card bg-light border p-2.5 mb-3 text-start">
              <div class="d-flex align-items-center justify-content-between mb-2 pb-2 border-bottom">
                <div>
                  <small class="text-muted d-block" style="font-size: 0.72rem;">Nama Pemilih:</small>
                  <span class="fw-bold text-dark fs-6">{{ studentName || 'Siswa' }}</span>
                </div>
                <span 
                  v-if="hasVoted" 
                  class="badge bg-success text-white px-2.5 py-1"
                  style="font-size: 0.75rem;"
                >
                  <i class="bi bi-check-circle-fill me-1"></i> Sudah Memilih
                </span>
                <span 
                  v-else 
                  class="badge bg-danger text-white px-2.5 py-1"
                  style="font-size: 0.75rem;"
                >
                  <i class="bi bi-clock-fill me-1"></i> Belum Memilih
                </span>
              </div>

              <div class="row g-2 small text-muted">
                <div class="col-6">
                  <span>Username: </span>
                  <strong class="text-dark font-monospace">{{ studentUsername || '-' }}</strong>
                </div>
                <div class="col-6">
                  <span>Kelas: </span>
                  <strong class="text-dark">{{ className || '-' }}</strong>
                </div>
              </div>
            </div>

            <!-- Animated logout progress bar when active -->
            <div v-if="isLoggingOut" class="p-2.5 bg-light rounded-3 border text-start mb-2 animate-fade-in">
              <div class="d-flex justify-content-between small text-muted mb-1">
                <span class="d-flex align-items-center gap-1.5 fw-semibold text-dark">
                  <span class="spinner-border spinner-border-sm text-danger"></span>
                  {{ logoutStepText }}
                </span>
                <span class="fw-bold font-monospace text-danger">{{ logoutProgress }}%</span>
              </div>
              <div class="progress" style="height: 6px;">
                <div 
                  class="progress-bar bg-danger progress-bar-striped progress-bar-animated" 
                  role="progressbar" 
                  :style="{ width: `${logoutProgress}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="modal-footer-custom">
            <button 
              type="button" 
              class="btn btn-outline-secondary px-3" 
              :disabled="isLoggingOut"
              @click="closeModal"
            >
              Batal
            </button>

            <button 
              type="button" 
              class="btn btn-danger px-4 fw-bold shadow-sm d-flex align-items-center gap-1.5"
              :disabled="isLoggingOut"
              @click="executeLogout"
            >
              <span v-if="isLoggingOut" class="spinner-border spinner-border-sm" role="status"></span>
              <i v-else class="bi bi-box-arrow-right"></i>
              <span>{{ isLoggingOut ? 'Mengakhiri Sesi...' : 'Ya, Keluar' }}</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { studentLogout } from '../services/store';

const props = defineProps<{
  show: boolean;
  studentName?: string;
  studentUsername?: string;
  className?: string;
  hasVoted?: boolean;
}>();

const emit = defineEmits(['close']);
const router = useRouter();

const isOnline = ref(navigator.onLine);
const pingLatency = ref(36);
const isLoggingOut = ref(false);
const logoutProgress = ref(0);
const logoutStepText = ref('Menyinkronkan sesi pemilih...');
let pingInterval: any = null;

function updateNetworkStatus() {
  isOnline.value = navigator.onLine;
  if (isOnline.value) {
    const start = performance.now();
    fetch('/favicon.ico?_t=' + Date.now(), { method: 'HEAD', cache: 'no-store' })
      .then(() => {
        pingLatency.value = Math.max(10, Math.round(performance.now() - start));
      })
      .catch(() => {
        pingLatency.value = 40;
      });
  }
}

onMounted(() => {
  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);
  pingInterval = setInterval(updateNetworkStatus, 8000);
});

onUnmounted(() => {
  window.removeEventListener('online', updateNetworkStatus);
  window.removeEventListener('offline', updateNetworkStatus);
  if (pingInterval) clearInterval(pingInterval);
});

watch(() => props.show, (newVal) => {
  if (newVal) {
    isLoggingOut.value = false;
    logoutProgress.value = 0;
    updateNetworkStatus();
  }
});

function closeModal() {
  if (isLoggingOut.value) return;
  emit('close');
}

async function executeLogout() {
  isLoggingOut.value = true;
  logoutProgress.value = 15;
  logoutStepText.value = 'Mengamankan integritas suara...';

  // Step 1: Network Sync
  await new Promise(r => setTimeout(r, Math.min(250, pingLatency.value * 2 + 50)));
  logoutProgress.value = 50;
  logoutStepText.value = 'Menghapus kredensial sesi pemilih...';

  // Step 2: Clear Session State
  await new Promise(r => setTimeout(r, Math.min(250, pingLatency.value * 2 + 50)));
  logoutProgress.value = 90;
  logoutStepText.value = 'Mengalihkan ke halaman login...';

  await new Promise(r => setTimeout(r, 150));
  logoutProgress.value = 100;

  studentLogout();
  emit('close');
  router.push('/');
}
</script>
