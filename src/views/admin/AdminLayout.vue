<template>
  <div class="min-vh-100 bg-light d-flex flex-column">
    <!-- Sidebar -->
    <AdminSidebar 
      :is-open="sidebarOpen" 
      @close-sidebar="sidebarOpen = false" 
    />

    <!-- Main Content wrapper -->
    <div class="admin-main-content">
      <!-- Navbar -->
      <AdminNavbar 
        @toggle-sidebar="sidebarOpen = !sidebarOpen" 
      />

      <!-- Subheader / Election banner if not open (High Contrast White Font) -->
      <div 
        v-if="state.settings.voting_status !== 'open'" 
        class="border-bottom px-4 py-2.5 text-white small d-flex align-items-center justify-content-between shadow-xs"
        :style="{
          backgroundColor: state.settings.voting_status === 'paused' ? '#d97706' : state.settings.voting_status === 'upcoming' ? '#0284c7' : '#475569',
          borderColor: 'rgba(0,0,0,0.15)'
        }"
      >
        <div class="d-flex align-items-center gap-3">
          <div 
            class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-xs"
            style="width: 22px; height: 22px; background-color: rgba(255, 255, 255, 0.25); color: #ffffff;"
          >
            <i 
              :class="{
                'bi bi-pause-fill text-white': state.settings.voting_status === 'paused',
                'bi bi-clock-history text-white' : state.settings.voting_status === 'upcoming',
                'bi bi-lock-fill text-white': state.settings.voting_status === 'closed',
              }"
              style="font-size: 11px;"
            ></i>
          </div>
          <span class="text-white">
            Status Pemilihan saat ini <strong class="text-white text-decoration-underline">{{ state.settings.voting_status === 'paused' ? 'DIJEDA' : state.settings.voting_status === 'upcoming' ? 'BELUM DIBUKA' : 'TELAH DITUTUP / SELESAI' }}</strong>. 
            <span v-if="state.settings.voting_status === 'paused'" class="text-white">Siswa tidak dapat memberikan suara saat ini.</span>
            <span v-else-if="state.settings.voting_status === 'upcoming'" class="text-white">Bilik suara digital belum diaktifkan.</span>
            <span v-else class="text-white">Proses pencoblosan telah resmi berakhir.</span>
          </span>
        </div>
        <router-link 
          to="/admin/pengaturan" 
          class="btn btn-sm py-1 px-3 fw-bold bg-white text-dark border-0 shadow-sm btn-bounce" 
          style="font-size: 0.78rem;"
        >
          <i class="bi bi-gear-fill me-1 text-primary"></i>
          <span>Ubah Status</span>
        </router-link>
      </div>

      <!-- Page Content View -->
      <main class="flex-grow-1 p-3 p-md-4 p-xl-5">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>

      <!-- Admin Footer -->
      <footer class="bg-white border-top py-3 px-4 text-center text-muted small mt-auto no-print">
        <div class="container-fluid d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2">
          <span>&copy; {{ new Date().getFullYear() }} {{ state.settings.school_name }} &bull; eOSIS</span>
          <span>Sistem E-Voting Modern Terintegrasi Firebase</span>
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { state } from '../../services/store';
import AdminNavbar from '../../components/AdminNavbar.vue';
import AdminSidebar from '../../components/AdminSidebar.vue';

const sidebarOpen = ref(false);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
