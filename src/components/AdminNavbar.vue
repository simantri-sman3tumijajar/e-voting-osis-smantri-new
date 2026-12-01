<template>
  <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top py-2 px-3 px-lg-4 shadow-sm">
    <div class="container-fluid p-0">
      <!-- Mobile Sidebar Toggle -->
      <button 
        class="btn btn-light d-lg-none me-2 border text-dark p-2 d-flex align-items-center justify-content-center" 
        type="button" 
        @click="$emit('toggle-sidebar')"
        aria-label="Toggle Sidebar"
      >
        <i class="bi bi-list fs-4"></i>
      </button>

      <!-- School Brand info -->
      <div class="d-flex align-items-center gap-2">
        <img 
          :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
          alt="Logo OSIS SMAN 3 Tumijajar" 
          class="rounded-circle object-fit-contain bg-white p-1 shadow-sm border"
          style="width: 38px; height: 38px;"
          @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
        />
        <div>
          <h6 class="mb-0 fw-bold text-dark text-truncate" style="max-width: 260px;">
            {{ state.settings.school_name }}
          </h6>
          <small class="text-muted d-block" style="font-size: 0.75rem;">
            Periode {{ state.settings.election_period }} &bull; Panel Administrator
          </small>
        </div>
      </div>

      <!-- Right Actions -->
      <div class="ms-auto d-flex align-items-center gap-2">
        <!-- Live Voting Status Badge (High Contrast White Font & Refined Compact Icon) -->
        <span 
          class="badge d-none d-sm-inline-flex align-items-center gap-2.5 py-1.5 px-3 rounded-pill shadow-sm"
          :class="{
            'bg-success text-white': state.settings.voting_status === 'open',
            'bg-primary text-white': state.settings.voting_status === 'upcoming',
            'bg-warning text-dark border border-dark border-opacity-25': state.settings.voting_status === 'paused',
            'bg-secondary text-white': state.settings.voting_status === 'closed',
          }"
          :style="state.settings.voting_status === 'paused' ? 'background-color: #d97706 !important; color: #ffffff !important;' : ''"
          style="font-size: 0.82rem;"
        >
          <span 
            class="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
            style="width: 18px; height: 18px; background-color: rgba(255, 255, 255, 0.25); color: #ffffff;"
          >
            <span class="spinner-grow spinner-grow-sm text-white" style="width: 6px; height: 6px;" role="status" v-if="state.settings.voting_status === 'open'"></span>
            <i v-else-if="state.settings.voting_status === 'upcoming'" class="bi bi-clock-history text-white" style="font-size: 10px;"></i>
            <i v-else-if="state.settings.voting_status === 'paused'" class="bi bi-pause-fill text-white" style="font-size: 12px;"></i>
            <i v-else class="bi bi-lock-fill text-white" style="font-size: 10px;"></i>
          </span>
          <span class="fw-bold text-white">{{ getStatusLabel(state.settings.voting_status) }}</span>
        </span>

        <!-- Quick View Link to Student Portal -->
        <router-link to="/" target="_blank" class="btn btn-outline-primary btn-sm d-none d-md-inline-flex align-items-center gap-1">
          <i class="bi bi-box-arrow-up-right"></i>
          <span>Bilik Siswa</span>
        </router-link>

        <!-- Direct Logout Action Button for Instant Access -->
        <button 
          type="button"
          class="btn btn-outline-danger btn-sm d-none d-sm-inline-flex align-items-center gap-1 shadow-sm"
          @click="showLogoutModal = true"
          title="Keluar dari Panel Admin"
        >
          <i class="bi bi-box-arrow-right"></i>
          <span>Keluar</span>
        </button>

        <!-- Admin Profile Custom Reactive Dropdown -->
        <div class="position-relative" ref="dropdownRef">
          <button 
            class="btn btn-light d-flex align-items-center gap-2 border py-1.5 px-2.5 rounded-3 shadow-xs" 
            type="button" 
            @click="isDropdownOpen = !isDropdownOpen"
            aria-label="User Profile Menu"
          >
            <div 
              class="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-xs text-white" 
              :class="{
                'bg-primary': activeRole === 'Super Admin',
                'bg-success': activeRole === 'Ketua Panitia',
                'bg-info text-dark': activeRole === 'Pembina OSIS',
                'bg-warning text-dark': activeRole === 'Saksi MPK',
                'bg-secondary': activeRole === 'Anggota Panitia'
              }"
              style="width: 28px; height: 28px; font-size: 12px;"
            >
              <i class="bi bi-person-fill"></i>
            </div>
            <div class="d-none d-md-flex flex-column text-start" style="line-height: 1.1;">
              <span class="fw-bold text-dark" style="font-size: 0.85rem;">{{ activeName }}</span>
              <span class="badge px-1.5 py-0 mt-0.5" :class="roleBadgeClass" style="font-size: 0.65rem; width: fit-content;">{{ activeRole }}</span>
            </div>
            <i class="bi bi-chevron-down small text-muted ms-1"></i>
          </button>

          <!-- Dropdown Menu -->
          <div 
            v-if="isDropdownOpen" 
            class="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-2 show position-absolute end-0 bg-white rounded-3 p-2 animate-fade-in"
            style="min-width: 220px; z-index: 1050;"
          >
            <div class="px-3 py-2 border-bottom mb-1">
              <span class="d-block fw-bold text-dark text-truncate">{{ activeName }}</span>
              <div class="d-flex align-items-center gap-1.5 mt-1">
                <span class="badge rounded-pill" :class="roleBadgeClass" style="font-size: 0.68rem;">{{ activeRole }}</span>
                <code class="text-muted font-monospace" style="font-size: 0.72rem;">@{{ activeUsername }}</code>
              </div>
            </div>
            <router-link 
              to="/admin/pengaturan" 
              class="dropdown-item py-2 rounded-2 d-flex align-items-center gap-2"
              @click="isDropdownOpen = false"
            >
              <i class="bi bi-gear text-primary"></i> 
              <span>Pengaturan Aplikasi</span>
            </router-link>
            <router-link 
              to="/" 
              target="_blank" 
              class="dropdown-item py-2 rounded-2 d-flex align-items-center gap-2"
              @click="isDropdownOpen = false"
            >
              <i class="bi bi-box-arrow-up-right text-info"></i> 
              <span>Buka Bilik Siswa</span>
            </router-link>
            <div class="dropdown-divider my-1"></div>
            <button 
              type="button"
              class="dropdown-item py-2 text-danger fw-semibold rounded-2 d-flex align-items-center gap-2 w-100 border-0 bg-transparent text-start" 
              @click="triggerLogout"
            >
              <i class="bi bi-box-arrow-right"></i> 
              <span>Keluar (Logout)</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Logout Modal Component -->
    <ConfirmLogoutModal 
      :show="showLogoutModal" 
      @close="showLogoutModal = false" 
    />
  </nav>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { state } from '../services/store';
