<template>
  <Teleport to="body">
    <div v-if="show" class="modal-backdrop-custom">
      <div class="modal-dialog-custom modal-md">
        <div class="modal-card-custom">
          
          <!-- Header -->
          <div class="modal-header-custom bg-success text-white">
            <div class="d-flex align-items-center gap-2.5">
              <div class="rounded-circle bg-white text-success p-2 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 36px; height: 36px;">
                <i class="bi bi-check2-all fs-5"></i>
              </div>
              <div>
                <h6 class="modal-title fw-bold mb-0 text-white">Konfirmasi Alokasi Suara Massal</h6>
                <small class="text-white-50" style="font-size: 0.74rem;">Sinkronisasi Hasil Pemilihan Real-Time</small>
              </div>
            </div>
            <button 
              type="button" 
              class="btn-close btn-close-white" 
              :disabled="isSaving"
              @click="$emit('cancel')"
              aria-label="Tutup"
            ></button>
          </div>

          <!-- Body -->
          <div class="modal-body-custom p-4">
            
            <div class="text-center mb-4">
              <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 p-3 mb-2 text-success shadow-sm">
                <i class="bi bi-ballot display-6"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Tandai {{ selectedCount }} Pemilih Telah Memilih</h5>
              <p class="text-secondary small">
                Silakan alokasikan pilihan suara dari <strong class="text-primary">{{ selectedCount }} pemilih</strong> ini ke masing-masing pasangan calon secara akurat sesuai data fisik bilik suara.
              </p>
            </div>

            <!-- Stats/Summary Alert -->
            <div class="card bg-light border p-3 mb-4 rounded-3 text-start">
              <div class="row text-center">
                <div class="col-4 border-end">
                  <span class="text-muted d-block small mb-1" style="font-size: 0.75rem;">Total Terpilih</span>
                  <strong class="fs-5 text-dark font-monospace">{{ selectedCount }}</strong>
                </div>
                <div class="col-4 border-end">
                  <span class="text-muted d-block small mb-1" style="font-size: 0.75rem;">Teralokasi</span>
                  <strong class="fs-5 font-monospace" :class="isValidAllocation ? 'text-success' : 'text-primary'">
                    {{ totalAllocated }}
                  </strong>
                </div>
                <div class="col-4">
                  <span class="text-muted d-block small mb-1" style="font-size: 0.75rem;">Sisa Belum Terbagi</span>
                  <strong class="fs-5 font-monospace" :class="remainingVotes === 0 ? 'text-success' : 'text-warning'">
                    {{ remainingVotes }}
                  </strong>
                </div>
              </div>

              <!-- Allocation Progress bar -->
              <div class="progress mt-3" style="height: 6px;">
                <div 
                  class="progress-bar" 
                  :class="allocationError ? 'bg-danger' : (isValidAllocation ? 'bg-success' : 'bg-primary')"
                  role="progressbar" 
                  :style="{ width: `${selectedCount > 0 ? Math.min(100, (totalAllocated / selectedCount) * 100) : 0}%` }"
                ></div>
              </div>
              <small v-if="candidates.length === 0" class="text-danger fw-semibold d-block mt-1.5 text-center small">
                <i class="bi bi-exclamation-triangle-fill me-1"></i>
                Belum ada pasangan calon terdaftar. Tambahkan paslon terlebih dahulu.
              </small>
              <small v-else-if="allocationError" class="text-danger fw-semibold d-block mt-1.5 text-center small animate-pulse">
                <i class="bi bi-exclamation-triangle-fill me-1"></i>
                Jumlah alokasi suara ({{ totalAllocated }}) melebihi total pemilih terpilih ({{ selectedCount }}).
              </small>
              <small v-else-if="remainingVotes > 0" class="text-warning-emphasis fw-semibold d-block mt-1.5 text-center small">
                <i class="bi bi-exclamation-circle-fill me-1 text-warning"></i>
                Alokasikan seluruh <strong>{{ remainingVotes }}</strong> sisa suara ke paslon agar total suara sama dengan jumlah pemilih ({{ selectedCount }}).
              </small>
              <small v-else class="text-success fw-semibold d-block mt-1.5 text-center small">
                <i class="bi bi-check-circle-fill me-1"></i>
                Seluruh {{ selectedCount }} suara berhasil dialokasikan 100% sinkron dengan data pemilih!
              </small>
            </div>

            <!-- Candidate Inputs -->
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2.5">
              <h6 class="fw-bold text-dark mb-0 small text-uppercase letter-spacing-1">Input Perolehan Suara Paslon</h6>
              <div v-if="candidates.length > 0 && selectedCount > 0" class="d-flex align-items-center gap-1.5">
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm py-0.5 px-2"
                  style="font-size: 0.72rem;"
                  :disabled="isSaving"
                  @click="distributeEvenly"
                >
                  <i class="bi bi-distribute-horizontal me-1"></i>Bagi Rata
                </button>
                <button
                  type="button"
                  class="btn btn-outline-secondary btn-sm py-0.5 px-2"
                  style="font-size: 0.72rem;"
                  :disabled="isSaving || totalAllocated === 0"
                  @click="resetAllocations"
                >
                  Reset 0
                </button>
              </div>
            </div>

            <div class="d-flex flex-column gap-3 mb-2">
              <div 
                v-for="cand in candidates" 
                :key="cand.id" 
                class="p-3 border rounded-3 bg-white hover-shadow-sm transition-all"
              >
                <div class="row align-items-center g-2">
                  
                  <!-- Candidate No & Info -->
                  <div class="col-12 col-sm-6 d-flex align-items-center gap-3">
                    <div class="rounded-circle bg-success text-white fw-bold d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 32px; height: 32px; font-size: 0.9rem;">
                      #{{ cand.candidate_number }}
                    </div>
                    <div class="min-w-0">
                      <h6 class="fw-bold text-dark mb-0.5 text-truncate" style="font-size: 0.9rem;">{{ cand.chairman_name }}</h6>
                      <div class="text-muted text-truncate font-monospace" style="font-size: 0.74rem;">
                        Wakil: {{ cand.vice_chairman_name }}
                      </div>
                    </div>
                  </div>

                  <!-- Allocation Input -->
                  <div class="col-12 col-sm-6 text-end d-flex align-items-center justify-content-sm-end gap-1.5">
                    <button
                      v-if="remainingVotes > 0"
                      type="button"
                      class="btn btn-outline-success btn-sm px-2 py-1 flex-shrink-0"
                      style="font-size: 0.72rem;"
                      :disabled="isSaving"
                      @click="fillRemaining(cand.id)"
                      :title="`Tambahkan sisa ${remainingVotes} suara ke paslon ini`"
                    >
                      +{{ remainingVotes }} Sisa
                    </button>
                    <div class="input-group input-group-sm justify-content-sm-end" style="width: auto;">
                      <button 
                        type="button" 
                        class="btn btn-outline-secondary" 
                        :disabled="isSaving || (allocations[cand.id] || 0) <= 0"
                        @click="adjustAllocation(cand.id, -1)"
                      >
                        <i class="bi bi-dash"></i>
                      </button>
                      <input 
                        type="number" 
                        class="form-control text-center font-monospace fw-bold bg-white" 
                        style="width: 68px;"
                        min="0"
                        :max="selectedCount"
                        v-model.number="allocations[cand.id]"
                        :disabled="isSaving"
                        @input="validateInput(cand.id)"
                      />
                      <button 
                        type="button" 
                        class="btn btn-outline-secondary" 
                        :disabled="isSaving || totalAllocated >= selectedCount"
                        @click="adjustAllocation(cand.id, 1)"
                      >
                        <i class="bi bi-plus"></i>
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            <!-- System Info Callout -->
            <div class="alert alert-info border d-flex align-items-start gap-2.5 py-2 px-3 text-start mb-0 mt-3 small rounded-3">
              <i class="bi bi-info-circle-fill text-primary flex-shrink-0 mt-0.5 fs-6"></i>
              <div>
                <strong>Konsistensi 1:1 Pemilih &amp; Suara:</strong> Sistem menandai <strong>{{ selectedCount }} pemilih</strong> sebagai 'Sudah Memilih' dan menambahkan tepat <strong>{{ totalAllocated }} suara</strong> ke paslon sehingga total suara paslon selalu sama dengan jumlah pemilih.
              </div>
            </div>

          </div>

          <!-- Footer -->
          <div class="modal-footer-custom bg-light">
            <button 
              type="button" 
              class="btn btn-outline-secondary btn-sm px-3"
              :disabled="isSaving"
              @click="$emit('cancel')"
            >
              Batal
            </button>
            <button 
              type="button" 
              class="btn btn-success btn-sm fw-bold px-3 d-flex align-items-center gap-1.5 shadow-xs btn-bounce"
              :disabled="isSaving || !isValidAllocation"
              @click="handleConfirmClick"
            >
              <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-shield-check"></i>
              <span>Simpan &amp; Terapkan Suara</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Candidate } from '../types';

