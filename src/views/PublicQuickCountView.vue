<template>
  <div 
    class="qc-root min-vh-100 d-flex flex-column justify-content-between text-white position-relative"
    :class="{ 'qc-fullscreen-active': isFullscreen || isExpandedView }"
  >
    <!-- Top Header Bar -->
    <header class="qc-header py-2.5 px-3 px-md-4 border-bottom position-sticky top-0 z-3">
      <div class="container-fluid d-flex flex-wrap align-items-center justify-content-between gap-3">
        
        <!-- School Identity & Live Pill -->
        <div class="d-flex align-items-center gap-3">
          <router-link to="/" class="text-decoration-none d-flex align-items-center gap-2.5 text-white">
            <img 
              :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
              alt="Logo OSIS" 
              class="rounded-circle shadow-sm object-fit-contain bg-white p-1 border border-light border-opacity-25"
              style="width: 44px; height: 44px;"
              @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
            />
            <div>
              <div class="d-flex align-items-center gap-2">
                <h5 class="fw-bold mb-0 text-white leading-tight">{{ state.settings.school_name }}</h5>
                <span class="badge bg-danger text-white px-2 py-0.5 rounded-pill small fw-bold d-inline-flex align-items-center gap-1.5 shadow-xs">
                  <span class="qc-pulse-dot"></span>
                  <span>LIVE COUNT</span>
                </span>
              </div>
              <small class="text-white-50 d-block" style="font-size: 0.76rem;">
                {{ state.settings.election_title }} &bull; Periode {{ state.settings.election_period }}
              </small>
            </div>
          </router-link>
        </div>

        <!-- Center: Realtime Clock & Auto-Sync Status -->
        <div class="d-none d-lg-flex align-items-center gap-3 bg-dark bg-opacity-75 border border-secondary border-opacity-25 rounded-pill px-3.5 py-1.5 shadow-xs">
          <div class="d-flex align-items-center gap-2 text-white-50 small">
            <i class="bi bi-clock text-info"></i>
            <span class="font-monospace text-white fw-bold">{{ currentTimeStr }}</span>
          </div>
          <span class="text-secondary opacity-50">&bull;</span>
          <div class="d-flex align-items-center gap-2 small">
            <span class="qc-dot-green"></span>
            <span class="text-white-50">Sinkronisasi Real-Time:</span>
            <span class="font-monospace text-success fw-bold">{{ lastSyncTime }}</span>
          </div>
        </div>

        <!-- Right Controls -->
        <div class="d-flex align-items-center gap-2">
          
          <!-- Fullscreen Toggle Button -->
          <button 
            type="button" 
            class="btn btn-sm rounded-pill px-3 fw-bold d-flex align-items-center gap-1.5 shadow-sm transition-all"
            :class="isFullscreen || isExpandedView ? 'btn-warning text-dark' : 'btn-outline-info text-info border-info'"
            @click="handleFullscreenClick"
            :title="isFullscreen || isExpandedView ? 'Keluar Mode Layar Penuh' : 'Buka Mode Layar Penuh (Proyektor)'"
          >
            <i :class="isFullscreen || isExpandedView ? 'bi bi-fullscreen-exit' : 'bi bi-arrows-fullscreen'"></i>
            <span>{{ isFullscreen || isExpandedView ? 'Keluar Layar Penuh' : 'Layar Penuh' }}</span>
          </button>

          <!-- Refresh Data Button -->
          <button 
            type="button" 
            class="btn btn-outline-light btn-sm rounded-pill px-3 d-flex align-items-center gap-1.5 shadow-sm"
            :disabled="isRefreshing"
            @click="handleManualSync"
            title="Segarkan data terbaru"
          >
            <i class="bi bi-arrow-clockwise" :class="{ 'spin-anim': isRefreshing }"></i>
            <span class="d-none d-sm-inline">{{ isRefreshing ? 'Menyinkronkan...' : 'Segarkan' }}</span>
          </button>

          <!-- Back to Login Button -->
          <router-link to="/" class="btn btn-primary btn-sm rounded-pill px-3.5 fw-bold d-flex align-items-center gap-1.5 shadow-sm">
            <i class="bi bi-box-arrow-left"></i>
            <span>Kembali</span>
          </router-link>

        </div>

      </div>
    </header>

    <!-- Main Live Count Content -->
    <main class="container-fluid py-4 px-3 px-md-4 px-xl-5 flex-grow-1">
      
      <!-- Top Title Bar & Status Indicator -->
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <div class="d-flex align-items-center gap-2 mb-1.5">
            <span class="badge bg-danger text-white px-2.5 py-1 rounded-pill fw-bold text-uppercase tracking-wider small d-inline-flex align-items-center gap-1.5 shadow-xs">
              <i class="bi bi-broadcast"></i>
              <span>PAPAN PANTAU RESMI eOSIS</span>
            </span>
            <span 
              class="badge rounded-pill px-2.5 py-1 fw-bold small shadow-xs"
              :class="{
                'bg-success text-white': state.settings.voting_status === 'open',
                'bg-info text-dark': state.settings.voting_status === 'upcoming',
                'bg-warning text-dark': state.settings.voting_status === 'paused',
                'bg-secondary text-white': state.settings.voting_status === 'closed',
              }"
            >
              <i 
                :class="{
                  'bi bi-check-circle-fill me-1': state.settings.voting_status === 'open',
                  'bi bi-clock-history me-1': state.settings.voting_status === 'upcoming',
                  'bi bi-pause-circle-fill me-1': state.settings.voting_status === 'paused',
                  'bi bi-lock-fill me-1': state.settings.voting_status === 'closed',
                }"
              ></i>
              {{
                state.settings.voting_status === 'open' ? 'Bilik Suara Dibuka (Live)' :
                state.settings.voting_status === 'upcoming' ? 'Pemilihan Belum Dibuka' :
                state.settings.voting_status === 'paused' ? 'Pemilihan Dijeda Sementara' :
                'Pemilihan Ditutup Resmi'
              }}
            </span>
          </div>
          <h3 class="fw-bold text-white mb-0 d-flex align-items-center gap-2">
            <span>Rekapitulasi Cepat Perolehan Suara</span>
          </h3>
        </div>

        <!-- Live Status Subtext -->
        <div class="qc-card-stat p-2.5 px-3 rounded-3 d-flex align-items-center gap-2.5 text-white-50 small shadow-xs">
          <i class="bi bi-shield-check text-success fs-5 flex-shrink-0"></i>
          <div>
            <div class="text-white fw-semibold leading-tight">Data Real-Time Terenkripsi</div>
            <div style="font-size: 0.74rem;">Hasil suara sah terhitung otomatis langsung dari bilik suara digital.</div>
          </div>
        </div>
      </div>

      <!-- Overview 4 Metrics Row -->
      <div class="row g-3 mb-4">
        
        <!-- Total DPT (Siswa + Guru & Warga Sekolah) -->
        <div class="col-6 col-lg-3">
          <div class="qc-stat-card p-3 rounded-4 shadow-sm h-100 border-start border-4 border-primary">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="text-white-50 small fw-bold text-uppercase">Total DPT Pemilih</span>
              <div class="qc-icon-badge bg-primary text-white">
                <i class="bi bi-people-fill"></i>
              </div>
            </div>
            <div class="d-flex align-items-baseline gap-1.5 mt-1">
              <h2 class="fw-bold text-white mb-0 font-monospace">{{ stats.totalDPT }}</h2>
              <small class="text-white-50">Hak Suara</small>
            </div>
            <div class="d-flex flex-wrap gap-1 mt-2" style="font-size: 0.74rem;">
              <span class="badge bg-secondary bg-opacity-50 text-white">{{ stats.totalStudentsOnly }} Siswa</span>
              <span class="badge bg-primary bg-opacity-50 text-white">{{ stats.totalStaff }} Guru/Warga</span>
            </div>
          </div>
        </div>

        <!-- Suara Sah Masuk (Siswa + Guru & Warga Sekolah) -->
        <div class="col-6 col-lg-3">
          <div class="qc-stat-card p-3 rounded-4 shadow-sm h-100 border-start border-4 border-success">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="text-success small fw-bold text-uppercase">Suara Sah Masuk</span>
              <div class="qc-icon-badge bg-success text-white">
                <i class="bi bi-check2-circle"></i>
              </div>
            </div>
            <div class="d-flex align-items-baseline gap-1.5 mt-1">
              <h2 class="fw-bold text-success mb-0 font-monospace">{{ stats.totalVoted }}</h2>
              <small class="text-success fw-semibold">Suara</small>
            </div>
            <div class="d-flex flex-wrap gap-1 mt-2" style="font-size: 0.74rem;">
              <span class="badge bg-success text-white">{{ stats.totalVotedStudents }} Siswa</span>
              <span class="badge bg-success text-white">{{ stats.totalVotedStaff }} Guru/Warga</span>
            </div>
            <div class="text-success small mt-1.5 fw-bold" style="font-size: 0.74rem;">
              {{ stats.participationPercentage }}% Terhitung Sah
            </div>
          </div>
        </div>

        <!-- Belum Memilih (Siswa + Guru & Warga Sekolah) -->
        <div class="col-6 col-lg-3">
          <div class="qc-stat-card p-3 rounded-4 shadow-sm h-100 border-start border-4 border-warning">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="text-warning small fw-bold text-uppercase">Belum Memilih</span>
              <div class="qc-icon-badge bg-warning text-dark">
                <i class="bi bi-hourglass-split"></i>
              </div>
            </div>
            <div class="d-flex align-items-baseline gap-1.5 mt-1">
              <h2 class="fw-bold text-warning mb-0 font-monospace">{{ stats.totalNotVoted }}</h2>
              <small class="text-white-50">Pemilih</small>
            </div>
            <div class="d-flex flex-wrap gap-1 mt-2" style="font-size: 0.74rem;">
              <span class="badge bg-warning text-dark">{{ stats.totalNotVotedStudents }} Siswa</span>
              <span class="badge bg-warning text-dark">{{ stats.totalNotVotedStaff }} Guru/Warga</span>
            </div>
            <div class="text-white-50 small mt-1.5" style="font-size: 0.74rem;">
              {{ stats.notVotedPercentage }}% Belum Gunakan Hak
            </div>
          </div>
        </div>

        <!-- Tingkat Partisipasi -->
        <div class="col-6 col-lg-3">
          <div class="qc-stat-card p-3 rounded-4 shadow-sm h-100 border-start border-4 border-info">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="text-info small fw-bold text-uppercase">Partisipasi Suara</span>
              <div class="qc-icon-badge bg-info text-dark">
                <i class="bi bi-pie-chart-fill"></i>
              </div>
            </div>
            <div class="d-flex align-items-baseline gap-1.5 mt-1">
              <h2 class="fw-bold text-info mb-0 font-monospace">{{ stats.participationPercentage }}%</h2>
            </div>
            <div class="progress mt-2 bg-dark rounded-pill" style="height: 7px;">
              <div 
                class="progress-bar bg-info progress-bar-striped progress-bar-animated rounded-pill" 
                role="progressbar" 
                :style="{ width: `${stats.participationPercentage}%` }"
              ></div>
            </div>
            <div class="text-white-50 small mt-1.5" style="font-size: 0.74rem;">
              {{ stats.totalVoted }} dari {{ stats.totalDPT }} Total DPT
            </div>
          </div>
        </div>

      </div>

      <!-- Main Layout: Candidates Standings (Left) & Live Chart (Right) -->
      <div class="row g-4 mb-4">
        
        <!-- Left: Standings Cards -->
        <div class="col-12 col-xl-7">
          <div class="qc-card rounded-4 shadow-sm overflow-hidden h-100 d-flex flex-column">
            
            <div class="qc-card-header py-3 px-3 px-md-4 d-flex align-items-center justify-content-between">
              <h5 class="fw-bold text-white mb-0 d-flex align-items-center gap-2">
                <i class="bi bi-trophy-fill text-warning"></i>
                <span>Perolehan Suara Pasangan Calon</span>
              </h5>
              <span class="badge bg-primary text-white rounded-pill px-3 py-1">
                {{ state.candidates.length }} Paslon
              </span>
            </div>

            <div class="p-3 p-md-4 flex-grow-1">
              <div v-if="stats.candidateVotes.length === 0" class="text-center py-5 text-white-50">
                <i class="bi bi-people display-4 d-block mb-2 opacity-50"></i>
                <h6>Belum ada data calon kandidat terdaftar.</h6>
              </div>

              <div v-else class="d-flex flex-column gap-3">
                <div 
                  v-for="(item, idx) in sortedByVotes" 
                  :key="item.candidate.id"
                  class="qc-candidate-box p-3 p-md-3.5 rounded-4 transition-all position-relative overflow-hidden"
                  :class="{
                    'qc-leading-box': idx === 0 && item.votes > 0
                  }"
                >
                  <!-- Leading Ribbon -->
                  <div 
                    v-if="idx === 0 && item.votes > 0" 
                    class="position-absolute top-0 end-0 bg-success text-white px-3 py-1 rounded-bottom-start small fw-bold shadow-xs d-flex align-items-center gap-1.5"
                    style="font-size: 0.72rem; letter-spacing: 0.5px;"
                  >
                    <i class="bi bi-crown-fill text-warning"></i>
                    <span>UNGGUL SEMENTARA</span>
                  </div>

                  <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                    
                    <!-- Candidate Picture & Names -->
                    <div class="d-flex align-items-center gap-3">
                      <div class="position-relative flex-shrink-0">
                        <span 
                          class="badge rounded-circle p-2 px-2.5 fw-bold fs-6 position-absolute top-0 start-0 translate-middle shadow-sm z-2"
                          :class="idx === 0 && item.votes > 0 ? 'bg-success text-white' : 'bg-primary text-white'"
                        >
                          {{ item.candidate.candidate_number }}
                        </span>
                        <img 
                          :src="item.candidate.photo_url || 'https://iili.io/n54hcEx.png'" 
                          :alt="item.candidate.chairman_name" 
                          class="rounded-3 object-fit-cover border border-secondary shadow-sm"
                          style="width: 64px; height: 64px;"
                          @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
                        />
                      </div>

                      <div>
                        <h5 class="fw-bold text-white mb-0.5 leading-snug">
                          {{ item.candidate.chairman_name }}
                        </h5>
                        <div class="text-primary fw-semibold small">
                          &amp; {{ item.candidate.vice_chairman_name }}
                        </div>
                        <div v-if="item.candidate.slogan" class="text-white-50 small fst-italic mt-1 text-truncate" style="max-width: 320px; font-size: 0.78rem;">
                          "{{ item.candidate.slogan }}"
                        </div>
                      </div>
                    </div>

                    <!-- Votes and Percentage -->
                    <div class="text-md-end flex-shrink-0">
                      <div class="d-flex align-items-baseline justify-content-md-end gap-1.5">
                        <span class="fs-2 fw-bold text-white font-monospace">{{ item.votes }}</span>
                        <span class="text-white-50 small">Suara</span>
                        <span 
                          class="badge rounded-pill px-3 py-1.5 fw-bold fs-6 ms-2 shadow-xs"
                          :class="idx === 0 && item.votes > 0 ? 'bg-success text-white' : 'bg-primary text-white'"
                        >
                          {{ item.percentage }}%
                        </span>
                      </div>
                    </div>

                  </div>

                  <!-- Animated Progress Bar -->
                  <div class="mt-3">
                    <div class="progress rounded-pill bg-dark overflow-hidden" style="height: 10px;">
                      <div 
                        class="progress-bar rounded-pill transition-all"
                        :class="idx === 0 && item.votes > 0 ? 'bg-success progress-bar-striped progress-bar-animated' : 'bg-primary'"
                        role="progressbar" 
                        :style="{ width: `${item.percentage}%` }"
                      ></div>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            <div class="qc-card-footer py-2.5 px-3 px-md-4 text-white-50 small d-flex flex-wrap align-items-center justify-content-between gap-2">
              <span>
                <i class="bi bi-shield-lock-fill text-success me-1"></i>
                Prinsip LUBER JURDIL: Suara bersifat anonim &amp; rahasia.
              </span>
              <span class="text-white fw-bold">
                Total Suara Paslon: {{ stats.totalCandidateVotes }} &bull; Pemilih: {{ stats.totalVoted }} / {{ stats.totalDPT }}
              </span>
            </div>

          </div>
        </div>

        <!-- Right: Real-time Visual Chart -->
        <div class="col-12 col-xl-5">
          <div class="qc-card rounded-4 shadow-sm overflow-hidden h-100 d-flex flex-column">
            
            <div class="qc-card-header py-3 px-3 px-md-4 d-flex align-items-center justify-content-between">
              <h5 class="fw-bold text-white mb-0 d-flex align-items-center gap-2">
                <i class="bi bi-bar-chart-line-fill text-primary"></i>
                <span>Grafik Perolehan Suara</span>
              </h5>

              <div class="btn-group btn-group-sm" role="group">
                <button 
                  type="button" 
                  class="btn" 
                  :class="chartType === 'doughnut' ? 'btn-primary text-white fw-bold' : 'btn-outline-secondary text-white-50'"
                  @click="chartType = 'doughnut'"
                >
                  <i class="bi bi-pie-chart"></i> Donat
                </button>
                <button 
                  type="button" 
                  class="btn" 
                  :class="chartType === 'bar' ? 'btn-primary text-white fw-bold' : 'btn-outline-secondary text-white-50'"
                  @click="chartType = 'bar'"
                >
                  <i class="bi bi-bar-chart"></i> Batang
                </button>
              </div>
            </div>

            <div class="p-3 p-md-4 d-flex flex-column align-items-center justify-content-center flex-grow-1" style="min-height: 320px;">
              <div v-if="stats.totalCandidateVotes === 0" class="text-center py-5 text-white-50">
                <i class="bi bi-inbox display-4 d-block mb-2 opacity-50"></i>
                <h5 class="fw-bold text-white">Belum Ada Suara Masuk</h5>
                <small>Grafik akan terisi secara dinamis saat suara pertama telah dicatat.</small>
              </div>

              <div v-else class="w-100 position-relative" style="height: 290px;">
                <canvas ref="canvasRef"></canvas>
              </div>
            </div>

            <div class="qc-card-footer py-3 px-3 px-md-4">
              <div class="d-flex align-items-center justify-content-between text-white-50 small mb-1.5">
                <span>Progres Partisipasi Total DPT:</span>
                <strong class="text-white font-monospace">{{ stats.participationPercentage }}% ({{ stats.totalVoted }} / {{ stats.totalDPT }})</strong>
              </div>
              <div class="d-flex align-items-center justify-content-between text-white-50 mb-2" style="font-size: 0.72rem;">
                <span>Siswa: <strong class="text-white">{{ stats.totalVotedStudents }}/{{ stats.totalStudentsOnly }}</strong></span>
                <span>Guru &amp; Warga: <strong class="text-white">{{ stats.totalVotedStaff }}/{{ stats.totalStaff }}</strong></span>
              </div>
              <div class="progress bg-dark rounded-pill" style="height: 8px;">
                <div 
                  class="progress-bar bg-success rounded-pill" 
                  role="progressbar" 
                  :style="{ width: `${stats.participationPercentage}%` }"
                ></div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </main>

    <!-- Bottom Footer Bar -->
    <footer class="qc-footer py-3 px-3 px-md-4 text-white-50 small border-top">
      <div class="container-fluid d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2">
        <div>
          &copy; {{ new Date().getFullYear() }} {{ state.settings.school_name }} &bull; eOSIS Live Quick Count System
        </div>
        <div class="d-flex align-items-center gap-3">
          <router-link to="/" class="text-white-50 text-decoration-none hover-white">
            <i class="bi bi-house-door me-1"></i> Beranda Login
          </router-link>
          <router-link to="/admin/login" class="text-white-50 text-decoration-none hover-white">
            <i class="bi bi-shield-lock me-1"></i> Panel Admin
          </router-link>
        </div>
      </div>
    </footer>

    <!-- Floating Fullscreen Shortcut Button -->
    <button 
      type="button" 
      class="btn position-fixed bottom-0 end-0 m-3 m-md-4 rounded-circle shadow-lg d-flex align-items-center justify-content-center z-3 btn-bounce"
      :class="isFullscreen || isExpandedView ? 'btn-warning text-dark' : 'btn-primary text-white'"
      style="width: 52px; height: 52px; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.6);"
      :title="isFullscreen || isExpandedView ? 'Keluar Mode Layar Penuh' : 'Tampilkan Layar Penuh'"
      @click="handleFullscreenClick"
    >
      <i :class="isFullscreen || isExpandedView ? 'bi bi-fullscreen-exit fs-5' : 'bi bi-arrows-fullscreen fs-5'"></i>
    </button>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { state, electionStats, refreshFirestoreState } from '../services/store';
