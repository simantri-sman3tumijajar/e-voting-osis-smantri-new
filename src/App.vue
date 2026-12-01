<template>
  <div id="eosis-app">
    <div
      v-if="state.lastError"
      class="alert alert-danger alert-dismissible fade show rounded-0 mb-0 text-center small py-2"
      role="alert"
    >
      <i class="bi bi-exclamation-triangle-fill me-2"></i>
      <span>Kendala koneksi database Firebase: {{ state.lastError }}</span>
      <button type="button" class="btn-close btn-sm" @click="state.lastError = null"></button>
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onErrorCaptured } from 'vue';
import { state, initializeStore } from './services/store';

onErrorCaptured((err) => {
  state.lastError = err?.message || 'Terjadi kesalahan aplikasi.';
  return false;
});

onMounted(async () => {
  await initializeStore();
});
</script>

<style>
#eosis-app {
  min-height: 100vh;
}
</style>
