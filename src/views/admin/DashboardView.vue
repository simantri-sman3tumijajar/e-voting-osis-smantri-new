<template>
  <div class="animate-fade-in">
    
    <!-- Header Banner -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
      <div>
        <div class="d-flex align-items-center gap-2 mb-1">
          <h3 class="fw-bold text-dark mb-0">Beranda Administrator</h3>
          <span 
            class="badge rounded-pill px-2.5 py-1 fw-bold"
            :class="{
              'bg-primary text-white': activeUserRole === 'Super Admin',
              'bg-success text-white': activeUserRole === 'Ketua Panitia',
              'bg-info text-dark': activeUserRole === 'Pembina OSIS',
              'bg-warning text-dark': activeUserRole === 'Saksi MPK',
              'bg-secondary text-white': activeUserRole === 'Anggota Panitia'
            }"
            style="font-size: 0.75rem;"
          >
            {{ activeUserRole }}
          </span>
        </div>
        <p class="text-secondary mb-0">
          Selamat datang, <strong class="text-dark">{{ activeUserName }}</strong> &bull; Statistik Pemilihan OSIS {{ state.settings.school_name }} Periode {{ state.settings.election_period }}
        </p>
      </div>

      <div class="d-flex flex-wrap align-items-center gap-2">
        <button @click="refreshData" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 shadow-sm" :disabled="isRefreshing">
          <i class="bi bi-arrow-clockwise" :class="{ 'spinner-border spinner-border-sm border-0': isRefreshing }"></i>
          <span>Segarkan</span>
        </button>
        <button @click="showResetModal = true" class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 shadow-sm">
          <i class="bi bi-arrow-counterclockwise"></i>
          <span>Reset Pemilihan</span>
        </button>
        <router-link to="/admin/perolehan-suara" class="btn btn-primary btn-sm d-flex align-items-center gap-1 shadow-sm">
          <i class="bi bi-bar-chart-fill"></i>
          <span>Quick Count</span>
        </router-link>
      </div>
    </div>

    <!-- Alert Notifications -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show border-0 shadow-sm mb-4" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i> {{ alertMessage }}
      <button type="button" class="btn-close" @click="alertMessage = null"></button>
    </div>

    <!-- 5 Main Stats Cards as required -->
    <div class="row g-3 mb-4">
      
      <!-- 1. Total DPT (Siswa + Guru & Warga Sekolah) -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 p-3 card-hover bg-white border-start border-primary border-4">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="text-secondary small fw-bold text-uppercase">Total DPT Pemilih</span>
            <div class="rounded-circle bg-primary bg-opacity-10 text-primary p-2">
              <i class="bi bi-people-fill fs-5"></i>
            </div>
          </div>
          <h3 class="fw-bold text-dark mb-1">{{ stats.totalDPT }} <span class="fs-6 fw-normal text-muted">Pemilih</span></h3>
          <div class="text-muted small d-flex flex-wrap gap-1 mt-1">
            <span class="badge bg-light text-dark border">{{ stats.totalStudentsOnly }} Siswa</span>
            <span class="badge bg-light text-primary border">{{ stats.totalStaff }} Guru/Staf</span>
          </div>
        </div>
      </div>

      <!-- 2. Total Kelas & Kandidat -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 p-3 card-hover bg-white border-start border-info border-4">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="text-secondary small fw-bold text-uppercase">Kandidat &amp; Kelas</span>
            <div class="rounded-circle bg-info bg-opacity-10 text-info p-2">
              <i class="bi bi-person-badge-fill fs-5"></i>
            </div>
          </div>
          <h3 class="fw-bold text-dark mb-1">{{ stats.totalCandidates }} <span class="fs-6 fw-normal text-muted">Paslon</span></h3>
          <div class="text-muted small mt-1">
            {{ stats.totalClasses }} Kelas Terdata
          </div>
        </div>
      </div>

      <!-- 3. Sudah Memilih -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 p-3 card-hover bg-white border-start border-success border-4">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="text-success small fw-bold text-uppercase">Suara Sah Masuk</span>
            <div class="rounded-circle bg-success bg-opacity-10 text-success p-2">
              <i class="bi bi-check2-circle fs-5"></i>
            </div>
          </div>
          <h3 class="fw-bold text-success mb-1">{{ stats.totalVoted }} <span class="fs-6 fw-normal text-muted">Suara</span></h3>
          <div class="progress my-2" style="height: 6px; border-radius: 999px;">
            <div 
              class="progress-bar bg-success progress-bar-striped progress-bar-animated" 
              role="progressbar" 
              :style="{ width: `${stats.participationPercentage}%` }"
              :aria-valuenow="stats.participationPercentage" 
              aria-valuemin="0" 
              aria-valuemax="100"
            ></div>
          </div>
          <div class="text-muted small d-flex flex-wrap gap-1 mt-1">
            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">{{ stats.totalVotedStudents }} Siswa</span>
            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">{{ stats.totalVotedStaff }} Guru/Staf</span>
            <span class="text-success fw-bold ms-auto small">{{ stats.participationPercentage }}%</span>
          </div>
        </div>
      </div>

      <!-- 4. Belum Memilih -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-sm rounded-4 h-100 p-3 card-hover bg-white border-start border-danger border-4">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="text-danger small fw-bold text-uppercase">Belum Memilih</span>
            <div class="rounded-circle bg-danger bg-opacity-10 text-danger p-2">
              <i class="bi bi-clock-history fs-5"></i>
            </div>
          </div>
          <h3 class="fw-bold text-danger mb-1">{{ stats.totalNotVoted }} <span class="fs-6 fw-normal text-muted">Pemilih</span></h3>
          <div class="progress my-2" style="height: 6px; border-radius: 999px;">
            <div 
              class="progress-bar bg-danger" 
              role="progressbar" 
              :style="{ width: `${stats.notVotedPercentage}%` }"
              :aria-valuenow="stats.notVotedPercentage" 
              aria-valuemin="0" 
              aria-valuemax="100"
            ></div>
          </div>
          <div class="text-muted small d-flex flex-wrap gap-1 mt-1">
            <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25">{{ stats.totalNotVotedStudents }} Siswa</span>
            <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25">{{ stats.totalNotVotedStaff }} Guru/Staf</span>
            <span class="text-danger fw-bold ms-auto small">{{ stats.notVotedPercentage }}%</span>
          </div>
        </div>
      </div>

    </div>

    <!-- Voter Turnout Progress Element (Suara Masuk vs Total DPT: Siswa + Guru dan Warga Sekolah) -->
    <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 mb-3">
        <div>
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="p-1.5 rounded-3 bg-primary bg-opacity-10 text-primary d-inline-flex">
              <i class="bi bi-bar-chart-steps fs-5"></i>
            </span>
            <h5 class="fw-bold text-dark mb-0">Progres Suara Masuk vs Total DPT</h5>
          </div>
          <small class="text-muted">
            Persentase akumulasi suara masuk dibandingkan total Daftar Pemilih Tetap (Siswa + Guru dan Warga Sekolah)
          </small>
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <div class="badge bg-light text-dark border px-3 py-2 rounded-pill shadow-xs">
            <i class="bi bi-people-fill text-primary me-1"></i> Total DPT: <strong>{{ stats.totalDPT }}</strong>
          </div>
          <div class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill shadow-xs">
            <i class="bi bi-check2-circle me-1"></i> Masuk: <strong>{{ stats.totalVoted }} Suara</strong>
          </div>
          <div class="badge bg-primary fs-6 px-3 py-2 rounded-pill shadow-sm">
            {{ stats.participationPercentage }}% Suara Masuk
          </div>
        </div>
      </div>

      <!-- Main Combined Progress Bar with Stacked Breakdown -->
      <div class="position-relative mb-2">
        <div class="progress" style="height: 22px; border-radius: 12px; background-color: #e9ecef; box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);">
          <!-- Siswa Voted Portion -->
          <div 
            class="progress-bar bg-success progress-bar-striped progress-bar-animated fw-bold" 
            role="progressbar" 
            :style="{ width: `${stats.studentShareOfDPTPercentage}%` }"
            :title="`Suara Siswa: ${stats.totalVotedStudents} (${stats.studentShareOfDPTPercentage}%)`"
          >
            <span v-if="stats.studentShareOfDPTPercentage >= 10">
              Siswa {{ stats.studentShareOfDPTPercentage }}%
            </span>
          </div>
          <!-- Guru & Warga Sekolah Voted Portion -->
          <div 
            class="progress-bar bg-info progress-bar-striped progress-bar-animated fw-bold text-dark" 
            role="progressbar" 
            :style="{ width: `${stats.staffShareOfDPTPercentage}%` }"
            :title="`Suara Guru & Warga Sekolah: ${stats.totalVotedStaff} (${stats.staffShareOfDPTPercentage}%)`"
          >
            <span v-if="stats.staffShareOfDPTPercentage >= 8">
              Guru/Staf {{ stats.staffShareOfDPTPercentage }}%
            </span>
          </div>
        </div>
      </div>

      <!-- Min / Current / Max Labels -->
      <div class="d-flex justify-content-between text-muted small mb-3">
        <span>0% (0 Suara)</span>
        <span class="text-center fw-medium text-dark">
          Akumulasi: <strong class="text-success">{{ stats.totalVoted }}</strong> dari <strong class="text-primary">{{ stats.totalDPT }}</strong> Total DPT (<strong>{{ stats.participationPercentage }}%</strong>)
        </span>
        <span>Target: 100% ({{ stats.totalDPT }} Suara)</span>
      </div>

      <!-- Detailed Breakdown Cards (Siswa vs Guru/Staf vs Total) -->
      <div class="row g-2 pt-2 border-top">
        <!-- 1. Siswa Breakdown -->
        <div class="col-12 col-md-4">
          <div class="p-3 bg-light rounded-3 border h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-person text-success"></i> Suara Siswa
              </span>
              <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">
                {{ stats.studentTurnoutPercentage }}%
              </span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1.5">
              <span>{{ stats.totalVotedStudents }} Masuk</span>
              <span>DPT: {{ stats.totalStudentsOnly }} Siswa</span>
            </div>
            <div class="progress" style="height: 8px; border-radius: 999px;">
              <div 
                class="progress-bar bg-success" 
                role="progressbar" 
                :style="{ width: `${stats.studentTurnoutPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>

        <!-- 2. Guru & Warga Sekolah Breakdown -->
        <div class="col-12 col-md-4">
          <div class="p-3 bg-light rounded-3 border h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-mortarboard text-info"></i> Guru &amp; Warga Sekolah
              </span>
              <span class="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25">
                {{ stats.staffTurnoutPercentage }}%
              </span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1.5">
              <span>{{ stats.totalVotedStaff }} Masuk</span>
              <span>DPT: {{ stats.totalStaff }} Guru/Staf</span>
            </div>
            <div class="progress" style="height: 8px; border-radius: 999px;">
              <div 
                class="progress-bar bg-info" 
                role="progressbar" 
                :style="{ width: `${stats.staffTurnoutPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>

        <!-- 3. Total Keseluruhan DPT -->
        <div class="col-12 col-md-4">
          <div class="p-3 bg-light rounded-3 border h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-pie-chart text-primary"></i> Total DPT Keseluruhan
              </span>
              <span class="badge bg-primary text-white">
                {{ stats.participationPercentage }}% Total
              </span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1.5">
              <span>{{ stats.totalVoted }} Suara Masuk</span>
              <span>Sisa: {{ stats.totalNotVoted }} Belum</span>
            </div>
            <div class="progress" style="height: 8px; border-radius: 999px;">
              <div 
                class="progress-bar bg-primary" 
                role="progressbar" 
                :style="{ width: `${stats.participationPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Middle Section: Live Tally & Chart -->
    <div class="row g-4 mb-4">
      <!-- Live Candidate Standings -->
      <div class="col-12 col-lg-6">
        <div class="card border-0 shadow-sm rounded-4 h-100 bg-white">
          <div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
            <h6 class="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
              <i class="bi bi-trophy-fill text-warning"></i>
              Perolehan Suara Paslon Sementara
            </h6>
            <router-link to="/admin/perolehan-suara" class="btn btn-sm btn-light border py-1 px-2 text-primary" style="font-size: 0.8rem;">
              Detail &rarr;
            </router-link>
          </div>

          <div class="card-body p-4">
            <div v-if="state.candidates.length === 0" class="text-center py-4 text-muted">
              Belum ada calon kandidat.
            </div>

            <div v-else class="d-flex flex-column gap-3">
              <div 
                v-for="item in stats.candidateVotes" 
                :key="item.candidate.id"
                class="p-3 rounded-3 border bg-light position-relative overflow-hidden"
              >
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-primary rounded-circle p-2 px-2.5 fw-bold">
                      #{{ item.candidate.candidate_number }}
                    </span>
                    <div>
                      <span class="fw-bold text-dark d-block" style="font-size: 0.95rem;">
                        {{ item.candidate.chairman_name }}
                      </span>
                      <small class="text-muted">&amp; {{ item.candidate.vice_chairman_name }}</small>
                    </div>
                  </div>

                  <div class="text-end">
                    <span class="fs-5 fw-bold text-dark">{{ item.votes }}</span>
                    <small class="text-muted d-block" style="font-size: 0.75rem;">({{ item.percentage }}%)</small>
                  </div>
                </div>

                <div class="progress" style="height: 8px;">
                  <div 
                    class="progress-bar bg-primary" 
                    role="progressbar" 
                    :style="{ width: `${item.percentage}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="card-footer bg-light py-2.5 px-4 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small">
            <span class="text-muted">
              Total Suara Paslon: <strong class="text-dark">{{ stats.totalCandidateVotes }}</strong>
              ({{ stats.totalCandidateVotes > 0 ? '100%' : '0%' }})
            </span>
            <router-link
              v-if="stats.voteDiscrepancy !== 0"
              to="/admin/perolehan-suara"
              class="badge bg-warning text-dark text-decoration-none"
            >
              <i class="bi bi-exclamation-triangle-fill me-1"></i>
              Selisih {{ Math.abs(stats.voteDiscrepancy) }} vs Pemilih ({{ stats.totalVoted }}) &rarr; Rekonsiliasi
            </router-link>
            <span v-else class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">
              <i class="bi bi-check-circle-fill me-1"></i> Sinkron dengan Pemilih ({{ stats.totalVoted }})
            </span>
          </div>
        </div>
      </div>

      <!-- Quick Count Visual Chart -->
      <div class="col-12 col-lg-6">
        <QuickCountChart />
      </div>
    </div>

    <!-- Quick Navigation Action Grid -->
    <div class="row g-3">
      <div class="col-12 col-sm-6 col-md-3">
        <router-link to="/admin/siswa" class="card border-0 shadow-sm rounded-4 p-3 text-decoration-none card-hover bg-white text-dark">
          <div class="d-flex align-items-center gap-3">
            <div class="rounded-3 bg-primary bg-opacity-10 text-primary p-3">
              <i class="bi bi-person-plus-fill fs-4"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-0">Kelola Siswa</h6>
              <small class="text-muted">Tambah &amp; Import DPT</small>
            </div>
          </div>
        </router-link>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <router-link to="/admin/kandidat" class="card border-0 shadow-sm rounded-4 p-3 text-decoration-none card-hover bg-white text-dark">
          <div class="d-flex align-items-center gap-3">
            <div class="rounded-3 bg-success bg-opacity-10 text-success p-3">
              <i class="bi bi-person-badge-fill fs-4"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-0">Calon Kandidat</h6>
              <small class="text-muted">Visi, Misi &amp; Foto</small>
            </div>
          </div>
        </router-link>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <router-link to="/admin/kelas" class="card border-0 shadow-sm rounded-4 p-3 text-decoration-none card-hover bg-white text-dark">
          <div class="d-flex align-items-center gap-3">
            <div class="rounded-3 bg-warning bg-opacity-10 text-warning p-3">
              <i class="bi bi-building fs-4"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-0">Kelola Kelas</h6>
              <small class="text-muted">Atur Rombongan Belajar</small>
            </div>
          </div>
        </router-link>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <router-link to="/admin/pengaturan" class="card border-0 shadow-sm rounded-4 p-3 text-decoration-none card-hover bg-white text-dark">
          <div class="d-flex align-items-center gap-3">
            <div class="rounded-3 bg-dark bg-opacity-10 text-dark p-3">
              <i class="bi bi-sliders fs-4"></i>
            </div>
            <div>
              <h6 class="fw-bold mb-0">Pengaturan</h6>
              <small class="text-muted">Identitas &amp; DB Firebase</small>
            </div>
          </div>
        </router-link>
      </div>
    </div>

    <!-- Reset Data Modal Component -->
    <ResetDataModal 
      :show="showResetModal" 
      @close="showResetModal = false" 
      @success="handleResetSuccess"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { state, electionStats, initializeStore } from '../../services/store';
import QuickCountChart from '../../components/QuickCountChart.vue';
import ResetDataModal from '../../components/ResetDataModal.vue';

const stats = computed(() => electionStats.value);
const isRefreshing = ref(false);
const showResetModal = ref(false);
const alertMessage = ref<string | null>(null);

const activeUserRole = computed(() => state.currentAdminSession?.role || 'Super Admin');
const activeUserName = computed(() => state.currentAdminSession?.name || state.settings.admin_username || 'Administrator');

async function refreshData() {
  isRefreshing.value = true;
  await initializeStore();
  setTimeout(() => {
    isRefreshing.value = false;
  }, 400);
}

function handleResetSuccess(msg: string) {
  alertMessage.value = msg;
  setTimeout(() => {
    alertMessage.value = null;
  }, 5000);
}
</script>