import {
  Chart,
  BarController,
  DoughnutController,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';

Chart.register(
  BarController,
  DoughnutController,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Title
);

const stats = computed(() => electionStats.value);
const isRefreshing = ref(false);
const isFullscreen = ref(false);
const isExpandedView = ref(false);
const lastSyncTime = ref(new Date().toLocaleTimeString('id-ID'));
const currentTimeStr = ref(new Date().toLocaleTimeString('id-ID'));
const chartType = ref<'doughnut' | 'bar'>('doughnut');
const canvasRef = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart | null = null;
let pollTimer: any = null;
let clockTimer: any = null;

function checkFullscreenState() {
  isFullscreen.value = !!(
    document.fullscreenElement ||
    (document as any).webkitFullscreenElement ||
    (document as any).mozFullScreenElement ||
    (document as any).msFullscreenElement
  );
}

function handleFullscreenClick() {
  // If native fullscreen is supported and allowed, trigger it
  const isCurrentlyNative = !!(
    document.fullscreenElement ||
    (document as any).webkitFullscreenElement ||
    (document as any).mozFullScreenElement ||
    (document as any).msFullscreenElement
  );

  if (isCurrentlyNative || isExpandedView.value) {
    // Exit fullscreen / expanded
    isExpandedView.value = false;
    try {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }
    } catch {
      // ignore
    }
  } else {
    // Try native fullscreen first
    let requested = false;
    try {
      const el = document.documentElement as any;
      if (el.requestFullscreen) {
        el.requestFullscreen().then(() => {
          requested = true;
          nextTick(renderChart);
        }).catch(() => {
          // If browser restricts native fullscreen in iframe, fallback smoothly to CSS expanded mode
          isExpandedView.value = true;
          nextTick(renderChart);
        });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
        requested = true;
      }
    } catch {
      // Fallback
    }

    if (!requested) {
      isExpandedView.value = true;
      nextTick(renderChart);
    }
  }
}

