<template>
  <div class="card shadow-sm border-0 h-100">
    <div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
      <div class="d-flex align-items-center gap-2">
        <div class="rounded-3 bg-primary bg-opacity-10 text-primary p-2">
          <i class="bi bi-pie-chart-fill fs-5"></i>
        </div>
        <div>
          <h6 class="fw-bold mb-0 text-dark">Grafik Perolehan Suara</h6>
          <small class="text-muted">Perbandingan suara real-time antar pasangan calon</small>
        </div>
      </div>
      <div class="btn-group btn-group-sm" role="group">
        <button 
          type="button" 
          class="btn" 
          :class="chartType === 'bar' ? 'btn-primary' : 'btn-outline-secondary'"
          @click="chartType = 'bar'"
        >
          <i class="bi bi-bar-chart"></i> Batang
        </button>
        <button 
          type="button" 
          class="btn" 
          :class="chartType === 'doughnut' ? 'btn-primary' : 'btn-outline-secondary'"
          @click="chartType = 'doughnut'"
        >
          <i class="bi bi-pie-chart"></i> Donat
        </button>
      </div>
    </div>

    <div class="card-body p-4 d-flex flex-column align-items-center justify-content-center" style="min-height: 320px;">
      <div v-if="electionStats.totalCandidateVotes === 0" class="text-center py-5 text-muted">
        <i class="bi bi-inbox display-4 d-block mb-2 text-secondary"></i>
        <h6 class="fw-semibold">Belum Ada Suara Masuk</h6>
        <small>Grafik akan terisi secara otomatis setelah pemilih memberikan suara.</small>
      </div>
      
      <div v-else class="w-100 position-relative" style="height: 300px;">
        <canvas ref="canvasRef"></canvas>
      </div>
    </div>

    <!-- Chart Summary Footer with DPT Breakdown -->
    <div class="card-footer bg-light py-2.5 px-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 text-muted small">
      <div>
        <span class="text-secondary fw-semibold">Total DPT:</span> 
        <strong class="text-dark">{{ electionStats.totalDPT }}</strong> 
        <span class="text-muted">({{ electionStats.totalStudentsOnly }} Siswa + {{ electionStats.totalStaff }} Guru/Warga)</span>
      </div>
      <div>
        <span class="text-secondary fw-semibold">Suara Paslon:</span> 
        <strong class="text-success">{{ electionStats.totalCandidateVotes }}</strong> 
        <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 ms-1">{{ electionStats.participationPercentage }}% Partisipasi</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import { electionStats } from '../services/store';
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

const canvasRef = ref<HTMLCanvasElement | null>(null);
const chartType = ref<'bar' | 'doughnut'>('bar');
let chartInstance: Chart | null = null;

const COLORS = [
  { bg: 'rgba(37, 99, 235, 0.85)', border: '#2563eb' },
  { bg: 'rgba(16, 185, 129, 0.85)', border: '#10b981' },
  { bg: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b' },
  { bg: 'rgba(14, 165, 233, 0.85)', border: '#0ea5e9' },
  { bg: 'rgba(139, 92, 246, 0.85)', border: '#8b5cf6' },
  { bg: 'rgba(236, 72, 153, 0.85)', border: '#ec4899' },
];

function renderChart() {
  if (!canvasRef.value) return;

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const items = electionStats.value.candidateVotes;
  if (!items.length || electionStats.value.totalCandidateVotes === 0) return;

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
      plugins: {
        legend: {
          display: isDoughnut,
          position: 'bottom',
          labels: {
            font: { family: 'Plus Jakarta Sans', size: 12 },
            padding: 16,
          },
        },
        tooltip: {
          padding: 12,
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

onMounted(() => {
  renderChart();
});

watch(
  () => [electionStats.value, chartType.value],
  () => {
    setTimeout(renderChart, 50);
  },
  { deep: true }
);

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
  }
});
</script>
