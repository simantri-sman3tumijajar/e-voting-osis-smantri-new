<template>
  <Teleport to="body">
    <div 
      v-if="show" 
      class="modal-backdrop-custom"
      @click.self="$emit('cancel')"
    >
      <div class="modal-dialog-custom modal-sm" style="max-width: 440px;">
        <div class="modal-card-custom">
          
          <div class="modal-header-custom bg-danger text-white">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-white text-danger p-1.5 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 34px; height: 34px;">
                <i class="bi bi-trash3-fill text-danger fs-6"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">{{ title || 'Konfirmasi Hapus Data' }}</h6>
                <small class="text-white-50" style="font-size: 0.72rem;">Penghapusan Rekor Permanen</small>
              </div>
            </div>
            <button 
              type="button" 
              class="btn-close btn-close-white" 
              :disabled="isDeleting"
              @click="$emit('cancel')"
              aria-label="Tutup"
            ></button>
          </div>

          <div class="modal-body-custom text-center">
            <div class="d-inline-flex p-3 rounded-circle bg-danger bg-opacity-10 text-danger mb-3">
              <i class="bi bi-exclamation-octagon display-5"></i>
            </div>

            <h5 class="fw-bold text-dark mb-2">
              {{ message || (itemName ? `Apakah Anda yakin ingin menghapus "${itemName}"?` : 'Apakah Anda yakin ingin menghapus data ini?') }}
            </h5>

            <p v-if="detail" class="text-secondary small mb-3 bg-light p-2.5 rounded-3 border text-break">
              {{ detail }}
            </p>

            <div class="alert alert-warning border py-2 px-3 small text-start mb-0">
              <i class="bi bi-exclamation-triangle-fill text-warning me-1"></i>
              Tindakan ini permanen dan tidak dapat dikembalikan.
            </div>
          </div>

          <div class="modal-footer-custom">
            <button 
              type="button" 
              class="btn btn-outline-secondary px-3" 
              :disabled="isDeleting"
              @click="$emit('cancel')"
            >
              Batal
            </button>

            <button 
              type="button" 
              class="btn btn-danger px-4 fw-bold shadow-sm d-flex align-items-center gap-1.5"
              :disabled="isDeleting"
              @click="$emit('confirm')"
            >
              <span v-if="isDeleting" class="spinner-border spinner-border-sm" role="status"></span>
              <i v-else class="bi bi-trash-fill"></i>
              <span>{{ isDeleting ? 'Menghapus...' : 'Ya, Hapus Data' }}</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  show: boolean;
  title?: string;
  message?: string;
  detail?: string;
  itemName?: string;
  isDeleting?: boolean;
}>();

defineEmits(['confirm', 'cancel']);
</script>