const COLORS = [
  { bg: 'rgba(37, 99, 235, 0.9)', border: '#3b82f6' },
  { bg: 'rgba(16, 185, 129, 0.9)', border: '#10b981' },
  { bg: 'rgba(245, 158, 11, 0.9)', border: '#f59e0b' },
  { bg: 'rgba(14, 165, 233, 0.9)', border: '#0ea5e9' },
  { bg: 'rgba(139, 92, 246, 0.9)', border: '#8b5cf6' },
  { bg: 'rgba(236, 72, 153, 0.9)', border: '#ec4899' },
];

const sortedByVotes = computed(() => {
  return [...stats.value.candidateVotes].sort((a, b) => b.votes - a.votes);
});

async function handleManualSync() {
  isRefreshing.value = true;
  await refreshFirestoreState().catch(() => {});
  lastSyncTime.value = new Date().toLocaleTimeString('id-ID');
  setTimeout(() => {
    isRefreshing.value = false;
    renderChart();
  }, 350);
}

function renderChart() {
  if (!canvasRef.value) return;

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const items = stats.value.candidateVotes;
  if (!items.length || stats.value.totalCandidateVotes === 0) return;

  const labels = items.map(
    item => `No. ${item.candidate.candidate_number}: ${item.candidate.chairman_name}`
  );
  const data = items.map(item => item.votes);
  const backgroundColors = items.map((_, i) => COLORS[i % COLORS.length].bg);
  const borderColors = items.map((_, i) => COLORS[i % COLORS.length].border);

  const isDoughnut = chartType.value === 'doughnut';

  chartInstance = new Chart(canvasRef.value, {
    type: chartType.value,
    data: {
      labels,
      datasets: [
        {
          label: 'Jumlah Suara',
          data,
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 2,
          borderRadius: isDoughnut ? 0 : 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 350,
      },
      plugins: {
        legend: {
          display: isDoughnut,
          position: 'bottom',
          labels: {
            color: '#e2e8f0',
            font: { family: 'Plus Jakarta Sans', size: 12 },
            padding: 14,
            boxWidth: 14,
          },
        },
        tooltip: {
          padding: 10,
          cornerRadius: 8,
          backgroundColor: '#0f172a',
          titleColor: '#ffffff',
          bodyColor: '#e2e8f0',
          borderColor: 'rgba(255, 255, 255, 0.15)',
          borderWidth: 1,
          callbacks: {
            label(ctx) {
              const entry = items[ctx.dataIndex];
              const val = entry ? entry.votes : (ctx.parsed.y !== undefined ? ctx.parsed.y : (ctx.parsed as number));
              const pct = entry ? entry.percentage : 0;
              return ` ${val} Suara (${pct}%)`;
            },
          },
        },
      },
      scales: isDoughnut
        ? {}
        : {
            y: {
              beginAtZero: true,
              ticks: { stepSize: 1, precision: 0, color: '#94a3b8' },
              grid: { color: 'rgba(255, 255, 255, 0.08)' },
            },
            x: {
              ticks: { color: '#94a3b8' },
              grid: { display: false },
            },
          },
    },
  });
}

watch(
  () => [chartType.value, stats.value, isFullscreen.value, isExpandedView.value],
  () => {
    nextTick(() => {
      setTimeout(renderChart, 50);
    });
  },
  { deep: true }
);

watch(
  () => stats.value.totalVoted,
  () => {
    lastSyncTime.value = new Date().toLocaleTimeString('id-ID');
  }
);

onMounted(() => {
  refreshFirestoreState().catch(() => {});
  checkFullscreenState();
  nextTick(() => {
    renderChart();
  });

  document.addEventListener('fullscreenchange', checkFullscreenState);
  document.addEventListener('webkitfullscreenchange', checkFullscreenState);
  document.addEventListener('mozfullscreenchange', checkFullscreenState);
  document.addEventListener('MSFullscreenChange', checkFullscreenState);

  // Clock timer
  clockTimer = setInterval(() => {
    currentTimeStr.value = new Date().toLocaleTimeString('id-ID');
  }, 1000);
});

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
  if (clockTimer) clearInterval(clockTimer);
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
  document.removeEventListener('fullscreenchange', checkFullscreenState);
  document.removeEventListener('webkitfullscreenchange', checkFullscreenState);
  document.removeEventListener('mozfullscreenchange', checkFullscreenState);
  document.removeEventListener('MSFullscreenChange', checkFullscreenState);
});
</script>

