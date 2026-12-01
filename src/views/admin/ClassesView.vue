<template>
  <div class="animate-fade-in">
    
    <!-- Page Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold text-dark mb-1">Kelola Data Kelas</h3>
        <p class="text-secondary mb-0">Daftar rombongan belajar (rombel) pemilih dalam pemilihan OSIS</p>
      </div>

      <button 
        type="button" 
        class="btn btn-primary d-flex align-items-center gap-2 shadow-sm btn-bounce"
        @click="openAddModal"
      >
        <i class="bi bi-plus-circle-fill"></i>
        <span>Tambah Kelas Baru</span>
      </button>
    </div>

    <!-- Alert Messages -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show border-0 shadow-sm animate-fade-in" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i> {{ alertMessage }}
      <button type="button" class="btn-close" @click="alertMessage = null"></button>
    </div>

    <!-- Main Table Card -->
    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
      
      <!-- Table Filter Bar -->
      <div class="p-3 border-bottom d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-3">
        <div class="input-group" style="max-width: 320px;">
          <span class="input-group-text bg-light border-end-0 text-muted">
            <i class="bi bi-search"></i>
          </span>
          <input 
            type="text" 
            v-model="searchQuery" 
            class="form-control bg-light border-start-0" 
            placeholder="Cari nama kelas..."
          />
        </div>

        <div class="text-muted small">
          Total: <strong class="text-dark">{{ filteredClasses.length }} Kelas</strong>
        </div>
      </div>

      <!-- Classes Table -->
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light text-secondary small text-uppercase">
            <tr>
              <th scope="col" style="width: 70px;" class="ps-4">No</th>
              <th scope="col">Nama Kelas</th>
              <th scope="col" class="text-center">Jumlah Siswa</th>
              <th scope="col" class="text-center">Sudah Memilih</th>
              <th scope="col" class="text-end pe-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredClasses.length === 0">
              <td colspan="5" class="text-center py-5 text-muted">
                <i class="bi bi-inbox display-6 d-block mb-2 text-secondary"></i>
                Tidak ada data kelas ditemukan.
              </td>
            </tr>

            <tr v-for="(cls, index) in filteredClasses" :key="cls.id" class="table-row-hover">
              <td class="ps-4 fw-semibold text-muted">{{ index + 1 }}</td>
              <td>
                <div class="d-flex align-items-center gap-2">
                  <div class="rounded-3 bg-primary bg-opacity-10 text-primary p-2">
                    <i class="bi bi-mortarboard-fill"></i>
                  </div>
                  <span class="fw-bold text-dark">{{ cls.name }}</span>
                </div>
              </td>
              <td class="text-center">
                <span class="badge bg-light text-dark border px-2.5 py-1.5 fw-semibold">
                  {{ getStudentCountByClass(cls.id) }} Siswa
                </span>
              </td>
              <td class="text-center">
                <span class="badge bg-success text-white px-2.5 py-1.5 fw-semibold shadow-xs">
                  {{ getVotedCountByClass(cls.id) }} / {{ getStudentCountByClass(cls.id) }}
                </span>
              </td>
              <td class="text-end pe-4">
                <div class="btn-group btn-group-sm shadow-xs">
                  <button 
                    type="button" 
                    class="btn btn-outline-primary" 
                    title="Edit Kelas"
                    @click.stop="openEditModal(cls)"
                  >
                    <i class="bi bi-pencil-fill me-1"></i> Edit
                  </button>
                  <button 
                    type="button" 
                    class="btn btn-outline-danger" 
                    title="Hapus Kelas"
                    @click.stop="promptDeleteClass(cls)"
                  >
                    <i class="bi bi-trash-fill me-1"></i> Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>

    <!-- Modal Form Tambah / Edit Kelas -->
    <Teleport to="body">
      <div 
        v-if="showModal" 
        class="modal-backdrop-custom"
        @click.self="closeModal"
      >
        <div class="modal-dialog-custom modal-md">
          <div class="modal-card-custom">
            
            <!-- Modal Header -->
            <div class="modal-header-custom bg-primary text-white">
              <div class="d-flex align-items-center gap-2.5">
                <div class="rounded-circle bg-white text-primary p-2 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 38px; height: 38px;">
                  <i :class="isEditMode ? 'bi bi-pencil-square text-primary' : 'bi bi-collection-fill text-primary'" class="fs-5"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-white">
                    {{ isEditMode ? 'Edit Data Kelas' : 'Tambah Kelas Baru' }}
                  </h6>
                  <small class="text-white-50" style="font-size: 0.74rem;">Rombongan Belajar (Rombel) eOSIS</small>
                </div>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="closeModal" aria-label="Tutup"></button>
            </div>

            <form @submit.prevent="handleSaveClass" class="d-flex flex-column flex-grow-1 overflow-hidden m-0">
              <div class="modal-body-custom">
                <div class="mb-3">
                  <label for="className" class="form-label fw-bold text-dark small">
                    Nama Kelas / Rombel <span class="text-danger">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="className" 
                    v-model="formClassName" 
                    class="form-control form-control-lg fs-6" 
                    placeholder="Contoh: X MIPA 1, XI IPS 2, XII TKJ 1"
                    required
                    autofocus
                  />
                  <div class="form-text small">Gunakan format kelas resmi yang berlaku di sekolah.</div>
                </div>
              </div>

              <div class="modal-footer-custom">
                <button type="button" class="btn btn-outline-secondary px-3" @click="closeModal" :disabled="isSaving">
                  Batal
                </button>
                <button type="submit" class="btn btn-primary px-4 fw-bold shadow-sm d-flex align-items-center gap-1.5" :disabled="isSaving">
                  <span v-if="isSaving" class="spinner-border spinner-border-sm" role="status"></span>
                  <i v-else :class="isEditMode ? 'bi bi-check2-circle' : 'bi bi-plus-circle-fill'"></i>
                  <span>{{ isEditMode ? 'Simpan Perubahan' : 'Tambahkan Kelas' }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :show="showDeleteModal"
      title="Hapus Data Kelas"
      :message="`Apakah Anda yakin ingin menghapus kelas '${classToDelete?.name}'?`"
      :detail="classToDelete ? `Kelas ini memiliki ${getStudentCountByClass(classToDelete.id)} siswa terdaftar.` : ''"
      :is-deleting="isDeleting"
      @confirm="executeDeleteClass"
      @cancel="showDeleteModal = false"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { state, addClass, updateClass, deleteClass } from '../../services/store';
import type { SchoolClass } from '../../types';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal.vue';

const searchQuery = ref('');
const showModal = ref(false);
const isEditMode = ref(false);
const currentClassId = ref<string | null>(null);
const formClassName = ref('');
const isSaving = ref(false);
const alertMessage = ref<string | null>(null);

// Delete modal state
const showDeleteModal = ref(false);
const classToDelete = ref<SchoolClass | null>(null);
const isDeleting = ref(false);

const filteredClasses = computed(() => {
  if (!searchQuery.value.trim()) return state.classes;
  const q = searchQuery.value.toLowerCase();
  return state.classes.filter(c => c.name.toLowerCase().includes(q));
});

function getStudentCountByClass(classId: string): number {
  return state.students.filter(s => s.class_id === classId).length;
}

function getVotedCountByClass(classId: string): number {
  return state.students.filter(s => s.class_id === classId && s.has_voted).length;
}

function openAddModal() {
  isEditMode.value = false;
  currentClassId.value = null;
  formClassName.value = '';
  showModal.value = true;
}

function openEditModal(cls: SchoolClass) {
  isEditMode.value = true;
  currentClassId.value = cls.id;
  formClassName.value = cls.name;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  formClassName.value = '';
}

async function handleSaveClass() {
  if (!formClassName.value.trim()) return;

  isSaving.value = true;
  try {
    if (isEditMode.value && currentClassId.value) {
      await updateClass(currentClassId.value, formClassName.value);
      alertMessage.value = `Kelas berhasil diperbarui menjadi "${formClassName.value}"`;
    } else {
      await addClass(formClassName.value);
      alertMessage.value = `Kelas "${formClassName.value}" berhasil ditambahkan`;
    }
    closeModal();
    setTimeout(() => (alertMessage.value = null), 3500);
  } catch (err: any) {
    alertMessage.value = 'Gagal menyimpan data kelas: ' + err?.message;
  } finally {
    isSaving.value = false;
  }
}

function promptDeleteClass(cls: SchoolClass) {
  classToDelete.value = cls;
  showDeleteModal.value = true;
}

async function executeDeleteClass() {
  if (!classToDelete.value) return;

  isDeleting.value = true;
  try {
    const name = classToDelete.value.name;
    await deleteClass(classToDelete.value.id);
    showDeleteModal.value = false;
    alertMessage.value = `Kelas "${name}" berhasil dihapus`;
    setTimeout(() => (alertMessage.value = null), 3500);
  } catch (err: any) {
    alertMessage.value = 'Gagal menghapus kelas: ' + err?.message;
  } finally {
    isDeleting.value = false;
    classToDelete.value = null;
  }
}
</script>
