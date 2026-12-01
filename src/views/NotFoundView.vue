<template>
  <div class="min-vh-100 d-flex flex-column align-items-center justify-content-center text-center p-4 bg-light">
    <div class="rounded-circle bg-primary bg-opacity-10 text-primary p-4 mb-3">
      <i class="bi bi-exclamation-octagon display-1"></i>
    </div>
    <h1 class="fw-bold text-dark mb-2">404 - Halaman Tidak Ditemukan</h1>
    <p class="text-secondary mb-4" style="max-width: 480px;">
      Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
    </p>
    <div class="d-flex gap-2">
      <router-link to="/" class="btn btn-primary px-4 fw-bold">
        <i class="bi bi-house-door-fill me-1"></i> Beranda Siswa
      </router-link>
      <router-link to="/admin/beranda" class="btn btn-outline-secondary px-4">
        <i class="bi bi-speedometer2 me-1"></i> Panel Admin
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