<style scoped>
/* Page Root & Dark Background */
.qc-root {
  background: radial-gradient(circle at top, #0f172a 0%, #090d16 100%);
  color: #ffffff;
  min-height: 100vh;
}

.qc-fullscreen-active {
  background: #090d16 !important;
}

/* Header & Footer */
.qc-header {
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(10px);
  border-color: rgba(255, 255, 255, 0.1) !important;
}

.qc-footer {
  background: #070a10;
  border-color: rgba(255, 255, 255, 0.08) !important;
}

/* Cards & Widgets */
.qc-card {
  background: rgba(26, 36, 56, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
}

.qc-card-header {
  background: rgba(15, 23, 42, 0.75);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.qc-card-footer {
  background: rgba(15, 23, 42, 0.75);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.qc-stat-card {
  background: rgba(26, 36, 56, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.qc-stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
}

.qc-card-stat {
  background: rgba(26, 36, 56, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.qc-icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
}

/* Candidate Item Box */
.qc-candidate-box {
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.qc-leading-box {
  border-color: #10b981 !important;
  background: rgba(16, 185, 129, 0.12) !important;
  box-shadow: 0 4px 20px rgba(16, 185, 129, 0.15);
}

/* Pulse Dots */
.qc-pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #ffffff;
  display: inline-block;
  animation: pulseGlowWhite 1.2s infinite;
}

.qc-dot-green {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
  display: inline-block;
  animation: pulseGlowGreen 1.4s infinite;
}

@keyframes pulseGlowWhite {
  0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7); }
  70% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 5px rgba(255, 255, 255, 0); }
  100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
}

@keyframes pulseGlowGreen {
  0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
  70% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
  100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
}

.spin-anim {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.hover-white:hover {
  color: #ffffff !important;
}
</style>
