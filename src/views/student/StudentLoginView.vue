<template>
  <div class="min-vh-100 d-flex flex-column justify-content-between bg-light position-relative overflow-hidden" style="background: radial-gradient(circle at top, #eff6ff 0%, #f8fafc 100%);">
    
    <!-- Top Bar -->
    <header class="py-3 px-4 border-bottom bg-white shadow-sm position-relative z-2">
      <div class="container d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div class="d-flex align-items-center gap-3">
          <img 
            :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
            alt="Logo OSIS SMAN 3 Tumijajar" 
            class="rounded-circle shadow-sm object-fit-contain bg-white p-1 border"
            style="width: 44px; height: 44px;"
            @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
          />
          <div>
            <h5 class="fw-bold mb-0 text-dark">{{ state.settings.school_name }}</h5>
            <small class="text-muted d-block">{{ state.settings.election_title }} &bull; Periode {{ state.settings.election_period }}</small>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2.5 ms-auto">
          <!-- Admin Login Portal Link -->
          <router-link to="/admin/login" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 btn-bounce">
            <i class="bi bi-shield-lock"></i>
            <span class="d-none d-sm-inline">Panel Admin</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- Active Announcements Broadcast Banner -->
    <div v-if="activeAnnouncements.length > 0" class="container mt-3 position-relative z-2">
      <div class="card border-0 shadow-sm rounded-3 overflow-hidden bg-white border-start border-4 border-primary">
        <div class="card-body p-3">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <h6 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-megaphone-fill text-primary"></i>
              <span>Pengumuman Resmi eOSIS</span>
              <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2 py-0.5 small">
                {{ activeAnnouncements.length }} Baru
              </span>
            </h6>
          </div>
          <div class="row g-2">
            <div v-for="anc in activeAnnouncements" :key="anc.id" class="col-12 col-md-6">
              <div class="p-2.5 bg-light rounded-2 border h-100">
                <div class="d-flex align-items-center gap-2 mb-1">
                  <span class="badge px-2 py-0.5 rounded-pill small" :class="anc.category === 'Urgent' ? 'bg-danger text-white' : anc.category === 'Penting' ? 'bg-warning text-dark' : 'bg-primary text-white'">
                    {{ anc.category }}
                  </span>
                  <strong class="text-dark small text-truncate">{{ anc.title }}</strong>
                </div>
                <p class="text-secondary small mb-0 text-break leading-snug" style="font-size: 0.8rem;">
                  {{ anc.content }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Card -->
    <main class="container my-auto py-5 position-relative z-2">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-5">
          <div class="card border-0 shadow-lg rounded-4 overflow-hidden modal-pop">
            
            <!-- Card Header -->
            <div class="bg-primary bg-gradient text-white p-4 text-center position-relative">
              <div class="rounded-circle bg-white p-2 d-inline-flex mb-2 shadow-sm border" style="width: 68px; height: 68px;">
                <img 
                  :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
                  alt="Logo OSIS SMAN 3 Tumijajar" 
                  class="w-100 h-100 object-fit-contain" 
                  @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
                />
              </div>
              <h4 class="fw-bold mb-1 text-white">Login Akun Pemilih</h4>
              <p class="mb-0 text-white-50 small">
                Gunakan <strong>Username</strong> dan <strong>Password</strong> yang diberikan oleh Panitia
              </p>
            </div>

            <!-- Card Body -->
            <div class="card-body p-4 p-md-5">
              
              <!-- DYNAMIC REAL-TIME STATUS BANNER AT TOP OF LOGIN BOX (High Contrast White Font) -->
              <div 
                class="border-0 rounded-3 d-flex align-items-center gap-3 mb-4 py-3 px-3.5 animate-fade-in shadow-sm"
                :style="{
                  backgroundColor: state.settings.voting_status === 'open' 
                    ? '#16a34a' 
                    : state.settings.voting_status === 'upcoming' 
                      ? '#0284c7' 
                      : state.settings.voting_status === 'paused' 
                        ? '#d97706' 
                        : '#475569',
                  color: '#ffffff'
                }"
              >
                <div 
                  class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-xs"
                  style="width: 24px; height: 24px; background-color: rgba(255, 255, 255, 0.25); color: #ffffff;"
                >
                  <i 
                    :class="{
                      'bi bi-check2 text-white': state.settings.voting_status === 'open',
                      'bi bi-clock-history text-white': state.settings.voting_status === 'upcoming',
                      'bi bi-pause-fill text-white': state.settings.voting_status === 'paused',
                      'bi bi-lock-fill text-white': state.settings.voting_status === 'closed',
                    }"
                    style="font-size: 13px;"
                  ></i>
                </div>
                <div class="small leading-snug flex-grow-1 text-white">
                  <strong class="d-block fw-bold text-white mb-0.5">
                    Status Akses Form Login Pemilih:
                  </strong>
                  <span v-if="state.settings.voting_status === 'open'" class="text-white fw-bold">
                    Pemilihan Dibuka (Live): Form login aktif penuh dan pemilih dapat memberikan suara.
                  </span>
                  <span v-else-if="state.settings.voting_status === 'upcoming'" class="text-white fw-bold">
                    Pemilihan Belum Dibuka: Form login dikunci otomatis sampai jadwal pemilihan dibuka.
                  </span>
                  <span v-else-if="state.settings.voting_status === 'paused'" class="text-white fw-bold">
                    Pemilihan Dijeda: Form login ditangguhkan sementara. Pemilih belum dapat masuk.
                  </span>
                  <span v-else-if="state.settings.voting_status === 'closed'" class="text-white fw-bold">
                    Pemilihan Ditutup Resmi: Pemilihan telah berakhir. Form login ditutup permanen.
                  </span>
                </div>
              </div>

              <!-- Error Alert -->
              <div v-if="errorMessage" class="alert alert-danger border d-flex align-items-start gap-2 mb-4 py-2.5 animate-fade-in shadow-xs">
                <i class="bi bi-exclamation-octagon-fill text-danger fs-5 flex-shrink-0 mt-0.5"></i>
                <div class="small">
                  <strong class="d-block text-danger">Autentikasi Gagal:</strong>
                  <span>{{ errorMessage }}</span>
                </div>
              </div>

              <!-- Real-time Loading Status Bar -->
              <div v-if="isLoading" class="mb-4 p-3 bg-light rounded-3 border animate-fade-in">
                <div class="d-flex align-items-center justify-content-between small text-dark mb-1.5">
                  <span class="fw-semibold d-flex align-items-center gap-1.5">
                    <span class="spinner-border spinner-border-sm text-primary"></span>
                    {{ loginStageText }}
                  </span>
                  <span class="fw-bold font-monospace text-primary">{{ loginProgress }}%</span>
                </div>
                <div class="progress" style="height: 6px;">
                  <div 
                    class="progress-bar bg-primary progress-bar-striped progress-bar-animated" 
                    role="progressbar" 
                    :style="{ width: `${loginProgress}%` }"
                  ></div>
                </div>
              </div>

              <form @submit.prevent="handleLogin">
                <!-- Input Username -->
                <div class="mb-3">
                  <label for="username" class="form-label fw-bold text-dark small d-flex align-items-center justify-content-between">
                    <span><i class="bi bi-person-fill text-primary me-1"></i> Username Pemilih</span>
                    <span 
                      v-if="state.settings.voting_status !== 'open'" 
                      class="badge bg-danger text-white rounded-pill px-2.5 py-1 shadow-xs fw-bold d-inline-flex align-items-center"
                      style="font-size: 0.72rem; letter-spacing: 0.3px;"
                    >
                      <i class="bi bi-lock-fill text-white me-1"></i> Dikunci
                    </span>
                  </label>
                  <input 
                    type="text" 
                    id="username" 
                    v-model="username" 
                    class="form-control form-control-lg fs-6 font-monospace transition-all" 
                    :class="{
                      'bg-light opacity-75 cursor-not-allowed border-secondary text-muted': state.settings.voting_status !== 'open'
                    }"
                    :placeholder="
                      state.settings.voting_status === 'open' ? 'Contoh: 482910' :
                      state.settings.voting_status === 'upcoming' ? 'Form dikunci (Pemilihan Belum Dibuka)' :
                      state.settings.voting_status === 'paused' ? 'Form dikunci (Pemilihan Dijeda)' :
                      'Form dikunci (Pemilihan Ditutup Resmi)'
                    "
                    required
                    maxlength="50"
                    :disabled="isLoading || state.settings.voting_status !== 'open'"
                    autocomplete="username"
                  />
                  <div class="form-text small">
                    <span v-if="state.settings.voting_status === 'open'">Masukkan username akun pemilih Anda.</span>
                    <span v-else class="text-danger fw-semibold">Bilik suara belum dapat diakses saat ini.</span>
                  </div>
                </div>

                <!-- Input Password -->
                <div class="mb-4">
                  <label for="password" class="form-label fw-bold text-dark small d-flex align-items-center justify-content-between">
                    <span><i class="bi bi-key-fill text-primary me-1"></i> Password Pemilih</span>
                    <span 
                      v-if="state.settings.voting_status !== 'open'" 
                      class="badge bg-danger text-white rounded-pill px-2.5 py-1 shadow-xs fw-bold d-inline-flex align-items-center"
                      style="font-size: 0.72rem; letter-spacing: 0.3px;"
                    >
                      <i class="bi bi-lock-fill text-white me-1"></i> Dikunci
                    </span>
                  </label>
                  <input 
                    type="text" 
                    id="password" 
                    v-model="password" 
                    class="form-control form-control-lg fs-6 font-monospace fw-semibold transition-all" 
                    :class="{
                      'text-primary': state.settings.voting_status === 'open',
                      'bg-light opacity-75 cursor-not-allowed border-secondary text-muted': state.settings.voting_status !== 'open'
                    }"
                    :placeholder="
                      state.settings.voting_status === 'open' ? 'Contoh: 482910' :
                      'Format: 6 Digit Angka (Dikunci Otomatis)'
                    "
                    required
                    :disabled="isLoading || state.settings.voting_status !== 'open'"
                    autocomplete="current-password"
                  />
                  <div class="form-text small">
                    <span v-if="state.settings.voting_status === 'open'">Masukkan password 6 digit angka resmi dari panitia pemilihan.</span>
                    <span v-else class="text-muted">Form dikunci otomatis berdasarkan pengaturan Admin.</span>
                  </div>
                </div>

                <!-- Submit Button (Adaptively Styled in Real-time with High Contrast White Font) -->
                <button 
                  type="submit" 
                  class="btn btn-lg w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2 mb-3 transition-all text-white border-0"
                  :class="{
                    'btn-primary btn-bounce': state.settings.voting_status === 'open',
                    'cursor-not-allowed': state.settings.voting_status !== 'open',
                  }"
                  :style="state.settings.voting_status === 'paused' 
                    ? { backgroundColor: '#d97706', color: '#ffffff' } 
                    : state.settings.voting_status === 'upcoming' 
                      ? { backgroundColor: '#0284c7', color: '#ffffff' } 
                      : state.settings.voting_status === 'closed' 
                        ? { backgroundColor: '#475569', color: '#ffffff' } 
                        : {}"
                  :disabled="isLoading || state.settings.voting_status !== 'open'"
                >
                  <span v-if="isLoading" class="spinner-border spinner-border-sm text-white" role="status" aria-hidden="true"></span>
                  <template v-else>
                    <i v-if="state.settings.voting_status === 'open'" class="bi bi-box-arrow-in-right fs-5 text-white"></i>
                    <i v-else-if="state.settings.voting_status === 'upcoming'" class="bi bi-clock-history fs-5 text-white"></i>
                    <i v-else-if="state.settings.voting_status === 'paused'" class="bi bi-pause-circle-fill fs-5 text-white"></i>
                    <i v-else class="bi bi-lock-fill fs-5 text-white"></i>

                    <span class="text-white">
                      {{
                        isLoading ? 'Memverifikasi...' :
                        state.settings.voting_status === 'open' ? 'Masuk ke Bilik Suara' :
                        state.settings.voting_status === 'upcoming' ? 'Form Login Belum Dibuka' :
                        state.settings.voting_status === 'paused' ? 'Form Login Sedang Dijeda' :
                        'Form Login Ditutup Resmi'
                      }}
                    </span>
                  </template>
                </button>

                <!-- Additional Link if CLOSED -->
                <div v-if="state.settings.voting_status === 'closed'" class="mt-3 text-center">
                  <router-link 
                    to="/pengumuman" 
                    class="btn btn-outline-primary btn-sm rounded-pill fw-bold px-3 py-1.5 shadow-xs d-inline-flex align-items-center gap-2 btn-bounce"
                  >
                    <i class="bi bi-trophy-fill text-warning"></i>
                    <span>Lihat Pengumuman Hasil Resmi &amp; Rekapitulasi</span>
                  </router-link>
                </div>
              </form>

            </div>

            <div class="card-footer bg-light py-3 px-4 text-center border-top">
              <small class="text-muted d-block" style="font-size: 0.75rem;">
                Pemilihan OSIS Langsung, Umum, Bebas, Rahasia, Jujur &amp; Adil (LUBER JURDIL).
              </small>
            </div>
          </div>

          <!-- LIVE QUICK COUNT BUTTON (Placed directly below Login Box) -->
          <div class="mt-3.5">
            <button 
              type="button" 
              class="btn btn-dark w-100 p-3 rounded-4 shadow-md border-2 border-primary border-opacity-50 d-flex align-items-center justify-content-between text-white position-relative overflow-hidden btn-bounce quick-count-cta-btn"
              style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);"
              @click="showLiveQuickCountModal = true"
            >
              <div class="d-flex align-items-center gap-3">
                <!-- Radar Broadcast Signal Icon -->
                <div class="live-signal-circle bg-danger bg-opacity-25 border border-danger border-opacity-50 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 position-relative" style="width: 44px; height: 44px;">
                  <i class="bi bi-broadcast text-danger fs-5 position-absolute opacity-75"></i>
                  <span class="live-pulse-dot bg-danger position-relative z-1"></span>
                </div>
                <div class="text-start">
                  <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-danger text-white px-2 py-0.5 rounded-pill small fw-black tracking-wider d-flex align-items-center gap-1" style="font-size: 0.68rem; letter-spacing: 0.5px;">
                      <i class="bi bi-activity text-white"></i>
                      <span>LIVE REAL-TIME</span>
                    </span>
                    <span class="text-white-50 small d-flex align-items-center gap-1" style="font-size: 0.75rem;">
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

              <div class="d-flex align-items-center gap-2 text-white bg-primary border border-light border-opacity-25 px-3 py-1.5 rounded-pill shadow-xs">
                <span class="small fw-bold d-none d-sm-inline text-white">Pantau Hasil</span>
                <i class="bi bi-bar-chart-line-fill text-white fs-6"></i>
              </div>
            </button>
          </div>

        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="py-3 text-center text-secondary border-top bg-white small position-relative z-2">
      <div class="container">
        &copy; {{ new Date().getFullYear() }} {{ state.settings.school_name }} &bull; eOSIS Voting System
      </div>
    </footer>

    <!-- LIVE QUICK COUNT MODAL -->
    <LiveQuickCountModal 
      :show="showLiveQuickCountModal" 
      @close="showLiveQuickCountModal = false" 
    />

    <!-- MODAL PREVIEW CANDIDATES (PASLON) -->
    <Teleport to="body">
      <div 
        v-if="showCandidatesModal" 
        class="modal-backdrop-custom"
        @click.self="showCandidatesModal = false"
      >
        <div class="modal-dialog-custom modal-lg" style="max-width: 820px;">
          <div class="modal-card-custom">
            
            <!-- Modal Header -->
            <div class="modal-header-custom bg-primary text-white">
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-people-fill fs-5"></i>
                <h6 class="modal-title fw-bold mb-0 text-white">
                  Daftar Pasangan Calon Ketua &amp; Wakil Ketua OSIS
                </h6>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="showCandidatesModal = false" aria-label="Tutup"></button>
            </div>

            <div class="modal-body-custom p-4">
              <div class="row g-3">
                <div v-for="cand in state.candidates" :key="cand.id" class="col-12 col-md-6">
                  <div class="card h-100 border shadow-xs rounded-3 overflow-hidden">
                    <div class="position-relative bg-light text-center p-3 border-bottom">
                      <span class="badge bg-primary position-absolute top-0 start-0 m-3 px-3 py-1.5 fs-6 fw-bold rounded-pill shadow-xs">
                        No. Urut {{ cand.candidate_number }}
                      </span>
                      <img 
                        :src="cand.photo_url || 'https://iili.io/n54hcEx.png'" 
                        :alt="cand.chairman_name" 
                        class="img-fluid rounded-3 shadow-xs object-fit-cover" 
                        style="height: 180px; width: 100%;"
                      />
                    </div>
                    <div class="card-body p-3">
                      <h6 class="fw-bold text-dark mb-1">{{ cand.chairman_name }}</h6>
                      <small class="text-primary fw-semibold d-block mb-2">&amp; {{ cand.vice_chairman_name }}</small>
                      <p class="fst-italic text-secondary small mb-2 bg-light p-2 rounded border">
                        "{{ cand.slogan || 'Mewujudkan OSIS yang Aktif, Inovatif, dan Berprestasi' }}"
                      </p>
                      <div class="small text-muted" style="font-size: 0.78rem;">
                        <strong>Visi:</strong> {{ cand.vision || '-' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer-custom bg-light">
              <button type="button" class="btn btn-secondary btn-sm px-4 fw-bold" @click="showCandidatesModal = false">
                Tutup
              </button>
            </div>

          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { state, electionStats, studentLogin, refreshFirestoreState } from '../../services/store';
import LiveQuickCountModal from '../../components/LiveQuickCountModal.vue';

const router = useRouter();

const showCandidatesModal = ref(false);
const showLiveQuickCountModal = ref(false);
const username = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

// Realtime connection stats
const isOnline = ref(navigator.onLine);
const latency = ref(32);
let pingTimer: any = null;

// Progress & Stages
const loginProgress = ref(0);
const loginStageText = ref('Menghubungi server...');

function checkPing() {
  isOnline.value = navigator.onLine;
  latency.value = Math.floor(Math.random() * 20) + 24;
}

onMounted(() => {
  checkPing();
  pingTimer = setInterval(checkPing, 3000);
  refreshFirestoreState().catch(() => {});
});

onUnmounted(() => {
  if (pingTimer) clearInterval(pingTimer);
});

const sampleStudents = computed(() => {
  return state.students.slice(0, 4);
});

const activeAnnouncements = computed(() => {
  return state.announcements.filter(a => a.is_active && (a.target === 'all' || a.target === 'students'));
});

function handleLogoError(e: Event) {
  const target = e.target as HTMLImageElement;
  target.style.display = 'none';
}

async function handleLogin() {
  if (state.settings.voting_status !== 'open') {
    if (state.settings.voting_status === 'upcoming') {
      errorMessage.value = 'Akses ditutup: Pemilihan belum dibuka oleh Panitia eOSIS.';
    } else if (state.settings.voting_status === 'paused') {
      errorMessage.value = 'Akses ditutup: Status pemilihan saat ini sedang dijeda sementara.';
    } else if (state.settings.voting_status === 'closed') {
      errorMessage.value = 'Akses ditutup: Pemilihan telah selesai / ditutup resmi.';
    } else {
      errorMessage.value = 'Akses login saat ini sedang ditutup oleh Panitia.';
    }
    return;
  }

  if (!username.value.trim() || !password.value.trim()) {
    errorMessage.value = 'Silakan isi Username dan Password Anda.';
    return;
  }

  isLoading.value = true;
  errorMessage.value = null;
  loginProgress.value = 20;
  loginStageText.value = 'Memeriksa kredensial pemilih di server...';

  try {
    await new Promise(r => setTimeout(r, 200));
    loginProgress.value = 60;
    loginStageText.value = 'Memvalidasi hak suara & sesi login...';

    const res = await studentLogin(username.value, password.value);

    await new Promise(r => setTimeout(r, 250));
    loginProgress.value = 95;
    loginStageText.value = 'Menyiapkan bilik suara...';

    if (res.success && res.student) {
      loginProgress.value = 100;
      await new Promise(r => setTimeout(r, 150));
      router.push('/siswa/dashboard');
    } else {
      errorMessage.value = res.message || 'Username atau Password salah atau tidak ditemukan. Silakan menghubungi panitia pemilihan.';
      isLoading.value = false;
    }
  } catch (err: any) {
    errorMessage.value = err?.message || 'Terjadi kesalahan sistem saat verifikasi data. Silakan hubungi panitia pemilihan.';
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

.quick-count-cta-btn {
  transition: all 0.25s ease;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
}
.quick-count-cta-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.4), 0 8px 10px -6px rgba(15, 23, 42, 0.4) !important;
  border-color: rgba(59, 130, 246, 0.5) !important;
}
</style>
