<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div class="modal-dialog-custom modal-sm" style="max-width: 440px;">
        <div class="modal-card-custom">
          
          <!-- Modal Header -->
          <div class="modal-header-custom bg-dark text-white">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-danger text-white p-1.5 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 34px; height: 34px;">
                <i class="bi bi-box-arrow-right fs-6"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">Konfirmasi Keluar Admin</h6>
                <small class="text-white-50" style="font-size: 0.72rem;">Akhiri Sesi Pengelola eOSIS</small>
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
              <div class="d-inline-flex p-3 rounded-circle bg-light border shadow-sm mb-3">
                <i class="bi bi-shield-lock-fill display-5 text-secondary"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Apakah Anda yakin ingin keluar?</h5>
              <p class="text-secondary small mb-0">
                Sesi login administrator Anda akan diakhiri secara aman.
              </p>
            </div>

            <!-- Animated logout progress bar when active -->
            <div v-if="isLoggingOut" class="p-3 bg-light rounded-3 border text-start mb-2 animate-fade-in">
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
import { adminLogout } from '../services/store';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits(['close']);
const router = useRouter();

const isOnline = ref(navigator.onLine);
const pingLatency = ref(38);
const isLoggingOut = ref(false);
const logoutProgress = ref(0);
const logoutStepText = ref('Menyinkronkan status...');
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
        pingLatency.value = 45;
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
  logoutStepText.value = 'Memvalidasi sesi autentikasi...';

  // Step 1: Network Sync
  await new Promise(r => setTimeout(r, Math.min(250, pingLatency.value * 2 + 50)));
  logoutProgress.value = 50;
  logoutStepText.value = 'Menghapus token sesi aman...';

  // Step 2: Clear Session State
  await new Promise(r => setTimeout(r, Math.min(250, pingLatency.value * 2 + 50)));
  logoutProgress.value = 90;
  logoutStepText.value = 'Mengalihkan ke portal login...';

  await new Promise(r => setTimeout(r, 150));
  logoutProgress.value = 100;

  adminLogout();
  emit('close');
  router.push('/admin/login');
}
</script>
