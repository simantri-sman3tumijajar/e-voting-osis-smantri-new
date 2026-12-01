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
            <h5 class="fw-bold mb-0 text-dark">Bilik Suara Pemilihan OSIS</h5>
            <small class="text-muted d-block">{{ state.settings.school_name }} &bull; Periode {{ state.settings.election_period }}</small>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2">
          <router-link to="/siswa/dashboard" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 btn-bounce">
            <i class="bi bi-arrow-left"></i>
            <span class="d-none d-sm-inline">Dashboard</span>
          </router-link>

          <button 
            @click="showLogoutModal = true" 
            class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 btn-bounce"
            title="Keluar dari akun pemilih"
          >
            <i class="bi bi-box-arrow-right"></i>
            <span class="d-none d-sm-inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Voting Section -->
    <main class="container my-4 my-md-5">
      <!-- Title & Instructions -->
      <div class="text-center mb-5 animate-fade-in">
        <span class="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold mb-2">
          <i class="bi bi-ballot-fill me-1"></i> Surat Suara Elektronik
        </span>
        <h2 class="fw-bold text-dark">Daftar Calon Ketua &amp; Wakil Ketua OSIS</h2>
        <p class="text-secondary mx-auto mb-0" style="max-width: 680px;">
          Pilihlah <strong>1 (satu)</strong> pasangan calon dengan menekan tombol <strong>"Pilih Paslon"</strong> di bawah masing-masing kandidat. Sistem akan meminta konfirmasi sebelum pilihan dicatat secara permanen.
        </p>
      </div>

      <!-- Candidates Grid -->
      <div v-if="state.candidates.length === 0" class="card p-5 text-center border-0 shadow-sm rounded-4 modal-pop">
        <i class="bi bi-inbox text-secondary display-3 mb-3"></i>
        <h5 class="fw-bold text-dark">Belum Ada Calon Kandidat</h5>
        <p class="text-muted">Admin belum memasukkan data pasangan calon ketua &amp; wakil ketua OSIS.</p>
        <div>
          <router-link to="/siswa/dashboard" class="btn btn-secondary btn-bounce">Kembali ke Dashboard</router-link>
        </div>
      </div>

      <div v-else class="row g-4 justify-content-center">
        <div 
          v-for="candidate in sortedCandidates" 
          :key="candidate.id"
          class="col-12 col-md-6 col-lg-4"
        >
          <CandidateCard 
            :candidate="candidate"
            :show-vote-button="true"
            @vote="openConfirmModal"
          />
        </div>
      </div>
    </main>

    <!-- Confirmation Modal & 4-second Countdown Screen -->
    <ConfirmVoteModal
      :show="showModal"
      :candidate="selectedCandidate"
      :is-submitting="isSubmitting"
      :is-success="isVoteSuccess"
      :countdown="countdownSeconds"
      :error-message="voteError"
      @confirm="handleConfirmVote"
      @cancel="closeModal"
    />

    <!-- Voter Logout Confirmation Modal -->
    <ConfirmStudentLogoutModal
      :show="showLogoutModal"
      :student-name="state.currentStudentSession?.name"
      :student-username="state.currentStudentSession?.username"
      :class-name="studentClassName"
      :has-voted="state.currentStudentSession?.has_voted"
      @close="showLogoutModal = false"
    />

    <!-- Footer -->
    <footer class="py-3 text-center text-secondary border-top bg-white small">
      <div class="container">
        &copy; {{ new Date().getFullYear() }} {{ state.settings.school_name }} &bull; eOSIS Voting System
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { state, submitVote, studentLogout, getClassName, refreshFirestoreState } from '../../services/store';
import { networkState } from '../../services/network';
import type { Candidate } from '../../types';
import CandidateCard from '../../components/CandidateCard.vue';
import ConfirmVoteModal from '../../components/ConfirmVoteModal.vue';
import ConfirmStudentLogoutModal from '../../components/ConfirmStudentLogoutModal.vue';
import confetti from 'canvas-confetti';

const router = useRouter();

const sortedCandidates = computed(() => {
  return [...state.candidates].sort((a, b) => a.candidate_number - b.candidate_number);
});

const studentClassName = computed(() => {
  if (!state.currentStudentSession) return '-';
  if ((state.currentStudentSession as any).role_title) {
    return (state.currentStudentSession as any).role_title;
  }
  return getClassName((state.currentStudentSession as any).class_id);
});

const showModal = ref(false);
const showLogoutModal = ref(false);
const selectedCandidate = ref<Candidate | null>(null);
const isSubmitting = ref(false);
const isVoteSuccess = ref(false);
const countdownSeconds = ref(4);
const voteError = ref<string | null>(null);
let countdownTimer: any = null;

onMounted(async () => {
  if (state.candidates.length === 0) {
    try {
      await refreshFirestoreState();
    } catch (e) {
      console.warn('Voting booth fetch candidates warning:', e);
    }
  }

  // If already voted or election is not open, redirect back
  if (state.currentStudentSession?.has_voted || state.settings.voting_status !== 'open') {
    router.replace('/siswa/dashboard');
  }
});

function openConfirmModal(candidate: Candidate) {
  selectedCandidate.value = candidate;
  voteError.value = null;
  isVoteSuccess.value = false;
  showModal.value = true;
}

function closeModal() {
  if (!isSubmitting.value && !isVoteSuccess.value) {
    showModal.value = false;
    selectedCandidate.value = null;
    voteError.value = null;
  }
}

async function triggerConfetti() {
  try {
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
    });
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, 250);
  } catch (e) {
    console.log('Confetti effect executed');
  }
}

async function handleConfirmVote() {
  if (!selectedCandidate.value) return;

  isSubmitting.value = true;
  voteError.value = null;

  try {
    const net = networkState;
    // Pacing dynamically scaled to real-time ping and network quality
    const minLoadingTime = net.pingMs < 80 ? 1200 : net.pingMs < 200 ? 1900 : 2800;
    const startTime = Date.now();

    const result = await submitVote(selectedCandidate.value.id);

    const elapsed = Date.now() - startTime;
    if (elapsed < minLoadingTime) {
      await new Promise(r => setTimeout(r, minLoadingTime - elapsed));
    }

    if (result.success) {
      isVoteSuccess.value = true;
      triggerConfetti();

      // Start 4 seconds countdown as specified in the brief
      countdownSeconds.value = 4;
      countdownTimer = setInterval(() => {
        countdownSeconds.value--;
        if (countdownSeconds.value <= 0) {
          clearInterval(countdownTimer);
          // Delete session and redirect to student login
          studentLogout();
          router.replace('/');
        }
      }, 1000);
    } else {
      voteError.value = result.message || 'Gagal memberikan suara.';
    }
  } catch (err: any) {
    voteError.value = err?.message || 'Terjadi kesalahan sistem saat mencatat suara.';
  } finally {
    isSubmitting.value = false;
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
    transform: scale(0.95) translateY(6px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
