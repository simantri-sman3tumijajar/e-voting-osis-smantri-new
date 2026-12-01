<template>
  <div>
    <!-- Backdrop for mobile -->
    <div 
      v-if="isOpen" 
      class="modal-backdrop fade show d-lg-none" 
      style="z-index: 1035; backdrop-filter: blur(2px);"
      @click="$emit('close-sidebar')"
    ></div>

    <!-- Sidebar Container -->
    <aside 
      class="admin-sidebar d-flex flex-column p-3"
      :class="{ 'show': isOpen }"
    >
      <!-- Brand Header -->
      <div class="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-secondary border-opacity-25 px-2">
        <div class="d-flex align-items-center gap-2">
          <img 
            :src="state.settings.school_logo || 'https://iili.io/n54hcEx.png'" 
            alt="Logo OSIS SMAN 3 Tumijajar" 
            class="rounded-circle bg-white p-1 shadow-sm object-fit-contain border border-secondary border-opacity-25" 
            style="width: 38px; height: 38px;" 
            @error="(e: any) => e.target.src = 'https://iili.io/n54hcEx.png'"
          />
          <div>
            <span class="fs-5 fw-bold text-white tracking-wide d-block leading-tight">eOSIS</span>
            <small class="text-secondary" style="font-size: 0.7rem; letter-spacing: 0.5px;">E-VOTING SYSTEM</small>
          </div>
        </div>

        <!-- Mobile close button -->
        <button 
          class="btn btn-sm btn-outline-secondary d-lg-none text-light border-0 p-1" 
          @click="$emit('close-sidebar')"
          aria-label="Close Sidebar"
        >
          <i class="bi bi-x-lg fs-5"></i>
        </button>
      </div>

      <!-- Current Logged In Admin User Card (Adapts to Role) -->
      <div class="p-2.5 rounded-3 mb-3 border border-secondary border-opacity-25 bg-dark bg-opacity-50">
        <div class="d-flex align-items-center gap-2 mb-1">
          <div 
            class="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-xs flex-shrink-0"
            :class="{
              'bg-primary text-white': activeUserRole === 'Super Admin',
              'bg-success text-white': activeUserRole === 'Ketua Panitia',
              'bg-info text-dark': activeUserRole === 'Pembina OSIS',
              'bg-warning text-dark': activeUserRole === 'Saksi MPK',
              'bg-secondary text-white': activeUserRole === 'Anggota Panitia'
            }"
            style="width: 28px; height: 28px; font-size: 11px;"
          >
            <i class="bi bi-person-fill"></i>
          </div>
          <div class="overflow-hidden">
            <span class="d-block text-white fw-bold small text-truncate leading-tight">
              {{ state.currentAdminSession?.name || state.settings.admin_username }}
            </span>
            <small class="text-white-50 font-monospace" style="font-size: 0.65rem;">
              @{{ state.currentAdminSession?.username || state.settings.admin_username }}
            </small>
          </div>
        </div>
        <div class="mt-1">
          <span 
            class="badge rounded-pill px-2 py-0.5 shadow-xs fw-bold"
            :class="{
              'bg-primary text-white': activeUserRole === 'Super Admin',
              'bg-success text-white': activeUserRole === 'Ketua Panitia',
              'bg-info text-dark': activeUserRole === 'Pembina OSIS',
              'bg-warning text-dark': activeUserRole === 'Saksi MPK',
              'bg-secondary text-white': activeUserRole === 'Anggota Panitia'
            }"
            style="font-size: 0.68rem;"
          >
            {{ activeUserRole }}
          </span>
        </div>
      </div>

      <!-- Navigation Links -->
      <div class="nav-section flex-grow-1 overflow-y-auto">
        <div class="text-uppercase text-secondary px-2 mb-2" style="font-size: 0.65rem; font-weight: 700; letter-spacing: 1px;">
          Menu Hak Akses ({{ activeUserRole }})
        </div>

        <nav class="nav flex-column">
          <!-- 1. Beranda -->
          <router-link 
            to="/admin/beranda" 
            class="sidebar-link"
            :class="{ 'active': $route.path === '/admin/beranda' || $route.path === '/admin' }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-speedometer2 fs-5"></i>
            <span>Beranda</span>
          </router-link>

          <!-- 2. Kelas (Super Admin, Ketua Panitia, Anggota Panitia) -->
          <router-link 
            v-if="canAccessMenu('kelas')"
            to="/admin/kelas" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/kelas') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-building fs-5"></i>
            <span>Kelas</span>
            <span class="badge bg-secondary ms-auto rounded-pill" style="font-size: 0.7rem;">
              {{ state.classes.length }}
            </span>
          </router-link>

          <!-- 3. Siswa/DPT (Super Admin, Ketua Panitia, Anggota Panitia, Pembina) -->
          <router-link 
            v-if="canAccessMenu('siswa')"
            to="/admin/siswa" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/siswa') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-people-fill fs-5"></i>
            <span>DPT Siswa</span>
            <span class="badge bg-secondary ms-auto rounded-pill" style="font-size: 0.7rem;">
              {{ state.students.length }}
            </span>
          </router-link>

          <!-- 4. Guru / Warga Sekolah (Super Admin, Ketua Panitia, Anggota Panitia, Pembina) -->
          <router-link 
            v-if="canAccessMenu('guru-staf')"
            to="/admin/guru-staf" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/guru-staf') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-person-workspace fs-5"></i>
            <span>Guru/Warga Sekolah</span>
            <span class="badge bg-secondary ms-auto rounded-pill" style="font-size: 0.7rem;">
              {{ state.staff.length }}
            </span>
          </router-link>

          <!-- 5. Calon Kandidat -->
          <router-link 
            to="/admin/kandidat" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/kandidat') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-person-badge-fill fs-5"></i>
            <span>Calon Kandidat</span>
            <span class="badge bg-secondary ms-auto rounded-pill" style="font-size: 0.7rem;">
              {{ state.candidates.length }}
            </span>
          </router-link>

          <!-- 6. Perolehan Suara -->
          <router-link 
            to="/admin/perolehan-suara" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/perolehan-suara') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-bar-chart-fill fs-5"></i>
            <span>Perolehan Suara</span>
            <span class="badge bg-success bg-opacity-75 ms-auto rounded-pill" style="font-size: 0.7rem;">
              Live
            </span>
          </router-link>

          <!-- 7. Pengumuman -->
          <router-link 
            to="/admin/pengumuman" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/pengumuman') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-megaphone-fill fs-5"></i>
            <span>Pengumuman</span>
            <span class="badge bg-primary ms-auto rounded-pill" style="font-size: 0.7rem;">
              {{ state.announcements.filter(a => a.is_active).length }}
            </span>
          </router-link>

          <!-- 8. Pengaturan (Super Admin, Ketua Panitia, Pembina OSIS) -->
          <router-link 
            v-if="canAccessMenu('pengaturan')"
            to="/admin/pengaturan" 
            class="sidebar-link"
            :class="{ 'active': $route.path.startsWith('/admin/pengaturan') }"
            @click="$emit('close-sidebar')"
          >
            <i class="bi bi-gear-fill fs-5"></i>
            <span>Pengaturan</span>
          </router-link>
        </nav>
      </div>

      <!-- Footer / Keluar -->
      <div class="pt-3 border-top border-secondary border-opacity-25 mt-auto">
        <!-- Student booth portal shortcut -->
        <a 
          href="/" 
          target="_blank" 
          class="sidebar-link text-info mb-2 py-2"
          style="background: rgba(14, 165, 233, 0.1);"
        >
          <i class="bi bi-box-arrow-up-right fs-5"></i>
          <span>Bilik Suara Siswa</span>
        </a>

        <!-- 7. Keluar -->
        <button 
          type="button" 
          class="sidebar-link text-danger w-100 border-0 bg-transparent text-start py-2" 
          @click="openLogoutModal"
        >
          <i class="bi bi-box-arrow-left fs-5"></i>
          <span>Keluar</span>
        </button>

        <div class="mt-2 text-center text-secondary" style="font-size: 0.65rem;">
          eOSIS v2.2 &bull; Firebase Firestore
        </div>
      </div>
    </aside>

    <!-- Confirm Logout Modal Component -->
    <ConfirmLogoutModal 
      :show="showLogoutModal" 
      @close="showLogoutModal = false" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { state } from '../services/store';
