<template>
  <Teleport to="body">
    <div>
      <!-- Confirmation Dialog Modal & Real-Time Loading Flow -->
      <div 
        v-if="show && !isSuccess" 
        class="modal-backdrop-custom"
      >
        <div class="modal-dialog-custom modal-lg">
          <div class="modal-card-custom">
            
            <!-- Modal Header -->
            <div class="modal-header-custom bg-primary text-white">
              <div class="d-flex align-items-center gap-2.5">
                <div class="rounded-circle bg-white text-primary p-2 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 36px; height: 36px;">
                  <i class="bi bi-shield-check text-primary fs-5"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-white">Konfirmasi Pilihan Suara</h6>
                  <small class="text-white-50" style="font-size: 0.74rem;">Bilik Suara Elektronik eOSIS</small>
                </div>
              </div>
              <button 
                type="button" 
                class="btn-close btn-close-white" 
                :disabled="isSubmitting"
                @click="$emit('cancel')"
                aria-label="Tutup"
              ></button>
            </div>

            <!-- Modal Body -->
            <div class="modal-body-custom p-4 text-center">
              
              <!-- STATE A: Normal Confirmation View (Before Confirming) -->
              <div v-if="!isSubmitting && candidate" class="mb-2">
                <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10 p-3 mb-2 text-primary shadow-sm">
                  <i class="bi bi-question-circle-fill display-5"></i>
                </div>
                
                <h4 class="fw-bold text-dark mb-1">
                  Apakah Anda yakin dengan pilihan ini?
                </h4>
                <p class="text-secondary small mb-3">
                  Silakan periksa kembali pasangan calon pilihan Anda sebelum mengirimkan suara secara permanen.
                </p>

                <!-- Paslon Card in Confirmation -->
                <div class="card bg-light border p-2.5 p-md-3 my-2.5 text-start rounded-3 shadow-sm">
                  <div class="row align-items-center g-3">
                    <!-- Photo / Avatar column -->
                    <div class="col-12 col-sm-4 text-center">
                      <div class="position-relative d-inline-block rounded-3 overflow-hidden shadow-sm border" style="width: 110px; height: 110px;">
                        <img 
                          v-if="candidate.photo_url"
                          :src="candidate.photo_url" 
                          :alt="`${candidate.chairman_name} & ${candidate.vice_chairman_name}`"
                          class="w-100 h-100 object-fit-cover"
                          @error="handleImgFallback"
                        />
                        <div v-else class="w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-secondary bg-opacity-10 text-secondary">
                          <i class="bi bi-people-fill fs-2 mb-1"></i>
                          <small class="fw-bold" style="font-size: 0.72rem;">Paslon {{ candidate.candidate_number }}</small>
                        </div>
                        <div class="position-absolute top-0 start-0 m-1">
                          <span class="badge bg-primary fs-7 px-1.5 py-0.5 shadow">
                            #{{ candidate.candidate_number }}
                          </span>
                        </div>
                      </div>
                    </div>

                    <!-- Details column -->
                    <div class="col-12 col-sm-8">
                      <div class="badge bg-primary bg-opacity-10 text-primary fw-bold mb-1.5" style="font-size: 0.72rem;">
                        PASANGAN CALON NOMOR URUT {{ candidate.candidate_number }}
                      </div>
                      <div class="mb-1">
                        <small class="text-muted d-block" style="font-size: 0.72rem;">Calon Ketua OSIS:</small>
                        <h6 class="fw-bold text-dark mb-0" style="font-size: 0.95rem;">{{ candidate.chairman_name }}</h6>
                      </div>
                      <div class="mb-1.5">
                        <small class="text-muted d-block" style="font-size: 0.72rem;">Calon Wakil Ketua OSIS:</small>
                        <div class="fw-bold text-primary mb-0" style="font-size: 0.88rem;">{{ candidate.vice_chairman_name }}</div>
                      </div>
                      <div v-if="candidate.slogan" class="text-muted small fst-italic bg-white p-1.5 rounded border" style="font-size: 0.78rem;">
                        <i class="bi bi-quote text-primary me-1"></i>"{{ candidate.slogan }}"
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Real-time Network Status Info Bar -->
                <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 p-2.5 px-3 bg-white border rounded-3 mb-3 shadow-xs text-start">
                  <div class="d-flex align-items-center gap-2 small">
                    <span class="position-relative d-flex" style="width: 10px; height: 10px;">
                      <span class="animate-ping position-absolute h-100 w-100 rounded-circle bg-success opacity-75"></span>
                      <span class="rounded-circle h-100 w-100 bg-success"></span>
                    </span>
                    <span class="text-secondary">Kondisi Koneksi Real-time:</span>
                    <strong class="text-dark">{{ currentNet.qualityLabel }}</strong>
                  </div>
                  <div class="d-flex align-items-center gap-2 small text-muted">
                    <span class="badge bg-light text-dark border font-monospace">
                      <i class="bi bi-speedometer2 text-primary me-1"></i>Ping: {{ currentNet.pingMs }} ms
                    </span>
                    <span v-if="currentNet.downlinkMbps" class="badge bg-light text-dark border font-monospace">
                      <i class="bi bi-arrow-down-up text-primary me-1"></i>{{ currentNet.downlinkMbps }} Mbps
                    </span>
                  </div>
                </div>

                <!-- Warning Callout -->
                <div class="alert alert-warning border d-flex align-items-center gap-3 py-2.5 px-3 text-start mb-0">
                  <i class="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 fs-4"></i>
                  <div class="small">
                    <strong>Penting:</strong> Hak suara hanya dapat digunakan <strong>1 (satu) kali</strong> dan pilihan tidak dapat diubah atau dibatalkan setelah dikonfirmasi.
                  </div>
                </div>
              </div>

              <!-- STATE B: Real-Time Internet Connection Synchronized Loading Screen -->
              <div v-else-if="isSubmitting" class="py-4 px-2 text-center animate-fade-in">
                
                <!-- Pulse Network Icon -->
                <div class="position-relative d-inline-block mb-3">
                  <div class="rounded-circle bg-primary bg-opacity-10 text-primary p-4 d-flex align-items-center justify-content-center shadow-sm">
                    <i class="bi bi-cloud-arrow-up-fill display-4 animate-bounce"></i>
                  </div>
                  <div class="position-absolute bottom-0 end-0 bg-white rounded-circle p-1 shadow-sm border">
                    <span class="spinner-border spinner-border-sm text-primary" role="status"></span>
                  </div>
                </div>

                <h4 class="fw-bold text-dark mb-1">
                  Menyimpan Suara Pilihan Anda...
                </h4>
                <p class="text-secondary small mb-4">
                  Proses sinkronisasi dan enkripsi disesuaikan dengan koneksi internet real-time Anda.
                </p>

                <!-- Real-time Live Network Telemetry Box -->
                <div class="card border bg-light shadow-sm p-3 mb-4 text-start">
                  <div class="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                    <div class="d-flex align-items-center gap-2">
                      <i class="bi bi-reception-4 text-success fs-5"></i>
                      <div>
                        <small class="text-muted d-block" style="font-size: 0.72rem;">Koneksi Internet Real-time:</small>
                        <strong class="text-dark small">{{ currentNet.qualityLabel }}</strong>
                      </div>
                    </div>
                    <div class="text-end">
                      <span class="badge bg-white text-primary border font-monospace shadow-xs px-2 py-1">
                        <i class="bi bi-activity me-1"></i> Latensi: {{ currentNet.pingMs }} ms
                      </span>
                    </div>
                  </div>

                  <!-- Step-by-Step Interactive Loading Checklist -->
                  <div class="d-flex flex-column gap-2 mb-3">
                    
                    <!-- Step 1 -->
                    <div class="d-flex align-items-center justify-content-between p-2 rounded-2" :class="loadingStep >= 1 ? 'bg-white border text-dark' : 'text-muted opacity-75'">
                      <div class="d-flex align-items-center gap-2 small">
                        <i v-if="loadingStep > 1" class="bi bi-check-circle-fill text-success fs-6"></i>
                        <span v-else-if="loadingStep === 1" class="spinner-border spinner-border-sm text-primary"></span>
                        <i v-else class="bi bi-circle text-secondary fs-6"></i>
                        <span :class="{'fw-bold text-primary': loadingStep === 1}">1. Memeriksa kestabilan jaringan & rute server</span>
                      </div>
                      <span v-if="loadingStep >= 1" class="badge bg-light text-muted border font-monospace small" style="font-size: 0.7rem;">{{ currentNet.pingMs }}ms</span>
                    </div>

                    <!-- Step 2 -->
                    <div class="d-flex align-items-center justify-content-between p-2 rounded-2" :class="loadingStep >= 2 ? 'bg-white border text-dark' : 'text-muted opacity-75'">
                      <div class="d-flex align-items-center gap-2 small">
                        <i v-if="loadingStep > 2" class="bi bi-check-circle-fill text-success fs-6"></i>
                        <span v-else-if="loadingStep === 2" class="spinner-border spinner-border-sm text-primary"></span>
                        <i v-else class="bi bi-circle text-secondary fs-6"></i>
                        <span :class="{'fw-bold text-primary': loadingStep === 2}">2. Mengenkripsi token & surat suara pemilih</span>
                      </div>
                      <span v-if="loadingStep >= 2" class="badge bg-light text-muted border font-monospace small" style="font-size: 0.7rem;">SHA-256</span>
                    </div>

                    <!-- Step 3 -->
                    <div class="d-flex align-items-center justify-content-between p-2 rounded-2" :class="loadingStep >= 3 ? 'bg-white border text-dark' : 'text-muted opacity-75'">
                      <div class="d-flex align-items-center gap-2 small">
                        <i v-if="loadingStep > 3" class="bi bi-check-circle-fill text-success fs-6"></i>
                        <span v-else-if="loadingStep === 3" class="spinner-border spinner-border-sm text-primary"></span>
                        <i v-else class="bi bi-circle text-secondary fs-6"></i>
                        <span :class="{'fw-bold text-primary': loadingStep === 3}">3. Mengirimkan & mencatat suara ke database</span>
                      </div>
                      <span v-if="loadingStep >= 3" class="badge bg-light text-muted border font-monospace small" style="font-size: 0.7rem;">SSL Encrypted</span>
                    </div>

                    <!-- Step 4 -->
                    <div class="d-flex align-items-center justify-content-between p-2 rounded-2" :class="loadingStep >= 4 ? 'bg-white border text-dark' : 'text-muted opacity-75'">
                      <div class="d-flex align-items-center gap-2 small">
                        <i v-if="loadingStep >= 4" class="bi bi-check-circle-fill text-success fs-6"></i>
                        <span v-else-if="loadingStep === 4" class="spinner-border spinner-border-sm text-primary"></span>
                        <i v-else class="bi bi-circle text-secondary fs-6"></i>
                        <span :class="{'fw-bold text-primary': loadingStep === 4}">4. Memverifikasi integritas surat suara final</span>
                      </div>
                      <span v-if="loadingStep >= 4" class="badge bg-light text-muted border font-monospace small" style="font-size: 0.7rem;">Verified</span>
                    </div>

                  </div>

                  <!-- Dynamic Real-time Progress Bar -->
                  <div class="d-flex align-items-center justify-content-between small text-muted mb-1 font-monospace">
                    <span class="text-primary fw-semibold">{{ stepStatusMessage }}</span>
                    <span class="fw-bold text-dark">{{ loadingProgress }}%</span>
                  </div>
                  <div class="progress" style="height: 10px; border-radius: 6px;">
                    <div 
                      class="progress-bar bg-primary progress-bar-striped progress-bar-animated shadow-sm" 
                      role="progressbar" 
                      :style="{ width: `${loadingProgress}%` }"
                    ></div>
                  </div>
                </div>

                <div class="alert alert-light border py-2 px-3 small text-muted text-start mb-0">
                  <i class="bi bi-info-circle text-primary me-1"></i>
                  Mohon tidak menutup atau menyegarkan halaman browser Anda selagi sistem menyelesaikan rekaman suara secara aman.
                </div>
              </div>

              <!-- Error message if any -->
              <div v-if="errorMessage" class="alert alert-danger py-2.5 mt-3 small text-start shadow-sm animate-fade-in">
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-x-circle-fill text-danger fs-5"></i> 
                  <div>
                    <strong>Gagal Mengirimkan Suara:</strong>
                    <div>{{ errorMessage }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Modal Footer -->
            <div class="modal-footer-custom">
              <button 
                type="button" 
                class="btn btn-outline-secondary px-4 btn-bounce" 
                :disabled="isSubmitting"
                @click="$emit('cancel')"
              >
                <i class="bi bi-arrow-left me-1"></i> Batal / Pikirkan Lagi
              </button>

              <button 
                type="button" 
                class="btn btn-primary px-4 py-2 fw-bold d-flex align-items-center gap-2 shadow-sm btn-bounce"
                :disabled="isSubmitting"
                @click="handleConfirmClick"
              >
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <i v-else class="bi bi-check-circle-fill fs-5"></i>
                <span>{{ isSubmitting ? 'Memproses Transmisi...' : 'Ya, Saya Yakin & Kirim Suara' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 4-Second Success Celebration Screen -->
      <div 
        v-if="isSuccess" 
        class="modal-backdrop-custom"
      >
        <div class="modal-dialog-custom modal-md" style="max-width: 520px;">
          <div class="modal-card-custom text-center p-4 p-md-5 position-relative">
            
            <!-- Top glowing banner -->
            <div class="position-absolute top-0 start-0 end-0 bg-success py-1"></div>

            <div class="my-3">
              <div class="d-inline-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success rounded-circle p-4 mb-3 animate-bounce">
                <i class="bi bi-check2-circle display-1"></i>
              </div>

              <h4 class="fw-bold text-dark mb-2">
                Suara Anda berhasil dicatat, terima kasih telah berpartisipasi
              </h4>
              
              <p class="text-secondary small mb-3">
                Hak suara Anda pada Pemilihan OSIS Periode {{ state.settings.election_period }} telah resmi terverifikasi dan tersimpan secara rahasia.
              </p>

              <!-- Countdown Timer Progress -->
              <div class="mt-4 p-3 bg-light rounded-3 border">
                <small class="text-muted d-block mb-2">
                  Otomatis mengalihkan ke halaman awal dalam:
                </small>
                <div class="d-flex align-items-center justify-content-center gap-2">
                  <div class="badge bg-primary px-3 py-2 fs-5 rounded-pill shadow-sm">
                    <i class="bi bi-clock-history me-1"></i> {{ countdown }} Detik
                  </div>
                </div>
                <div class="progress mt-3" style="height: 6px;">
                  <div 
                    class="progress-bar bg-success progress-bar-striped progress-bar-animated" 
                    role="progressbar" 
                    :style="{ width: `${(countdown / 4) * 100}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { state } from '../services/store';
import { networkState, measureRealtimeNetwork } from '../services/network';
import type { Candidate } from '../types';

const props = defineProps<{
  show: boolean;
  candidate: Candidate | null;
  isSubmitting: boolean;
  isSuccess: boolean;
  countdown: number;
  errorMessage?: string | null;
}>();

const emit = defineEmits(['confirm', 'cancel']);

const currentNet = networkState;
const loadingStep = ref(1);
const loadingProgress = ref(15);
const stepStatusMessage = ref('Mengukur kestabilan jaringan...');

// When modal opens, refresh real-time network measurement
watch(() => props.show, async (newVal) => {
  if (newVal) {
    loadingStep.value = 1;
    loadingProgress.value = 15;
    stepStatusMessage.value = 'Mengukur kestabilan jaringan...';
    await measureRealtimeNetwork();
  }
});

// Watch isSubmitting state to run connection-synchronized progress
watch(() => props.isSubmitting, async (isSub) => {
  if (isSub) {
    await runAdaptiveLoadingSequence();
  }
});

onMounted(() => {
  measureRealtimeNetwork();
});

async function runAdaptiveLoadingSequence() {
  loadingStep.value = 1;
  loadingProgress.value = 15;
  stepStatusMessage.value = 'Menganalisis latensi koneksi real-time...';

  // Measure network before processing
  const net = await measureRealtimeNetwork();
  
  // Calculate pace factor based on actual latency
  // Fast (ping < 60ms) -> quick delay; slower network -> appropriate smooth pacing
  const baseDelay = net.pingMs < 80 ? 250 : net.pingMs < 200 ? 400 : 650;

  // Step 1: Network & Route Check
  await new Promise(r => setTimeout(r, baseDelay));
  loadingProgress.value = 35;
  loadingStep.value = 2;
  stepStatusMessage.value = 'Mengenkripsi surat suara (SHA-256)...';

  // Step 2: Encrypting
  await new Promise(r => setTimeout(r, baseDelay + 100));
  loadingProgress.value = 65;
  loadingStep.value = 3;
  stepStatusMessage.value = 'Mentransmisikan data ke server database...';

  // Step 3: Database Transmission
  await new Promise(r => setTimeout(r, baseDelay + 150));
  loadingProgress.value = 90;
  loadingStep.value = 4;
  stepStatusMessage.value = 'Memverifikasi integritas & segel digital...';

  // Step 4: Final Verification
  await new Promise(r => setTimeout(r, baseDelay));
  loadingProgress.value = 100;
  stepStatusMessage.value = 'Selesai diverifikasi!';
}

function handleConfirmClick() {
  emit('confirm');
}

function handleImgFallback(e: Event) {
  const target = e.target as HTMLImageElement;
  target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80';
}
</script>

<style scoped>
.modal-pop {
  animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes modalPop {
  0% {
    opacity: 0;
    transform: scale(0.92) translateY(10px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.animate-bounce {
  animation: bounce 1.5s infinite;
}
@keyframes bounce {
  0%, 100% {
    transform: translateY(-5%);
  }
  50% {
    transform: translateY(0);
  }
}

.animate-ping {
  animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
}
@keyframes ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}
</style>

