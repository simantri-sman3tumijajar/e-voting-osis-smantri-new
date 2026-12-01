<template>
  <div class="min-vh-100 d-flex flex-column justify-content-between bg-dark position-relative overflow-hidden" style="background: radial-gradient(circle at center, #1e293b 0%, #0f172a 100%);">
    
    <!-- Background Animated Shapes -->
    <div class="position-absolute top-0 start-0 w-100 h-100 opacity-10 pointer-events-none overflow-hidden">
      <div class="circle-blob blob-1"></div>
      <div class="circle-blob blob-2"></div>
    </div>

    <!-- Top Bar -->
    <header class="py-3 px-4 border-bottom border-secondary border-opacity-25 position-relative z-2">
      <div class="container d-flex align-items-center justify-content-between">
        <router-link to="/" class="text-decoration-none d-flex align-items-center gap-2.5 text-white">
          <img 
            :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
            alt="Logo OSIS SMAN 3 Tumijajar" 
            class="rounded-circle shadow-sm object-fit-contain bg-white p-1 border"
            style="width: 38px; height: 38px;"
            @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
          />
          <div>
            <span class="fw-bold fs-5 d-block text-white leading-tight">eOSIS</span>
            <small class="text-secondary" style="font-size: 0.7rem;">Panel Administrator</small>
          </div>
        </router-link>

        <div class="d-flex align-items-center gap-3">
          <router-link to="/" class="btn btn-outline-light btn-sm d-flex align-items-center gap-1 btn-bounce">
            <i class="bi bi-person-fill"></i>
            <span>Portal Pemilih</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- Login Card -->
    <main class="container my-auto py-5 position-relative z-2">
      <div class="row justify-content-center">
        <div class="col-12 col-md-7 col-lg-4">
          <div class="card border-0 shadow-2xl rounded-4 overflow-hidden bg-white modal-pop">
            
            <div class="bg-primary bg-gradient text-white p-4 text-center position-relative">
              <div class="rounded-circle bg-white p-2 d-inline-flex mb-2 shadow-sm border" style="width: 68px; height: 68px;">
                <img 
                  :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
                  alt="Logo OSIS SMAN 3 Tumijajar" 
                  class="w-100 h-100 object-fit-contain" 
                  @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
                />
              </div>
              <h4 class="fw-bold mb-1">Masuk Administrator</h4>
              <p class="mb-0 text-white-50 small">
                {{ state.settings.school_name }}
              </p>
            </div>

            <div class="card-body p-4 p-md-4">
              
              <div v-if="errorMessage" class="alert alert-danger border d-flex align-items-center gap-2 py-2 mb-3 animate-fade-in">
                <i class="bi bi-x-circle-fill text-danger fs-5 flex-shrink-0"></i>
                <div class="small fw-semibold">{{ errorMessage }}</div>
              </div>

              <form @submit.prevent="handleAdminLogin">
                <!-- Username -->
                <div class="mb-3">
                  <label for="username" class="form-label fw-bold text-dark small">
                    <i class="bi bi-person-circle text-primary me-1"></i> Username Admin
                  </label>
                  <input 
                    type="text" 
                    id="username" 
                    v-model="username" 
                    class="form-control form-control-lg fs-6" 
                    placeholder="Masukkan username admin"
                    required
                    :disabled="isLoading"
                    autocomplete="username"
                  />
                </div>

                <!-- Password -->
                <div class="mb-4">
                  <div class="d-flex align-items-center justify-content-between">
                    <label for="password" class="form-label fw-bold text-dark small mb-1">
                      <i class="bi bi-key-fill text-primary me-1"></i> Password
                    </label>
                  </div>
                  <div class="input-group">
                    <input 
                      :type="showPassword ? 'text' : 'password'" 
                      id="password" 
                      v-model="password" 
                      class="form-control form-control-lg fs-6" 
                      placeholder="Masukkan password"
                      required
                      :disabled="isLoading"
                      autocomplete="current-password"
                    />
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button" 
                      :disabled="isLoading"
                      @click="showPassword = !showPassword"
                    >
                      <i :class="showPassword ? 'bi bi-eye-slash-fill' : 'bi bi-eye-fill'"></i>
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  class="btn btn-primary w-100 py-2.5 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 btn-bounce"
                  :disabled="isLoading"
                >
                  <span v-if="isLoading" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  <i v-else class="bi bi-box-arrow-in-right fs-5"></i>
                  <span>{{ isLoading ? 'Memverifikasi...' : 'Masuk Dashboard' }}</span>
                </button>
              </form>

            </div>

            <div class="card-footer bg-light text-center py-2 border-top">
              <small class="text-muted" style="font-size: 0.75rem;">
                Akses terbatas hanya untuk Panitia Pemilihan OSIS &amp; Pembina.
              </small>
            </div>
          </div>

          <!-- LIVE QUICK COUNT BUTTON (Placed directly below Admin Login Box) -->
          <div class="mt-3.5">
            <button 
              type="button" 
              class="btn btn-dark w-100 p-3 rounded-4 shadow-sm border border-primary border-opacity-50 d-flex align-items-center justify-content-between text-white position-relative overflow-hidden btn-bounce"
              style="background: rgba(30, 41, 59, 0.85); backdrop-filter: blur(8px);"
              @click="showLiveQuickCountModal = true"
            >
              <div class="d-flex align-items-center gap-3">
                <div class="bg-danger bg-opacity-25 border border-danger border-opacity-50 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 position-relative" style="width: 42px; height: 42px;">
                  <i class="bi bi-broadcast text-danger fs-5 position-absolute opacity-75"></i>
                  <span class="live-pulse-dot bg-danger position-relative z-1"></span>
                </div>
                <div class="text-start">
                  <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-danger text-white px-2 py-0.5 rounded-pill small fw-bold d-flex align-items-center gap-1" style="font-size: 0.65rem;">
                      <i class="bi bi-activity text-white"></i>
                      <span>LIVE</span>
                    </span>
                    <span class="text-white-50 small d-flex align-items-center gap-1" style="font-size: 0.74rem;">
                      <i class="bi bi-check2-circle text-success"></i>
                      <span>{{ electionStats.totalVoted }} / {{ electionStats.totalDPT }} Suara</span>
                    </span>
                  </div>
                  <div class="fw-bold text-white fs-6 mt-0.5 d-flex align-items-center gap-2">
                    <span>LIVE QUICK COUNT</span>
                    <span class="badge bg-primary text-white border border-light border-opacity-25 rounded-pill px-2 py-0.5 font-monospace" style="font-size: 0.72rem;">
                      <i class="bi bi-lightning-charge-fill text-warning me-0.5"></i>{{ electionStats.participationPercentage }}%
                    </span>
                  </div>
                  <div class="text-white-50 small" style="font-size: 0.68rem;">
                    Total DPT: {{ electionStats.totalDPT }} ({{ electionStats.totalStudentsOnly }} Siswa + {{ electionStats.totalStaff }} Guru &amp; Warga)
                  </div>
                </div>
              </div>

              <div class="d-flex align-items-center gap-1.5 text-white bg-primary border border-light border-opacity-25 px-3 py-1.5 rounded-pill shadow-xs">
                <span class="small fw-bold d-none d-sm-inline text-white">Pantau Hasil</span>
                <i class="bi bi-bar-chart-line-fill text-white"></i>
              </div>
            </button>
          </div>

        </div>
      </div>
    </main>

    <!-- LIVE QUICK COUNT MODAL -->
    <LiveQuickCountModal 
      :show="showLiveQuickCountModal" 
      @close="showLiveQuickCountModal = false" 
    />

    <!-- Footer -->
    <footer class="py-3 text-center text-white-50 border-top border-secondary border-opacity-25 small position-relative z-2">
      <div class="container">
        &copy; {{ new Date().getFullYear() }} {{ state.settings.school_name }} &bull; eOSIS Administrator
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { state, electionStats, adminLogin } from '../services/store';
import LiveQuickCountModal from '../components/LiveQuickCountModal.vue';