import ConfirmLogoutModal from './ConfirmLogoutModal.vue';

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits(['close-sidebar']);
const showLogoutModal = ref(false);

const activeUserRole = computed(() => {
  return state.currentAdminSession?.role || 'Super Admin';
});

const activeUserName = computed(() => {
  return state.currentAdminSession?.name || state.settings.admin_username || 'Administrator';
});

const activeUserUsername = computed(() => {
  return state.currentAdminSession?.username || state.settings.admin_username || 'admin';
});

function canAccessMenu(menu: string): boolean {
  const role = activeUserRole.value;
  if (role === 'Super Admin' || role === 'Ketua Panitia') return true;
  if (role === 'Anggota Panitia') {
    return ['beranda', 'kelas', 'siswa', 'guru-staf', 'kandidat', 'perolehan-suara', 'pengumuman'].includes(menu);
  }
  if (role === 'Pembina OSIS') {
    return ['beranda', 'siswa', 'guru-staf', 'kandidat', 'perolehan-suara', 'pengumuman', 'pengaturan'].includes(menu);
  }
  if (role === 'Saksi MPK') {
    return ['beranda', 'kandidat', 'perolehan-suara', 'pengumuman'].includes(menu);
  }
  return true;
}

function openLogoutModal() {
  emit('close-sidebar');
  showLogoutModal.value = true;
}
</script>
