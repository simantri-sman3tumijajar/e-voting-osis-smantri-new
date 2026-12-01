<template>
  <div class="min-vh-100 bg-light d-flex flex-column justify-content-between">
    
    <!-- Top Header Bar -->
    <header class="bg-white border-bottom py-3 px-4 shadow-sm sticky-top">
      <div class="container d-flex align-items-center justify-content-between">
        <div class="d-flex align-items-center gap-3">
          <img 
            :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
            alt="Logo OSIS SMAN 3 Tumijajar" 
            class="rounded-circle shadow-sm object-fit-contain bg-white p-1 border"
            style="width: 42px; height: 42px;"
            @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
          />
          <div>
            <h5 class="fw-bold mb-0 text-dark">{{ state.settings.school_name }}</h5>
            <small class="text-muted d-block">{{ state.settings.election_title }} &bull; Periode {{ state.settings.election_period }}</small>
          </div>
        </div>

        <button 
          @click="openLogoutModal" 
          class="btn btn-outline-danger btn-sm d-flex align-items-center gap-2 btn-bounce shadow-sm"
        >
          <i class="bi bi-box-arrow-right"></i>
          <span>Keluar</span>
        </button>
      </div>
    </header>

    <!-- Main Content Container -->
    <main class="container my-5">
      <div class="row justify-content-center">
        <div class="col-12 col-md-10 col-lg-8">
          
          <!-- Student Biodata Card -->
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 modal-pop">
            <div class="card-header bg-dark text-white p-4 d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div class="d-flex align-items-center gap-3">
                <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold fs-3 shadow" style="width: 56px; height: 56px;">
                  <i class="bi bi-person-fill"></i>
                </div>
                <div>
                  <h4 class="fw-bold mb-0 text-white">{{ currentStudent?.name }}</h4>
                  <small class="text-white-50">
                    {{ isStaffMember ? `${(currentStudent as any).role_title || 'Guru & Warga Sekolah'} / DPT Pemilih Terdaftar` : 'Siswa / DPT Pemilih Terdaftar' }}
                  </small>
                </div>
              </div>

              <!-- Status Badge -->
              <div>
                <span 
                  v-if="currentStudent?.has_voted" 
                  class="badge bg-success bg-opacity-25 text-white border border-success border-opacity-50 px-3 py-2 rounded-pill fs-6 d-inline-flex align-items-center gap-1"
                >
                  <i class="bi bi-check-circle-fill text-success"></i> Sudah Memilih
                </span>
                <span 
                  v-else 
                  class="badge bg-warning text-dark border border-warning px-3 py-2 rounded-pill fs-6 d-inline-flex align-items-center gap-1"
                >
                  <i class="bi bi-clock-fill"></i> Belum Memilih
                </span>
              </div>
            </div>

            <div class="card-body p-4 p-md-5">
              
              <!-- Biodata Details Table -->
              <h6 class="fw-bold text-dark border-bottom pb-2 mb-3">
                <i class="bi bi-person-lines-fill text-primary me-2"></i> Biodata Pemilih
              </h6>

              <div class="row g-3 mb-4">
                <div class="col-12 col-sm-6">
                  <div class="p-3 bg-light rounded-3 border">
                    <small class="text-muted d-block mb-1">Username Akun Pemilih</small>
                    <span class="fw-bold text-dark fs-6 font-monospace">{{ currentStudent?.username }}</span>
                  </div>
                </div>

                <div class="col-12 col-sm-6">
                  <div class="p-3 bg-light rounded-3 border">
                    <small class="text-muted d-block mb-1">{{ isStaffMember ? 'Peran / Jabatan' : 'Kelas' }}</small>
                    <span class="fw-bold text-dark fs-6">{{ studentClassName }}</span>
                  </div>
                </div>

                <div class="col-12 col-sm-6">
                  <div class="p-3 bg-light rounded-3 border">
                    <small class="text-muted d-block mb-1">Password Pemilih</small>
                    <span class="fw-bold text-primary font-monospace fs-6">{{ currentStudent?.password || '••••••' }}</span>
                  </div>
                </div>

                <div class="col-12 col-sm-6">
                  <div class="p-3 bg-light rounded-3 border">
                    <small class="text-muted d-block mb-1">Status Hak Suara</small>
                    <span 
                      class="fw-bold fs-6"
                      :class="currentStudent?.has_voted ? 'text-success' : 'text-danger'"
                    >
                      {{ currentStudent?.has_voted ? '1 Suara Terpakai' : '1 Hak Suara Tersedia' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- CONDITION 1: ALREADY VOTED -->
              <div v-if="currentStudent?.has_voted" class="alert alert-success border-success bg-success bg-opacity-10 rounded-4 p-4 text-center animate-fade-in">
                <div class="d-inline-flex p-3 rounded-circle bg-success text-white mb-3 shadow-sm">
                  <i class="bi bi-patch-check-fill display-5"></i>
                </div>
                <h4 class="fw-bold text-success mb-2">
                  Anda sudah menggunakan hak suara
                </h4>
                <p class="text-secondary mb-3">
                  Terima kasih atas partisipasi aktif Anda dalam Pemilihan Ketua &amp; Wakil Ketua OSIS Periode {{ state.settings.election_period }}. Suara Anda telah disimpan secara aman dan rahasia.
                </p>
                <div v-if="currentStudent?.voted_at" class="small text-muted font-monospace bg-white d-inline-block py-1 px-3 rounded-pill border mb-3">
                  <i class="bi bi-clock-history me-1 text-success"></i> Waktu Pemilihan: {{ formatDateTime(currentStudent.voted_at) }}
                </div>
                <div>
                  <button @click="openLogoutModal" class="btn btn-outline-secondary btn-sm px-4 py-2 btn-bounce">
                    <i class="bi bi-box-arrow-right me-1"></i> Keluar dari Akun Pemilih
                  </button>
                </div>
              </div>

              <!-- CONDITION 2: NOT VOTED YET -->
              <div v-else class="text-center p-4 border rounded-4 animate-fade-in" :class="state.settings.voting_status === 'open' ? 'bg-primary bg-opacity-10 border-primary border-opacity-25' : state.settings.voting_status === 'paused' ? 'bg-warning bg-opacity-10 border-warning border-opacity-50' : state.settings.voting_status === 'upcoming' ? 'bg-info bg-opacity-10 border-info border-opacity-50' : 'bg-secondary bg-opacity-10 border-secondary border-opacity-50'">
                
                <div 
                  class="d-inline-flex p-3 rounded-circle text-white mb-3 shadow-sm"
                  :class="state.settings.voting_status === 'open' ? 'bg-primary' : state.settings.voting_status === 'paused' ? 'bg-warning text-dark' : state.settings.voting_status === 'upcoming' ? 'bg-info text-dark' : 'bg-secondary'"
                >
                  <i 
                    :class="state.settings.voting_status === 'open' ? 'bi bi-envelope-paper-heart-fill' : state.settings.voting_status === 'paused' ? 'bi bi-pause-circle-fill' : state.settings.voting_status === 'upcoming' ? 'bi bi-clock-history' : 'bi bi-lock-fill'"
                    class="display-5"
                  ></i>
                </div>

                <!-- TITLE & MESSAGE BASED ON STATUS -->
                <template v-if="state.settings.voting_status === 'open'">
                  <h4 class="fw-bold text-dark mb-2">
                    Hak Suara Anda Siap Digunakan!
                  </h4>
                  <p class="text-secondary mb-4 mx-auto" style="max-width: 500px;">
                    Silakan pelajari visi, misi, dan program kerja masing-masing calon kandidat sebelum menentukan pilihan Anda.
                  </p>

                  <!-- Active Vote Button -->
                  <router-link 
                    to="/siswa/bilik-suara" 
                    class="btn btn-primary btn-lg px-5 py-3 fw-bold rounded-pill shadow d-inline-flex align-items-center gap-2 btn-bounce"
                  >
                    <i class="bi bi-check2-square fs-4"></i>
                    <span>Berikan Suara Sekarang</span>
                  </router-link>
                </template>

                <template v-else-if="state.settings.voting_status === 'paused'">
                  <h4 class="fw-bold text-dark mb-2">
                    Pemilihan Saat Ini Dijeda
                  </h4>
                  <p class="text-dark fw-medium mb-4 mx-auto" style="max-width: 520px;">
                    Siswa tidak dapat memberikan suara saat ini. Silakan tunggu informasi lebih lanjut dari Panitia eOSIS SMAN 3 Tumijajar.
                  </p>

                  <button 
                    type="button" 
                    class="btn btn-warning text-dark btn-lg px-5 py-3 fw-bold rounded-pill shadow-xs d-inline-flex align-items-center gap-2 cursor-not-allowed opacity-75"
                    disabled
                  >
                    <i class="bi bi-pause-circle fs-4"></i>
                    <span>Bilik Suara Sedang Dijeda</span>
                  </button>
                </template>

                <template v-else-if="state.settings.voting_status === 'upcoming'">
                  <h4 class="fw-bold text-dark mb-2">
                    Pemilihan Belum Dibuka
                  </h4>
                  <p class="text-secondary mb-4 mx-auto" style="max-width: 500px;">
                    Pemilihan belum dimulai oleh Panitia. Bilik suara digital akan dibuka sesuai jadwal operasional.
                  </p>

                  <button 
                    type="button" 
                    class="btn btn-info text-dark btn-lg px-5 py-3 fw-bold rounded-pill shadow-xs d-inline-flex align-items-center gap-2 cursor-not-allowed opacity-75"
                    disabled
                  >
                    <i class="bi bi-clock fs-4"></i>
                    <span>Bilik Suara Belum Dibuka</span>
                  </button>
                </template>

                <template v-else-if="state.settings.voting_status === 'closed'">
                  <h4 class="fw-bold text-dark mb-2">
                    Pemilihan Telah Ditutup
                  </h4>
                  <p class="text-secondary mb-4 mx-auto" style="max-width: 500px;">
                    Proses pencoblosan telah resmi berakhir. Terima kasih atas perhatian Anda.
                  </p>

                  <button 
                    type="button" 
                    class="btn btn-secondary btn-lg px-5 py-3 fw-bold rounded-pill shadow-xs d-inline-flex align-items-center gap-2 cursor-not-allowed opacity-75"
                    disabled
                  >
                    <i class="bi bi-lock-fill fs-4"></i>
                    <span>Pemilihan Selesai / Ditutup</span>
                  </button>
                </template>

              </div>

            </div>

            <div class="card-footer bg-light p-3 text-center border-top">
              <small class="text-muted">
                <i class="bi bi-shield-check text-success me-1"></i>
                Sistem E-Voting eOSIS menjamin kerahasiaan pilihan pemilih (Secret Ballot).
              </small>
            </div>
          </div>

          <!-- Voter Turnout Progress Card in Student/Voter Dashboard -->
          <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3">
              <div>
                <h6 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                  <i class="bi bi-bar-chart-steps text-primary"></i>
                  Partisipasi Suara Pemilihan
                </h6>
                <small class="text-muted">Progres suara masuk dari total DPT (Siswa + Guru dan Warga Sekolah)</small>
              </div>
              <div class="badge bg-primary px-3 py-2 rounded-pill fs-6 shadow-sm">
                {{ stats.participationPercentage }}% Suara Masuk
              </div>
            </div>

            <div class="progress mb-2" style="height: 18px; border-radius: 999px;">
              <div 
                class="progress-bar bg-success progress-bar-striped progress-bar-animated fw-bold" 
                role="progressbar" 
                :style="{ width: `${stats.participationPercentage}%` }"
                :aria-valuenow="stats.participationPercentage" 
                aria-valuemin="0" 
                aria-valuemax="100"
              >
                <span v-if="stats.participationPercentage > 5">{{ stats.participationPercentage }}%</span>
              </div>
            </div>

            <div class="d-flex justify-content-between text-muted small mt-1">
              <span>0%</span>
              <span><strong>{{ stats.totalVoted }}</strong> dari <strong>{{ stats.totalDPT }}</strong> Pemilih ({{ stats.totalStudentsOnly }} Siswa + {{ stats.totalStaff }} Guru &amp; Warga Sekolah)</span>
              <span>Target: 100%</span>
            </div>
          </div>

        </div>
      </div>
    </main>

    <!-- Logout Confirmation Modal -->
    <ConfirmStudentLogoutModal
      :show="showLogoutModal"
      :student-name="currentStudent?.name"
      :student-username="currentStudent?.username"
      :class-name="studentClassName"
      :has-voted="currentStudent?.has_voted"
      @close="showLogoutModal = false"
    />

    <!-- Footer -->
    <footer class="py-3 text-center text-secondary border-top bg-white small">
      <div class="container">
        &copy; {{ new Date().getFullYear() }} {{ state.settings.school_name }} &bull; eOSIS
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { state, getClassName, electionStats, refreshFirestoreState } from '../../services/store';
import ConfirmStudentLogoutModal from '../../components/ConfirmStudentLogoutModal.vue';

const stats = computed(() => electionStats.value);
const showLogoutModal = ref(false);

const currentStudent = computed(() => state.currentStudentSession);

const isStaffMember = computed(() => {
  return !!(currentStudent.value && (currentStudent.value as any).role_title);
});

onMounted(async () => {
  if (state.candidates.length === 0 || state.classes.length === 0) {
    try {
      await refreshFirestoreState();
    } catch (e) {
      console.warn('Dashboard fetch state error:', e);
    }
  }
});

const studentClassName = computed(() => {
  if (!currentStudent.value) return '-';
  if ((currentStudent.value as any).role_title) {
    return (currentStudent.value as any).role_title;
  }
  return getClassName((currentStudent.value as any).class_id);
});

function openLogoutModal() {
  showLogoutModal.value = true;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return dateStr;
  }
}
</script>

<style scoped>
.modal-pop {
  animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes modalPop {
  0% {
    opacity: 0;
    transform: scale(0.96) translateY(8px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