const router = useRouter();
const route = useRoute();

const showLiveQuickCountModal = ref(false);
const username = ref('');
const password = ref('');
const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

async function handleAdminLogin() {
  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'Silakan isi username dan password.';
    return;
  }

  isLoading.value = true;
  errorMessage.value = null;

  try {
    const success = await adminLogin(username.value.trim(), password.value);

    if (success) {
      const redirect = (route.query.redirect as string) || '/admin/beranda';
      router.push(redirect);
    } else {
      errorMessage.value = 'Username atau Password salah! Periksa kembali kredensial Anda.';
      isLoading.value = false;
    }
  } catch (err: any) {
    errorMessage.value = err?.message || 'Terjadi kesalahan saat verifikasi admin.';
    isLoading.value = false;
  }
}
</script>

<style scoped>
.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
  animation: livePulse 1.4s infinite;
}
@keyframes livePulse {
  0% { transform: scale(0.9); opacity: 0.8; }
  50% { transform: scale(1.3); opacity: 1; box-shadow: 0 0 6px #10b981; }
  100% { transform: scale(0.9); opacity: 0.8; }
}

.live-pulse-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  animation: livePulseGlowRed 1.2s infinite ease-in-out;
}
@keyframes livePulseGlowRed {
  0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  70% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 7px rgba(239, 68, 68, 0); }
  100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

.circle-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
}
.blob-1 {
  width: 400px;
  height: 400px;
  background: #2563eb;
  top: -100px;
  right: -100px;
}
.blob-2 {
  width: 500px;
  height: 500px;
  background: #7c3aed;
  bottom: -150px;
  left: -150px;
}
</style>