import ConfirmLogoutModal from './ConfirmLogoutModal.vue';

defineEmits(['toggle-sidebar']);

const isDropdownOpen = ref(false);
const showLogoutModal = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

const activeRole = computed(() => state.currentAdminSession?.role || 'Super Admin');
const activeName = computed(() => state.currentAdminSession?.name || state.settings.admin_username || 'Administrator');
const activeUsername = computed(() => state.currentAdminSession?.username || state.settings.admin_username || 'admin');

const roleBadgeClass = computed(() => {
  switch (activeRole.value) {
    case 'Super Admin': return 'bg-primary text-white';
    case 'Ketua Panitia': return 'bg-success text-white';
    case 'Pembina OSIS': return 'bg-info text-dark';
    case 'Saksi MPK': return 'bg-warning text-dark';
    case 'Anggota Panitia': return 'bg-secondary text-white';
    default: return 'bg-dark text-white';
  }
});

function handleImageError(e: Event) {
  const target = e.target as HTMLImageElement;
  target.style.display = 'none';
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'open': return 'Pemilihan Buka (Live)';
    case 'upcoming': return 'Pemilihan Belum Dibuka';
    case 'paused': return 'Pemilihan Dijeda';
    case 'closed': return 'Pemilihan Ditutup / Selesai';
    default: return status;
  }
}

function triggerLogout() {
  isDropdownOpen.value = false;
  showLogoutModal.value = true;
}

function handleClickOutside(event: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isDropdownOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>
