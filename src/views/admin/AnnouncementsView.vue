<template>
  <div class="animate-fade-in">
    
    <!-- Top Alert Notification -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show d-flex align-items-center gap-2 mb-4 py-2 px-3 shadow-xs">
      <i class="bi bi-check-circle-fill text-success fs-5"></i>
      <span class="small fw-semibold flex-grow-1">{{ alertMessage }}</span>
      <button type="button" class="btn-close p-2" @click="alertMessage = null"></button>
    </div>

    <!-- Header Title & Action Buttons -->
    <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div>
        <h4 class="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-megaphone-fill text-primary"></i>
          <span>Kelola Pengumuman &amp; Informasi</span>
        </h4>
        <p class="text-secondary small mb-0">
          Publikasikan pemberitahuan resmi, jadwal pemilihan, dan informasi penting untuk seluruh pemilih eOSIS SMAN 3 Tumijajar
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="d-flex flex-wrap align-items-center gap-2">
        <button 
          type="button" 
          class="btn btn-outline-success btn-sm d-flex align-items-center gap-1.5 shadow-sm btn-bounce"
          @click="handlePublishOfficialResults"
        >
          <i class="bi bi-award-fill text-success fs-6"></i>
          <span class="fw-bold">Terbitkan Pengumuman Hasil &amp; Berita Acara</span>
        </button>

        <button 
          type="button" 
          class="btn btn-primary btn-sm d-flex align-items-center gap-1.5 shadow-sm btn-bounce"
          @click="openAddModal"
        >
          <i class="bi bi-plus-circle-fill fs-6"></i>
          <span class="fw-bold">Buat Pengumuman Baru</span>
        </button>
      </div>
    </div>

    <!-- Summary Stats Cards -->
    <div class="row g-3 mb-4">
      <!-- 1. Total Pengumuman -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-primary border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Total Pengumuman</span>
              <h3 class="fw-bold text-dark mb-0 mt-1">{{ totalAnnouncements }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-primary bg-opacity-10 text-primary">
              <i class="bi bi-journal-text fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Aktif Ditampilkan -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-success border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Aktif Ditampilkan</span>
              <h3 class="fw-bold text-success mb-0 mt-1">{{ activeAnnouncementsCount }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-success bg-opacity-10 text-success">
              <i class="bi bi-broadcast fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Kategori Urgen / Penting -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-danger border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Urgent &amp; Penting</span>
              <h3 class="fw-bold text-danger mb-0 mt-1">{{ urgentCount }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-danger bg-opacity-10 text-danger">
              <i class="bi bi-exclamation-triangle-fill fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Jadwal Pemilihan -->
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-warning border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Informasi Jadwal</span>
              <h3 class="fw-bold text-dark mb-0 mt-1">{{ scheduleCount }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-warning bg-opacity-10 text-warning">
              <i class="bi bi-clock-history fs-4"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="card border-0 shadow-xs rounded-3 p-3 mb-4 bg-white">
      <div class="row g-2 align-items-center justify-content-between">
        
        <div class="col-12 col-md-8">
          <div class="d-flex flex-wrap align-items-center gap-2">
            
            <!-- Filter Kategori -->
            <div class="d-flex align-items-center gap-1.5">
              <label class="small text-muted fw-semibold mb-0" style="font-size: 0.78rem;">Kategori:</label>
              <select v-model="filterCategory" class="form-select form-select-sm" style="min-width: 140px;">
                <option value="">Semua Kategori</option>
                <option value="Info">Info Usaha/Umum</option>
                <option value="Penting">Penting</option>
                <option value="Urgent">Urgent / Darurat</option>
                <option value="Jadwal">Jadwal Pemilihan</option>
              </select>
            </div>

            <!-- Filter Target -->
            <div class="d-flex align-items-center gap-1.5">
              <label class="small text-muted fw-semibold mb-0" style="font-size: 0.78rem;">Sasaran:</label>
              <select v-model="filterTarget" class="form-select form-select-sm" style="min-width: 150px;">
                <option value="">Semua Sasaran</option>
                <option value="all">Semua Pemilih</option>
                <option value="students">Khusus Siswa</option>
                <option value="staff">Khusus Guru / Staf</option>
              </select>
            </div>

            <!-- Reset Filter -->
            <button 
              v-if="filterCategory || filterTarget || searchQuery"
              type="button" 
              class="btn btn-sm btn-outline-secondary py-1 px-2"
              @click="resetFilters"
            >
              <i class="bi bi-x-circle me-1"></i> Reset
            </button>

          </div>
        </div>

        <!-- Search Input -->
        <div class="col-12 col-md-4">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-light border-end-0 text-muted">
              <i class="bi bi-search"></i>
            </span>
            <input 
              v-model="searchQuery" 
              type="text" 
              class="form-control border-start-0" 
              placeholder="Cari judul atau isi pengumuman..."
            />
          </div>
        </div>

      </div>
    </div>

    <!-- Announcements Cards List -->
    <div class="row g-3">
      <div v-if="filteredAnnouncements.length === 0" class="col-12">
        <div class="card border-0 shadow-xs rounded-3 p-5 text-center bg-white">
          <i class="bi bi-megaphone display-4 text-muted mb-3 opacity-50"></i>
          <h6 class="fw-bold text-dark">Belum Ada Pengumuman</h6>
          <p class="text-secondary small mb-3">Tidak ada pengumuman yang sesuai dengan filter atau kata kunci pencarian Anda.</p>
          <div>
            <button type="button" class="btn btn-primary btn-sm" @click="openAddModal">
              <i class="bi bi-plus-lg me-1"></i> Buat Pengumuman Pertama
            </button>
          </div>
        </div>
      </div>

      <div 
        v-for="item in filteredAnnouncements" 
        :key="item.id" 
        class="col-12 col-lg-6"
      >
        <div 
          class="card border-0 shadow-xs rounded-3 bg-white h-100 transition-all border-top border-3"
          :class="getCardTopBorderClass(item.category)"
        >
          <div class="card-body p-3.5 d-flex flex-column justify-content-between h-100">
            <div>
              <!-- Badges Header -->
              <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2.5">
                <div class="d-flex align-items-center gap-2">
                  <!-- Category Badge -->
                  <span class="badge px-2.5 py-1 rounded-pill fw-semibold border" :class="getCategoryBadgeClass(item.category)">
                    <i :class="getCategoryIconClass(item.category)" class="me-1"></i>
                    {{ item.category }}
                  </span>

                  <!-- Target Badge -->
                  <span class="badge bg-light text-dark border px-2 py-1 rounded-pill small">
                    <i class="bi bi-people me-1"></i> {{ getTargetLabel(item.target) }}
                  </span>
                </div>

                <!-- Status Toggle -->
                <div class="form-check form-switch m-0" title="Beralih status aktif/nonaktif">
                  <input 
                    class="form-check-input cursor-pointer" 
                    type="checkbox" 
                    role="switch"
                    :id="'switch-' + item.id"
                    :checked="item.is_active"
                    @change="handleToggleActive(item.id)"
                  />
                  <label class="form-check-label small fw-bold ms-1" :for="'switch-' + item.id" :class="item.is_active ? 'text-success' : 'text-muted'">
                    {{ item.is_active ? 'Tampil' : 'Sembunyi' }}
                  </label>
                </div>
              </div>

              <!-- Title -->
              <h5 class="fw-bold text-dark mb-2 leading-snug">{{ item.title }}</h5>

              <!-- Content Body -->
              <p class="text-secondary small mb-3 leading-relaxed text-break" style="white-space: pre-line;">
                {{ item.content }}
              </p>
            </div>

            <!-- Footer Meta & Actions -->
            <div class="pt-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-2 mt-auto">
              <div class="small text-muted" style="font-size: 0.72rem;">
                <i class="bi bi-clock me-1"></i>
                {{ formatDate(item.created_at) }}
                <span class="ms-1.5 text-secondary">&bull; {{ item.author || 'Panitia eOSIS' }}</span>
              </div>

              <div class="d-flex align-items-center gap-1.5">
                <button 
                  type="button" 
                  class="btn btn-sm btn-outline-primary py-1 px-2.5 rounded-2 d-flex align-items-center gap-1"
                  @click="openEditModal(item)"
                  title="Edit Pengumuman"
                >
                  <i class="bi bi-pencil-square"></i>
                  <span>Edit</span>
                </button>

                <button 
                  type="button" 
                  class="btn btn-sm btn-outline-danger py-1 px-2 rounded-2"
                  @click="confirmDelete(item)"
                  title="Hapus Pengumuman"
                >
                  <i class="bi bi-trash-fill"></i>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- ==================================================== -->
    <!-- MODAL: ADD / EDIT ANNOUNCEMENT -->
    <!-- ==================================================== -->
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
                  <i :class="isEditMode ? 'bi bi-pencil-square text-primary' : 'bi bi-megaphone-fill text-primary'" class="fs-5"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-white">
                    {{ isEditMode ? 'Edit Pengumuman' : 'Buat Pengumuman Baru' }}
                  </h6>
                  <small class="text-white-50" style="font-size: 0.74rem;">Siarkan Informasi Resmi ke Seluruh Pemilih</small>
                </div>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="closeModal" aria-label="Tutup"></button>
            </div>

            <!-- Form -->
            <form @submit.prevent="handleSaveAnnouncement" class="d-flex flex-column flex-grow-1 overflow-hidden m-0">
              <div class="modal-body-custom p-4">
                
                <!-- 1. Judul Pengumuman -->
                <div class="mb-3">
                  <label for="ancTitle" class="form-label fw-bold text-dark small">
                    Judul Pengumuman <span class="text-danger">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="ancTitle" 
                    v-model="formData.title" 
                    class="form-control" 
                    placeholder="Contoh: Petunjuk &amp; Tata Cara e-Voting eOSIS SMAN 3 Tumijajar"
                    required
                  />
                </div>

                <div class="row g-3 mb-3">
                  <!-- 2. Kategori -->
                  <div class="col-12 col-md-6">
                    <label for="ancCategory" class="form-label fw-bold text-dark small">
                      Kategori <span class="text-danger">*</span>
                    </label>
                    <select id="ancCategory" v-model="formData.category" class="form-select" required>
                      <option value="Info">Info Umum</option>
                      <option value="Penting">Penting</option>
                      <option value="Urgent">Urgent / Darurat</option>
                      <option value="Jadwal">Jadwal Pemilihan</option>
                    </select>
                  </div>

                  <!-- 3. Target Sasaran -->
                  <div class="col-12 col-md-6">
                    <label for="ancTarget" class="form-label fw-bold text-dark small">
                      Target Sasaran <span class="text-danger">*</span>
                    </label>
                    <select id="ancTarget" v-model="formData.target" class="form-select" required>
                      <option value="all">Semua Pemilih (DPT)</option>
                      <option value="students">Khusus Siswa</option>
                      <option value="staff">Khusus Guru / Staf</option>
                    </select>
                  </div>
                </div>

                <!-- 4. Isi Pengumuman -->
                <div class="mb-3">
                  <label for="ancContent" class="form-label fw-bold text-dark small">
                    Isi Teks Pengumuman <span class="text-danger">*</span>
                  </label>
                  <textarea 
                    id="ancContent" 
                    v-model="formData.content" 
                    class="form-control" 
                    rows="4" 
                    placeholder="Tuliskan detail pengumuman resmi di sini..."
                    required
                  ></textarea>
                </div>

                <!-- 5. Switch Aktif -->
                <div class="form-check form-switch p-2 bg-light rounded border d-flex align-items-center justify-content-between">
                  <label class="form-check-label fw-bold text-dark small mb-0 cursor-pointer" for="formSwitchActive">
                    <i class="bi bi-broadcast text-primary me-1"></i> Langsung Tampilkan Pengumuman Ini
                  </label>
                  <input 
                    class="form-check-input cursor-pointer" 
                    type="checkbox" 
                    id="formSwitchActive" 
                    v-model="formData.is_active"
                  />
                </div>

              </div>

              <!-- Modal Footer -->
              <div class="modal-footer-custom bg-light">
                <button 
                  type="button" 
                  class="btn btn-outline-secondary btn-sm"
                  :disabled="isSaving"
                  @click="closeModal"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  class="btn btn-primary btn-sm d-flex align-items-center gap-1.5 shadow-sm btn-bounce"
                  :disabled="isSaving"
                >
                  <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
                  <i v-else class="bi bi-check2-circle"></i>
                  <span>{{ isEditMode ? 'Simpan Perubahan' : 'Terbitkan Pengumuman' }}</span>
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
      title="Hapus Pengumuman"
      :item-name="ancToDelete?.title || ''"
      :is-deleting="isDeleting"
      @confirm="executeDelete"
      @cancel="showDeleteModal = false"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { 
  state, 
  addAnnouncement, 
  updateAnnouncement, 
  toggleAnnouncementActive, 
  deleteAnnouncement,
  publishOfficialResultsAnnouncement
} from '../../services/store';
import type { Announcement } from '../../types';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal.vue';

const alertMessage = ref<string | null>(null);
const searchQuery = ref('');
const filterCategory = ref('');
const filterTarget = ref('');

const showModal = ref(false);
const isEditMode = ref(false);
const currentAncId = ref<string | null>(null);
const isSaving = ref(false);

const showDeleteModal = ref(false);
const isDeleting = ref(false);
const ancToDelete = ref<Announcement | null>(null);

// Form Data State
const formData = ref<{
  title: string;
  content: string;
  category: 'Info' | 'Penting' | 'Urgent' | 'Jadwal';
  target: 'all' | 'students' | 'staff';
  is_active: boolean;
}>({
  title: '',
  content: '',
  category: 'Penting',
  target: 'all',
  is_active: true,
});

// Computed Stats
const totalAnnouncements = computed(() => state.announcements.length);
const activeAnnouncementsCount = computed(() => state.announcements.filter(a => a.is_active).length);
const urgentCount = computed(() => state.announcements.filter(a => a.category === 'Urgent' || a.category === 'Penting').length);
const scheduleCount = computed(() => state.announcements.filter(a => a.category === 'Jadwal').length);

// Filtered Announcements
const filteredAnnouncements = computed(() => {
  let list = [...state.announcements];

  if (filterCategory.value) {
    list = list.filter(a => a.category === filterCategory.value);
  }

  if (filterTarget.value) {
    list = list.filter(a => a.target === filterTarget.value);
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase();
    list = list.filter(a => 
      a.title.toLowerCase().includes(q) || 
      a.content.toLowerCase().includes(q)
    );
  }

  return list;
});

async function handlePublishOfficialResults() {
  await publishOfficialResultsAnnouncement();
  alertMessage.value = 'Pengumuman Resmi Hasil Pemilihan berhasil diterbitkan! Berita Acara Hasil Pemilihan kini telah aktif & siap dicetak.';
  setTimeout(() => (alertMessage.value = null), 5000);
}

function resetFilters() {
  filterCategory.value = '';
  filterTarget.value = '';
  searchQuery.value = '';
}

function formatDate(isoStr: string): string {
  if (!isoStr) return '-';
  try {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoStr;
  }
}

function getCategoryBadgeClass(category: string): string {
  switch (category) {
    case 'Urgent':
      return 'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25 fw-bold';
    case 'Penting':
      return 'bg-warning bg-opacity-25 text-dark border-warning border-opacity-50 fw-bold';
    case 'Jadwal':
      return 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-25 fw-bold';
    default:
      return 'bg-info bg-opacity-10 text-info border-info border-opacity-25 fw-bold';
  }
}

function getCategoryIconClass(category: string): string {
  switch (category) {
    case 'Urgent': return 'bi-exclamation-triangle-fill';
    case 'Penting': return 'bi-exclamation-circle-fill';
    case 'Jadwal': return 'bi-calendar-event-fill';
    default: return 'bi-info-circle-fill';
  }
}

function getCardTopBorderClass(category: string): string {
  switch (category) {
    case 'Urgent': return 'border-danger';
    case 'Penting': return 'border-warning';
    case 'Jadwal': return 'border-primary';
    default: return 'border-info';
  }
}

function getTargetLabel(target: string): string {
  switch (target) {
    case 'students': return 'Khusus Siswa';
    case 'staff': return 'Khusus Guru & Staf';
    default: return 'Semua Pemilih';
  }
}

function openAddModal() {
  isEditMode.value = false;
  currentAncId.value = null;
  formData.value = {
    title: '',
    content: '',
    category: 'Penting',
    target: 'all',
    is_active: true,
  };
  showModal.value = true;
}

function openEditModal(item: Announcement) {
  isEditMode.value = true;
  currentAncId.value = item.id;
  formData.value = {
    title: item.title,
    content: item.content,
    category: item.category,
    target: item.target,
    is_active: item.is_active,
  };
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

async function handleSaveAnnouncement() {
  if (!formData.value.title.trim() || !formData.value.content.trim()) return;

  isSaving.value = true;

  try {
    if (isEditMode.value && currentAncId.value) {
      await updateAnnouncement(
        currentAncId.value,
        formData.value.title,
        formData.value.content,
        formData.value.category,
        formData.value.target,
        formData.value.is_active
      );
      alertMessage.value = 'Pengumuman berhasil diperbarui.';
    } else {
      await addAnnouncement(
        formData.value.title,
        formData.value.content,
        formData.value.category,
        formData.value.target,
        formData.value.is_active
      );
      alertMessage.value = 'Pengumuman baru berhasil diterbitkan.';
    }

    setTimeout(() => (alertMessage.value = null), 4000);
    closeModal();
  } catch (err: any) {
    alertMessage.value = `Gagal menyimpan pengumuman: ${err?.message}`;
  } finally {
    isSaving.value = false;
  }
}

async function handleToggleActive(id: string) {
  await toggleAnnouncementActive(id);
}

function confirmDelete(item: Announcement) {
  ancToDelete.value = item;
  showDeleteModal.value = true;
}

async function executeDelete() {
  if (!ancToDelete.value) return;
  isDeleting.value = true;

  try {
    await deleteAnnouncement(ancToDelete.value.id);
    alertMessage.value = 'Pengumuman telah berhasil dihapus.';
    setTimeout(() => (alertMessage.value = null), 4000);
  } catch (err: any) {
    alertMessage.value = `Gagal menghapus: ${err?.message}`;
  } finally {
    isDeleting.value = false;
    showDeleteModal.value = false;
    ancToDelete.value = null;
  }
}
</script>

<style scoped>
.transition-all {
  transition: all 0.2s ease-in-out;
}
.shadow-xs {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
.cursor-pointer {
  cursor: pointer;
}
.leading-snug {
  line-height: 1.3;
}
</style>
