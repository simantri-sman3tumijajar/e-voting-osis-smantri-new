<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div 
        class="modal-dialog-custom transition-all" 
        :class="isMaximized ? 'modal-fullscreen' : 'modal-xl'" 
        :style="isMaximized ? { maxWidth: '98vw', width: '98vw', height: '96vh', margin: '2vh auto' } : { maxWidth: '1080px' }"
      >
        <div class="modal-card-custom overflow-hidden shadow-2xl border-0 h-100" :style="isMaximized ? { height: '96vh', maxHeight: '96vh' } : {}">
          
          <!-- Header with High-Tech Live Broadcast Styling -->
          <div class="modal-header-custom text-white d-flex align-items-center justify-content-between p-3.5" style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); border-bottom: 2px solid rgba(239, 68, 68, 0.4);">
            <div class="d-flex align-items-center gap-3">
              <div class="d-flex align-items-center justify-content-center bg-danger rounded-3 px-2.5 py-1.5 shadow-sm">
                <span class="live-pulse-dot me-2 bg-white"></span>
                <span class="fw-black text-white text-uppercase tracking-wider small" style="font-size: 0.72rem; letter-spacing: 1px;">
                  LIVE REAL-TIME
                </span>
              </div>

              <div>
                <h5 class="modal-title fw-bold mb-0 text-white d-flex align-items-center gap-2">
                  <span>Quick Count Perolehan Suara OSIS</span>
                </h5>
                <small class="text-white-50" style="font-size: 0.75rem;">
                  {{ state.settings.school_name }} &bull; Periode {{ state.settings.election_period }}
                </small>
              </div>
            </div>

            <div class="d-flex align-items-center gap-2">
              <button 
                type="button" 
                class="btn btn-sm btn-outline-light d-flex align-items-center gap-1.5 rounded-pill px-3 py-1 shadow-xs"
                :disabled="isRefreshing"
                @click="triggerManualRefresh"
                title="Segarkan data sekarang"
              >
                <i class="bi bi-arrow-clockwise" :class="{ 'spin-anim': isRefreshing }"></i>
                <span class="d-none d-sm-inline">{{ isRefreshing ? 'Menyinkronkan...' : 'Segarkan' }}</span>
              </button>

              <button 
                type="button" 
                class="btn btn-sm rounded-circle d-flex align-items-center justify-content-center p-1.5 shadow-xs transition-all"
                :class="isMaximized ? 'btn-warning text-dark' : 'btn-outline-light'"
                style="width: 32px; height: 32px;"
                :title="isMaximized ? 'Kecilkan Modal' : 'Maksimalkan Layar Modal'"
                @click="toggleMaximize"
              >
                <i :class="isMaximized ? 'bi bi-arrows-angle-contract' : 'bi bi-arrows-angle-expand'" style="font-size: 0.85rem;"></i>
              </button>

              <button 
                type="button" 
                class="btn-close btn-close-white" 
                @click="closeModal"
                aria-label="Tutup"
              ></button>
            </div>
          </div>

          <!-- Modal Body -->
          <div 
            class="modal-body-custom p-3 p-md-4 bg-light flex-grow-1" 
            :style="isMaximized ? { maxHeight: 'calc(96vh - 130px)', overflowY: 'auto' } : { maxHeight: '80vh', overflowY: 'auto' }"
          >
            
            <!-- Real-time Status Alert Banner -->
            <div class="card border-0 shadow-sm rounded-3 mb-4 overflow-hidden bg-white">
              <div class="card-body p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div class="d-flex align-items-center gap-3">
                  <div 
                    class="rounded-circle d-flex align-items-center justify-content-center shadow-xs flex-shrink-0"
                    :style="{
                      width: '40px',
                      height: '40px',
                      backgroundColor: state.settings.voting_status === 'open' 
                        ? '#dcfce7' 
                        : state.settings.voting_status === 'upcoming' 
                          ? '#e0f2fe' 
                          : state.settings.voting_status === 'paused' 
                            ? '#fef3c7' 
                            : '#f1f5f9',
                      color: state.settings.voting_status === 'open' 
                        ? '#16a34a' 
                        : state.settings.voting_status === 'upcoming' 
                          ? '#0284c7' 
                          : state.settings.voting_status === 'paused' 
                            ? '#d97706' 
                            : '#475569',
                    }"
                  >
                    <i 
                      :class="{
                        'bi bi-broadcast fs-5': state.settings.voting_status === 'open',
                        'bi bi-clock-history fs-5': state.settings.voting_status === 'upcoming',
                        'bi bi-pause-circle fs-5': state.settings.voting_status === 'paused',
                        'bi bi-lock fs-5': state.settings.voting_status === 'closed',
                      }"
                    ></i>
                  </div>
                  <div>
                    <div class="d-flex align-items-center gap-2">
                      <strong class="text-dark">Status Pemilihan:</strong>
                      <span 
                        class="badge rounded-pill px-2.5 py-1 fw-bold small"
                        :class="{
                          'bg-success text-white': state.settings.voting_status === 'open',
                          'bg-info text-dark': state.settings.voting_status === 'upcoming',
                          'bg-warning text-dark': state.settings.voting_status === 'paused',
                          'bg-secondary text-white': state.settings.voting_status === 'closed',
                        }"
                      >
                        {{
                          state.settings.voting_status === 'open' ? 'SEDANG BERLANGSUNG (LIVE)' :
                          state.settings.voting_status === 'upcoming' ? 'BELUM DIBUKA' :
                          state.settings.voting_status === 'paused' ? 'DIJEDA SEMENTARA' :
                          'PEMILIHAN DITUTUP RESMI'
                        }}
                      </span>
                    </div>
                    <small class="text-muted d-block mt-0.5">
                      Data suara masuk terhitung secara otomatis dari bilik suara digital secara real-time.
                    </small>
                  </div>
                </div>

                <!-- Last updated badge & Sync indicator -->
                <div class="d-flex align-items-center gap-2 text-muted small bg-light p-2 rounded-2 border">
                  <span class="pulse-dot-green"></span>
                  <span>Sinkronisasi Otomatis: <strong>Aktif</strong></span>
                  <span class="text-secondary opacity-50">&bull;</span>
                  <span class="font-monospace">{{ lastSyncTime }}</span>
                </div>
              </div>
            </div>

            <!-- Key Summary Metric Cards -->
            <div class="row g-3 mb-4">
              <!-- 1. Total DPT (Siswa + Guru & Warga Sekolah) -->
              <div class="col-6 col-lg-3">
                <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-4 border-primary">
                  <span class="text-muted small fw-bold text-uppercase d-block mb-1">Total DPT Pemilih</span>
                  <div class="d-flex align-items-baseline gap-1">
                    <h3 class="fw-bold text-dark mb-0">{{ stats.totalDPT }}</h3>
                    <small class="text-muted">Hak Suara</small>
                  </div>
                  <div class="d-flex flex-wrap gap-1 mt-2">
                    <span class="badge bg-light text-dark border">{{ stats.totalStudentsOnly }} Siswa</span>
                    <span class="badge bg-light text-primary border">{{ stats.totalStaff }} Guru/Staf</span>
                  </div>
                </div>
              </div>

              <!-- 2. Suara Sah Masuk (Siswa + Guru & Warga Sekolah) -->
              <div class="col-6 col-lg-3">
                <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-4 border-success">
                  <span class="text-success small fw-bold text-uppercase d-block mb-1">Suara Sah Masuk</span>
                  <div class="d-flex align-items-baseline gap-1">
                    <h3 class="fw-bold text-success mb-0">{{ stats.totalVoted }}</h3>
                    <small class="text-success fw-semibold">Suara</small>
                  </div>
                  <div class="d-flex flex-wrap gap-1 mt-2">
                    <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">{{ stats.totalVotedStudents }} Siswa</span>
                    <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">{{ stats.totalVotedStaff }} Guru/Staf</span>
                  </div>
                  <div class="text-success small mt-1.5 fw-bold" style="font-size: 0.72rem;">
                    {{ stats.participationPercentage }}% Terhitung Sah
                  </div>
                </div>
              </div>

              <!-- 3. Belum Memilih (Siswa + Guru & Warga Sekolah) -->
              <div class="col-6 col-lg-3">
                <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-4 border-warning">
                  <span class="text-warning small fw-bold text-uppercase d-block mb-1">Belum Memilih</span>
                  <div class="d-flex align-items-baseline gap-1">
                    <h3 class="fw-bold text-dark mb-0">{{ stats.totalNotVoted }}</h3>
                    <small class="text-muted">Pemilih</small>
                  </div>
                  <div class="d-flex flex-wrap gap-1 mt-2">
                    <span class="badge bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25">{{ stats.totalNotVotedStudents }} Siswa</span>
                    <span class="badge bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25">{{ stats.totalNotVotedStaff }} Guru/Staf</span>
                  </div>
                  <div class="text-muted small mt-1.5" style="font-size: 0.72rem;">
                    {{ stats.notVotedPercentage }}% Belum Digunakan
                  </div>
                </div>
              </div>

              <!-- 4. Tingkat Partisipasi Total -->
              <div class="col-6 col-lg-3">
                <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100 border-start border-4 border-info">
                  <span class="text-info small fw-bold text-uppercase d-block mb-1">Tingkat Partisipasi</span>
                  <div class="d-flex align-items-baseline gap-1">
                    <h3 class="fw-bold text-primary mb-0">{{ stats.participationPercentage }}%</h3>
                  </div>
                  <div class="progress mt-1.5" style="height: 6px;">
                    <div 
                      class="progress-bar bg-primary progress-bar-striped progress-bar-animated" 
                      role="progressbar" 
                      :style="{ width: `${stats.participationPercentage}%` }"
                    ></div>
                  </div>
                  <div class="text-muted small mt-1.5" style="font-size: 0.72rem;">
                    {{ stats.totalVoted }} dari {{ stats.totalDPT }} Total DPT
                  </div>
                </div>
              </div>
            </div>

            <!-- Candidates Standings & Chart Grid -->
            <div class="row g-4">
              
              <!-- Standings List (Left Column) -->
              <div class="col-12 col-lg-7">
                <div class="card border-0 shadow-sm rounded-4 bg-white overflow-hidden h-100">
                  <div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
                    <h6 class="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                      <i class="bi bi-trophy-fill text-warning"></i>
                      <span>Peringkat &amp; Rekapitulasi Suara Paslon</span>
                    </h6>
                    <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2.5 py-1 small">
                      {{ state.candidates.length }} Pasangan Calon
                    </span>
                  </div>

                  <div class="card-body p-3 p-md-4">
                    <div v-if="stats.candidateVotes.length === 0" class="text-center py-5 text-muted">
                      <i class="bi bi-people display-4 text-secondary opacity-50 d-block mb-2"></i>
                      <h6>Belum ada data calon kandidat yang didaftarkan.</h6>
                    </div>

                    <div v-else class="d-flex flex-column gap-3">
                      <div 
                        v-for="(item, idx) in sortedByVotes" 
                        :key="item.candidate.id"
                        class="p-3 rounded-3 border transition-all position-relative overflow-hidden"
                        :class="{
                          'border-success bg-success bg-opacity-10 shadow-xs': idx === 0 && item.votes > 0,
                          'bg-light': idx !== 0 || item.votes === 0
                        }"
                      >
                        <!-- Top Ribbon for Leading Candidate -->
                        <div 
                          v-if="idx === 0 && item.votes > 0" 
                          class="position-absolute top-0 end-0 bg-success text-white px-3 py-0.5 rounded-bottom-start small fw-bold shadow-xs d-flex align-items-center gap-1"
                          style="font-size: 0.72rem;"
                        >
                          <i class="bi bi-crown-fill text-warning"></i>
                          <span>UNGGUL SEMENTARA</span>
                        </div>

                        <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                          
                          <!-- Candidate Info -->
                          <div class="d-flex align-items-center gap-3">
                            <div class="position-relative">
                              <span 
                                class="badge rounded-circle p-2 px-2.5 fw-bold fs-6 position-absolute top-0 start-0 translate-middle shadow-sm z-2"
                                :class="idx === 0 && item.votes > 0 ? 'bg-success text-white' : 'bg-primary text-white'"
                              >
                                {{ item.candidate.candidate_number }}
                              </span>
                              <img 
                                :src="item.candidate.photo_url || 'https://iili.io/n54hcEx.png'" 
                                :alt="item.candidate.chairman_name" 
                                class="rounded-3 object-fit-cover border shadow-xs"
                                style="width: 58px; height: 58px;"
                                @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
                              />
                            </div>

                            <div>
                              <div class="fw-bold text-dark fs-6">
                                {{ item.candidate.chairman_name }}
                              </div>
                              <div class="text-primary small fw-semibold">
                                &amp; {{ item.candidate.vice_chairman_name }}
                              </div>
                              <div v-if="item.candidate.slogan" class="text-muted small fst-italic text-truncate mt-0.5" style="max-width: 280px; font-size: 0.75rem;">
                                "{{ item.candidate.slogan }}"
                              </div>
                            </div>
                          </div>

                          <!-- Votes Count & Percentage -->
                          <div class="text-sm-end flex-shrink-0">
                            <div class="d-flex align-items-baseline justify-content-sm-end gap-1.5">
                              <span class="fs-4 fw-black text-dark">{{ item.votes }}</span>
                              <span class="text-muted small">Suara</span>
                              <span 
                                class="badge rounded-pill px-2.5 py-1 fw-bold ms-1"
                                :class="idx === 0 && item.votes > 0 ? 'bg-success text-white' : 'bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25'"
                              >
                                {{ item.percentage }}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <!-- Animated Progress Bar -->
                        <div class="mt-3">
                          <div class="progress rounded-pill overflow-hidden" style="height: 9px;">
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

                  <div class="card-footer bg-light p-3 border-top text-muted small d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <span>
                      <i class="bi bi-shield-check text-success me-1"></i>
                      Hasil terenkripsi &amp; diverifikasi sistem.
                    </span>
                    <span class="fw-semibold text-dark">
                      Total Suara Paslon: {{ stats.totalCandidateVotes }}
                      <span v-if="stats.voteDiscrepancy !== 0" class="badge bg-warning text-dark ms-1">
                        Selisih {{ Math.abs(stats.voteDiscrepancy) }} vs {{ stats.totalVoted }} Pemilih
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <!-- Visual Chart (Right Column) -->
              <div class="col-12 col-lg-5">
                <div class="card border-0 shadow-sm rounded-4 bg-white overflow-hidden h-100 d-flex flex-column">
                  <div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
                    <h6 class="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                      <i class="bi bi-pie-chart-fill text-primary"></i>
                      <span>Grafik Visual Suara</span>
                    </h6>
                    <div class="btn-group btn-group-sm" role="group">
                      <button 
                        type="button" 
                        class="btn" 
                        :class="chartType === 'doughnut' ? 'btn-primary' : 'btn-outline-secondary'"
                        @click="chartType = 'doughnut'"
                      >
                        Donat
                      </button>
                      <button 
                        type="button" 
                        class="btn" 
                        :class="chartType === 'bar' ? 'btn-primary' : 'btn-outline-secondary'"
                        @click="chartType = 'bar'"
                      >
                        Batang
                      </button>
                    </div>
                  </div>

                  <div class="card-body p-3 d-flex flex-column align-items-center justify-content-center flex-grow-1" style="min-height: 280px;">
                    <div v-if="stats.totalCandidateVotes === 0" class="text-center py-4 text-muted">
                      <i class="bi bi-inbox display-4 d-block mb-2 text-secondary opacity-50"></i>
                      <h6 class="fw-semibold text-dark">Belum Ada Suara Masuk</h6>
                      <small>Grafik akan terisi secara dinamis saat pemilih selesai memberikan suara.</small>
                    </div>

                    <div v-else class="w-100 position-relative" style="height: 260px;">
                      <canvas ref="chartCanvasRef"></canvas>
                    </div>
                  </div>

                  <!-- Quick Participation Bar in Chart Card -->
                  <div class="card-footer bg-light p-3 border-top">
                    <div class="d-flex align-items-center justify-content-between small text-muted mb-1">
                      <span>Progres Partisipasi Keseluruhan:</span>
                      <strong class="text-primary">{{ stats.participationPercentage }}% ({{ stats.totalVoted }}/{{ stats.totalDPT }})</strong>
                    </div>
                    <div class="progress" style="height: 6px;">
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

          </div>

          <!-- Footer -->
          <div class="modal-footer-custom bg-white border-top p-3 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2 text-muted small">
              <i class="bi bi-info-circle text-primary"></i>
              <span>Halaman ini otomatis memperbarui data tanpa perlu refresh manual.</span>
            </div>

            <div class="d-flex align-items-center gap-2">
              <button 
                type="button"
                class="btn btn-primary btn-sm rounded-pill px-3.5 fw-bold d-flex align-items-center gap-1.5 shadow-sm btn-bounce"
                @click="goToFullscreen"
              >
                <i class="bi bi-arrows-fullscreen"></i>
                <span>Tampilan Layar Penuh</span>
              </button>

              <button 
                type="button" 
                class="btn btn-secondary btn-sm px-4 fw-bold rounded-pill" 
                @click="closeModal"
              >
                Tutup
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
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