const props = defineProps<{
  show: boolean;
  selectedCount: number;
  candidates: Candidate[];
  isSaving: boolean;
}>();

const emit = defineEmits(['confirm', 'cancel']);

const allocations = ref<Record<string, number>>({});

// Initialize / Reset allocations when show changes
watch(() => props.show, (newVal) => {
  if (newVal) {
    resetAllocations();
  }
});

function resetAllocations() {
  const initial: Record<string, number> = {};
  props.candidates.forEach(c => {
    initial[c.id] = 0;
  });
  allocations.value = initial;
}

const totalAllocated = computed(() => {
  return props.candidates.reduce((sum, c) => {
    const val = Math.max(0, Math.round(Number(allocations.value[c.id] || 0)));
    return sum + val;
  }, 0);
});

const remainingVotes = computed(() => {
  return Math.max(0, props.selectedCount - totalAllocated.value);
});

const allocationError = computed(() => {
  return totalAllocated.value > props.selectedCount;
});

const isValidAllocation = computed(() => {
  return (
    props.candidates.length > 0 &&
    props.selectedCount > 0 &&
    totalAllocated.value === props.selectedCount
  );
});

function adjustAllocation(candidateId: string, amount: number) {
  const current = Math.max(0, Math.round(Number(allocations.value[candidateId] || 0)));
  const next = current + amount;
  if (next >= 0 && (amount < 0 || totalAllocated.value < props.selectedCount)) {
    allocations.value[candidateId] = next;
  }
}

