<template>
  <div class="card h-100 shadow-sm border candidate-item position-relative overflow-hidden" :class="{ 'border-primary shadow': isSelected }">
    <!-- Top badge nomor urut -->
    <div class="position-absolute top-0 start-0 m-3 z-2">
      <div 
        class="candidate-number-badge text-white shadow"
        :class="getBadgeColor(candidate.candidate_number)"
      >
        {{ candidate.candidate_number }}
      </div>
    </div>

    <!-- Candidate Photo Header (Standard 1080x1350 Canvas 4:5 Aspect Ratio) -->
    <div class="position-relative bg-light text-center overflow-hidden" style="height: 240px; aspect-ratio: 4/5;">
      <img 
        v-if="candidate.photo_url"
        :src="candidate.photo_url" 
        :alt="`${candidate.chairman_name} & ${candidate.vice_chairman_name}`"
        class="w-100 h-100 object-fit-cover transition-transform"
        :style="{ objectPosition: candidate.photo_position || '50% 15%' }"
        @error="handleImgFallback"
      />
      <div v-else class="w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-secondary bg-opacity-10 text-secondary">
        <i class="bi bi-people-fill fs-1 mb-1"></i>
        <small class="fw-semibold">Foto Paslon {{ candidate.candidate_number }}</small>
      </div>

      <div class="position-absolute bottom-0 start-0 end-0 py-1.5 px-2 bg-gradient bg-dark bg-opacity-75 text-white text-center">
        <small class="fw-bold d-block text-truncate" style="font-size: 0.78rem;">PASLON #{{ candidate.candidate_number }}</small>
      </div>
    </div>

    <!-- Candidate Body -->
    <div class="card-body d-flex flex-column p-3">
      <div class="mb-2 text-center">
        <h6 class="fw-bold text-dark mb-0.5" style="font-size: 0.95rem;">
          {{ candidate.chairman_name }}
        </h6>
        <div class="text-primary fw-semibold" style="font-size: 0.85rem;">
          &amp; {{ candidate.vice_chairman_name }}
        </div>
        <small class="text-muted d-block mt-0.5" style="font-size: 0.76rem;">Calon Ketua &amp; Wakil Ketua OSIS</small>
      </div>

      <!-- Slogan -->
      <div v-if="candidate.slogan" class="alert alert-light border py-1.5 px-2.5 mb-2.5 text-center bg-light">
        <i class="bi bi-quote text-primary me-1"></i>
        <span class="fst-italic text-secondary" style="font-size: 0.8rem;">{{ candidate.slogan }}</span>
      </div>

      <!-- Vision & Mission & Programs Section -->
      <div class="mb-3 flex-grow-1">
        <!-- Visi -->
        <div class="mb-2">
          <div class="d-flex align-items-center gap-1 text-dark fw-bold mb-0.5" style="font-size: 0.8rem;">
            <i class="bi bi-eye-fill text-primary"></i> Visi:
          </div>
          <p class="text-secondary mb-0 text-break" style="font-size: 0.8rem; line-height: 1.45;">
            {{ candidate.vision || '-' }}
          </p>
        </div>

        <!-- Misi -->
        <div class="mb-2">
          <div class="d-flex align-items-center gap-1 text-dark fw-bold mb-0.5" style="font-size: 0.8rem;">
            <i class="bi bi-card-checklist text-primary"></i> Misi:
          </div>
          <ol v-if="getMissionArray(candidate.mission).length" class="ps-3 mb-0 text-secondary" style="font-size: 0.78rem; line-height: 1.4;">
            <li v-for="(item, idx) in getMissionArray(candidate.mission)" :key="idx" class="mb-0.5">
              {{ item }}
            </li>
          </ol>
          <span v-else class="text-muted" style="font-size: 0.8rem;">-</span>
        </div>

        <!-- Program Kerja (ProKer) -->
        <div v-if="getProgramsArray(candidate.programs).length > 0">
          <div class="d-flex align-items-center gap-1 text-dark fw-bold mb-0.5" style="font-size: 0.8rem;">
            <i class="bi bi-briefcase-fill text-primary"></i> Program Kerja (ProKer):
          </div>
          <ol class="ps-3 mb-0 text-secondary" style="font-size: 0.78rem; line-height: 1.4;">
            <li v-for="(item, idx) in getProgramsArray(candidate.programs)" :key="idx" class="mb-0.5">
              {{ item }}
            </li>
          </ol>
        </div>
      </div>

      <!-- Action Button for Voter -->
      <div class="mt-auto pt-1">
        <slot name="action">
          <button 
            v-if="showVoteButton"
            type="button" 
            class="btn btn-primary w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-1.5 shadow-sm btn-bounce"
            @click="$emit('vote', candidate)"
          >
            <i class="bi bi-check2-circle fs-6"></i>
            <span>Pilih Paslon #{{ candidate.candidate_number }}</span>
          </button>
        </slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Candidate } from '../types';

defineProps<{
  candidate: Candidate;
  isSelected?: boolean;
  showVoteButton?: boolean;
}>();

defineEmits(['vote']);

function getMissionArray(mission: any): string[] {
  if (Array.isArray(mission)) return mission;
  if (typeof mission === 'string') {
    try {
      const parsed = JSON.parse(mission);
      return Array.isArray(parsed) ? parsed : [mission];
    } catch {
      return mission.split('\n').map((s: string) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function getProgramsArray(programs: any): string[] {
  if (Array.isArray(programs)) return programs;
  if (typeof programs === 'string') {
    try {
      const parsed = JSON.parse(programs);
      return Array.isArray(parsed) ? parsed : [programs];
    } catch {
      return programs.split('\n').map((s: string) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function getBadgeColor(num: number): string {
  switch (num) {
    case 1: return 'bg-primary';
    case 2: return 'bg-success';
    case 3: return 'bg-warning text-dark';
    case 4: return 'bg-info text-dark';
    default: return 'bg-dark';
  }
}

function handleImgFallback(e: Event) {
  const target = e.target as HTMLImageElement;
  target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80';
}
</script>

<style scoped>
.transition-transform {
  transition: transform 0.3s ease;
}
.candidate-item:hover .transition-transform {
  transform: scale(1.04);
}
</style>