const router = useRouter();

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits(['close']);

const isMaximized = ref(false);
const stats = computed(() => electionStats.value);
const isRefreshing = ref(false);
const lastSyncTime = ref(new Date().toLocaleTimeString('id-ID'));
const chartType = ref<'doughnut' | 'bar'>('doughnut');
const chartCanvasRef = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart | null = null;
let pollTimer: any = null;

function toggleMaximize() {
  isMaximized.value = !isMaximized.value;
  nextTick(() => {
    setTimeout(renderChart, 80);
  });
}

function goToFullscreen() {
  closeModal();
  router.push('/live-quick-count');
}

const COLORS = [
  { bg: 'rgba(37, 99, 235, 0.85)', border: '#2563eb' },
  { bg: 'rgba(16, 185, 129, 0.85)', border: '#10b981' },
  { bg: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b' },
  { bg: 'rgba(14, 165, 233, 0.85)', border: '#0ea5e9' },
  { bg: 'rgba(139, 92, 246, 0.85)', border: '#8b5cf6' },
  { bg: 'rgba(236, 72, 153, 0.85)', border: '#ec4899' },
];

const sortedByVotes = computed(() => {
  return [...stats.value.candidateVotes].sort((a, b) => b.votes - a.votes);
});

function closeModal() {
  emit('close');
}

async function triggerManualRefresh() {
  isRefreshing.value = true;
  await refreshFirestoreState().catch(() => {});
  lastSyncTime.value = new Date().toLocaleTimeString('id-ID');
  setTimeout(() => {
    isRefreshing.value = false;
    renderChart();
  }, 400);
}

function handleResize() {
  if (chartInstance) {
    chartInstance.resize();
  }
}

function renderChart() {
  if (!chartCanvasRef.value) return;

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

  chartInstance = new Chart(chartCanvasRef.value, {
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
            font: { family: 'Plus Jakarta Sans', size: 11 },
            padding: 12,
            boxWidth: 12,
          },
        },
        tooltip: {
          padding: 10,
          cornerRadius: 8,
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
              ticks: { stepSize: 1, precision: 0 },
              grid: { color: 'rgba(0, 0, 0, 0.05)' },
            },
            x: {
              grid: { display: false },
            },
          },
    },
  });
}

watch(
  () => [props.show, chartType.value, stats.value, isMaximized.value],
  () => {
    if (props.show) {
      nextTick(() => {
        setTimeout(renderChart, 60);
      });
    }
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
  window.addEventListener('resize', handleResize);
  if (props.show) {
    nextTick(() => {
      renderChart();
    });
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (pollTimer) clearInterval(pollTimer);
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>

<style scoped>
.live-pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  animation: livePulseGlow 1.2s infinite ease-in-out;
}

.pulse-dot-green {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
  display: inline-block;
  animation: greenPulse 1.4s infinite;
}

@keyframes livePulseGlow {
  0% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7); }
  70% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 6px rgba(255, 255, 255, 0); }
  100% { transform: scale(0.9); opacity: 0.8; box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
}

@keyframes greenPulse {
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
</style>