function fillRemaining(candidateId: string) {
  if (remainingVotes.value <= 0) return;
  const current = Math.max(0, Math.round(Number(allocations.value[candidateId] || 0)));
  allocations.value[candidateId] = current + remainingVotes.value;
}

function distributeEvenly() {
  if (props.candidates.length === 0 || props.selectedCount <= 0) return;
  const count = props.candidates.length;
  const base = Math.floor(props.selectedCount / count);
  let remainder = props.selectedCount % count;
  const next: Record<string, number> = {};
  props.candidates.forEach((c) => {
    next[c.id] = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
  });
  allocations.value = next;
}

function validateInput(candidateId: string) {
  const val = Number(allocations.value[candidateId]);
  if (isNaN(val) || val < 0) {
    allocations.value[candidateId] = 0;
  } else {
    allocations.value[candidateId] = Math.round(val);
  }
}

function handleConfirmClick() {
  if (!isValidAllocation.value) return;
  
  const result: Record<string, number> = {};
  props.candidates.forEach(c => {
    const val = Math.max(0, Math.round(Number(allocations.value[c.id] || 0)));
    if (val > 0) {
      result[c.id] = val;
    }
  });

  emit('confirm', result);
}
</script>

<style scoped>
.hover-shadow-sm:hover {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.05);
  border-color: var(--bs-success-border-subtle) !important;
}
.letter-spacing-1 {
  letter-spacing: 0.5px;
}
.animate-pulse {
  animation: pulse-warn 1.5s infinite;
}
@keyframes pulse-warn {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}
</style>
