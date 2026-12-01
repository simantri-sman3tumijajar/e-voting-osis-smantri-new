<template>
  <div class="animate-fade-in">
    
    <!-- Page Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold text-dark mb-1">Kelola Data Siswa (DPT)</h3>
        <p class="text-secondary mb-1">Daftar Pemilih Tetap, autentikasi Username, Password &amp; status hak suara siswa</p>
        <div class="d-flex align-items-center gap-2 mt-1">
          <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2.5 py-1 small">
            <i class="bi bi-people-fill me-1"></i>DPT Siswa: <strong>{{ electionStats.totalStudentsOnly }}</strong> Siswa
          </span>
          <span class="text-muted small">&bull;</span>
          <span class="badge bg-light text-dark border rounded-pill px-2.5 py-1 small">
            Total DPT Pemilihan: <strong>{{ electionStats.totalDPT }}</strong> ({{ electionStats.totalStudentsOnly }} Siswa + {{ electionStats.totalStaff }} Guru &amp; Warga)
          </span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="d-flex flex-wrap align-items-center gap-2">
        <!-- Cetak Kartu Login Pemilih -->
        <button 
          type="button" 
          class="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="openPrintModal()"
          title="Buka Lembar Cetak / Preview Kartu Pemilih (Format A4 - 12 Kartu)"
        >
          <i class="bi bi-printer-fill text-primary"></i>
          <span>Cetak Kartu Pemilih</span>
        </button>

        <!-- Impor Data Pemilih (Excel) -->
        <button 
          type="button" 
          class="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="showImportModal = true"
          title="Impor Data Siswa via File Excel (.xlsx / .xls / .csv)"
        >
          <i class="bi bi-file-earmark-arrow-up-fill text-success"></i>
          <span>Impor Data Pemilih</span>
        </button>

        <!-- Ekspor Data Pemilih -->
        <button 
          type="button" 
          class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="exportToExcel"
          title="Ekspor seluruh Data Pemilih Tetap ke File Excel"
        >
          <i class="bi bi-file-earmark-arrow-down-fill"></i>
          <span>Ekspor Data Pemilih</span>
        </button>

        <!-- Tambah Siswa Baru -->
        <button 
          type="button" 
          class="btn btn-primary btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="openAddModal"
        >
          <i class="bi bi-person-plus-fill"></i>
          <span>Tambah Siswa</span>
        </button>
      </div>
    </div>

    <!-- Alert Notifications -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show border-0 shadow-sm animate-fade-in" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i> {{ alertMessage }}
      <button type="button" class="btn-close" @click="alertMessage = null"></button>
    </div>

    <!-- Filter & Search Controls Card -->
    <div class="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
      <div class="row g-3 align-items-center">
        <!-- Search Input -->
        <div class="col-12 col-md-5">
          <div class="input-group">
            <span class="input-group-text bg-light border-end-0 text-muted">
              <i class="bi bi-search"></i>
            </span>
            <input 
              type="text" 
              v-model="searchQuery" 
              class="form-control bg-light border-start-0" 
              placeholder="Cari berdasarkan Nama Siswa, Username, atau Kelas..."
            />
          </div>
        </div>

        <!-- Filter Kelas -->
        <div class="col-6 col-md-3">
          <select v-model="filterClass" class="form-select bg-light">
            <option value="">Semua Kelas ({{ state.classes.length }})</option>
            <option v-for="c in state.classes" :key="c.id" :value="c.id">
              {{ c.name }}
            </option>
          </select>
        </div>

        <!-- Filter Status Memilih -->
        <div class="col-6 col-md-4">
          <select v-model="filterStatus" class="form-select bg-light">
            <option value="">Semua Status Suara</option>
            <option value="voted">Sudah Memilih ({{ countVoted }})</option>
            <option value="not_voted">Belum Memilih ({{ countNotVoted }})</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Students Table Card -->
    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
      <div class="p-3 border-bottom d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2">
        <div class="text-muted small">
          Menampilkan <strong class="text-dark">{{ paginatedStudents.length }}</strong> dari total <strong class="text-dark">{{ filteredStudents.length }}</strong> siswa
        </div>

        <!-- Reset All Votes Action button -->
        <button 
          type="button" 
          class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 btn-bounce"
          @click="showResetAllModal = true"
        >
          <i class="bi bi-arrow-counterclockwise"></i>
          <span>Reset Semua Hak Suara</span>
        </button>
      </div>

      <!-- Bulk Operations Panel -->
      <div v-if="selectedIds.length > 0" class="p-3 bg-light-subtle border-bottom d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div class="d-flex align-items-center gap-2">
          <input 
            type="checkbox" 
            class="form-check-input cursor-pointer" 
            :checked="isAllSelected" 
            @change="toggleSelectAll" 
          />
          <span class="small fw-semibold text-dark">
            Terpilih <strong class="text-primary">{{ selectedIds.length }}</strong> siswa
          </span>
        </div>
        
        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="input-group input-group-sm" style="max-width: 250px;" v-if="state.candidates.length > 0">
            <span class="input-group-text bg-white small" style="font-size: 0.75rem;">Sesuaikan Paslon:</span>
            <select v-model="bulkAdjustCandidateId" class="form-select bg-white">
              <option value="">Jangan sesuaikan suara Paslon</option>
              <option v-for="cand in state.candidates" :key="cand.id" :value="cand.id">
                #{{ cand.candidate_number }} - {{ cand.chairman_name }}
              </option>
            </select>
          </div>

          <button 
            type="button" 
            class="btn btn-warning btn-sm fw-bold d-flex align-items-center gap-1 shadow-xs"
            @click="executeBulkResetVote"
          >
            <i class="bi bi-arrow-counterclockwise"></i>
            <span>Reset Hak Suara</span>
          </button>

          <button 
            type="button" 
            class="btn btn-success btn-sm fw-bold d-flex align-items-center gap-1 shadow-xs"
            @click="executeBulkSetVoted"
          >
            <i class="bi bi-check2-circle"></i>
            <span>Tandai Sudah Memilih</span>
          </button>

          <button 
            type="button" 
            class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 shadow-xs"
            @click="executeBulkDelete"
          >
            <i class="bi bi-trash"></i>
            <span>Hapus Siswa</span>
          </button>

          <button 
            type="button" 
            class="btn btn-outline-secondary btn-sm"
            @click="selectedIds = []"
          >
            Batal
          </button>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light text-secondary small text-uppercase">
            <tr>
              <th scope="col" style="width: 40px;" class="ps-4">
                <input 
                  type="checkbox" 
                  class="form-check-input cursor-pointer" 
                  :checked="isAllSelected" 
                  @change="toggleSelectAll" 
                />
              </th>
              <th scope="col" style="width: 50px;">No</th>
              <th scope="col">Nama Lengkap</th>
              <th scope="col">Kelas</th>
              <th scope="col">Username</th>
              <th scope="col">Password</th>
              <th scope="col" class="text-center">Status Suara</th>
              <th scope="col" class="text-end pe-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredStudents.length === 0">
              <td colspan="8" class="text-center py-5 text-muted">
                <i class="bi bi-people display-6 d-block mb-2 text-secondary"></i>
                Tidak ada data siswa yang cocok dengan kriteria pencarian.
              </td>
            </tr>

            <tr v-for="(student, index) in paginatedStudents" :key="student.id" class="table-row-hover">
              <td class="ps-4">
                <input 
                  type="checkbox" 
                  class="form-check-input cursor-pointer" 
                  :value="student.id" 
                  v-model="selectedIds" 
                />
              </td>
              <td class="text-muted small">{{ (currentPage - 1) * pageSize + index + 1 }}</td>
              <td>
                <div class="fw-bold text-dark">{{ student.name }}</div>
              </td>
              <td>
                <span class="badge bg-light text-dark border">
                  {{ getClassName(student.class_id) }}
                </span>
              </td>
              <td>
                <span class="font-monospace fw-bold text-dark bg-light px-2 py-1 rounded border small">
                  {{ student.username }}
                </span>
              </td>
              <td>
                <span class="font-monospace fw-bold text-primary bg-primary bg-opacity-10 px-2 py-1 rounded border border-primary border-opacity-25 small">
                  {{ student.password }}
                </span>
              </td>
              <td class="text-center">
                <span 
                  v-if="student.has_voted" 
                  class="badge bg-success text-white px-2.5 py-1 rounded-pill fw-semibold shadow-xs"
                >
                  <i class="bi bi-check2-circle me-1"></i> Sudah
                </span>
                <span 
                  v-else 
                  class="badge bg-danger text-white px-2.5 py-1 rounded-pill fw-semibold shadow-xs"
                >
                  <i class="bi bi-x-circle me-1"></i> Belum
                </span>
              </td>
              <td class="text-end pe-4">
                <div class="btn-group btn-group-sm shadow-xs">
                  <!-- Print card for this student -->
                  <button 
                    type="button" 
                    class="btn btn-outline-info" 
                    title="Cetak Kartu Login Pemilih Ini"
                    @click.stop="printSingleStudent(student)"
                  >
                    <i class="bi bi-printer"></i>
                  </button>
                  <!-- Reset vote for this student -->
                  <button 
                    v-if="student.has_voted"
                    type="button" 
                    class="btn btn-outline-warning" 
                    title="Reset Status Memilih Siswa"
                    @click.stop="promptResetSingleVote(student)"
                  >
                    <i class="bi bi-arrow-counterclockwise"></i>
                  </button>
                  <button 
                    type="button" 
                    class="btn btn-outline-primary" 
                    title="Edit Data Siswa"
                    @click.stop="openEditModal(student)"
                  >
                    <i class="bi bi-pencil-fill me-1"></i> Edit
                  </button>
                  <button 
                    type="button" 
                    class="btn btn-outline-danger" 
                    title="Hapus Siswa"
                    @click.stop="promptDeleteStudent(student)"
                  >
                    <i class="bi bi-trash-fill me-1"></i> Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="p-3 border-top d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2" v-if="totalPages > 1">
        <small class="text-muted">
          Halaman {{ currentPage }} dari {{ totalPages }}
        </small>
        <nav aria-label="Navigasi Halaman Siswa">
          <ul class="pagination pagination-sm mb-0">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link" @click="currentPage--">Sebelumnya</button>
            </li>
            <li 
              v-for="p in totalPages" 
              :key="p" 
              class="page-item" 
              :class="{ active: currentPage === p }"
            >
              <button class="page-link" @click="currentPage = p">{{ p }}</button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link" @click="currentPage++">Berikutnya</button>
            </li>
          </ul>
        </nav>
      </div>

    </div>

    <!-- Modal Form Tambah / Edit Siswa -->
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
                  <i :class="isEditMode ? 'bi bi-pencil-square text-primary' : 'bi bi-person-plus-fill text-primary'" class="fs-5"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-white">
                    {{ isEditMode ? 'Edit Data Siswa Pemilih' : 'Tambah Siswa Pemilih Baru' }}
                  </h6>
                  <small class="text-white-50" style="font-size: 0.74rem;">Daftar Pemilih Tetap (DPT) eOSIS</small>
                </div>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="closeModal" aria-label="Tutup"></button>
            </div>

            <form @submit.prevent="handleSaveStudent" class="d-flex flex-column flex-grow-1 overflow-hidden m-0">
              <div class="modal-body-custom">
                
                <!-- 1. Nama Siswa -->
                <div class="mb-3">
                  <label for="studentName" class="form-label fw-bold text-dark small">
                    Nama Lengkap Siswa <span class="text-danger">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="studentName" 
                    v-model="formData.name" 
                    @input="handleNameInput"
                    class="form-control form-control-lg fs-6" 
                    placeholder="Contoh: Muhammad Farhan Pratama"
                    required
                  />
                </div>

                <!-- 2. Kelas -->
                <div class="mb-3">
                  <label for="studentClass" class="form-label fw-bold text-dark small">
                    Kelas <span class="text-danger">*</span>
                  </label>
                  <select id="studentClass" v-model="formData.class_id" class="form-select form-select-lg fs-6" required>
                    <option value="" disabled>Pilih Kelas</option>
                    <option v-for="c in state.classes" :key="c.id" :value="c.id">
                      {{ c.name }}
                    </option>
                  </select>
                </div>

                <!-- Quick Generate Bar -->
                <div class="d-flex align-items-center justify-content-between p-2 mb-3 bg-light rounded-3 border">
                  <small class="text-muted">
                    <i class="bi bi-shield-lock text-primary me-1"></i> Kredensial Login Pemilih
                  </small>
                  <button 
                    type="button" 
                    class="btn btn-outline-primary btn-sm py-1 px-2 d-flex align-items-center gap-1"
                    @click="generateCredentials"
                  >
                    <i class="bi bi-arrow-repeat"></i>
                    <span>Generate Otomatis</span>
                  </button>
                </div>

                <!-- 3. Username -->
                <div class="mb-3">
                  <label for="studentUsername" class="form-label fw-bold text-dark small d-flex justify-content-between">
                    <span>Username <span class="text-danger">*</span></span>
                    <span class="text-primary fw-semibold small">Format: 6 Digit Angka (Sama)</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text bg-light text-muted">
                      <i class="bi bi-person"></i>
                    </span>
                    <input 
                      type="text" 
                      id="studentUsername" 
                      v-model="formData.username" 
                      class="form-control font-monospace fw-bold text-primary" 
                      placeholder="Contoh: 482910"
                      required
                    />
                    <button 
                      type="button" 
                      class="btn btn-outline-secondary btn-sm" 
                      title="Generate 6 Digit Angka (Username & Password Sama)"
                      @click="generateOnlyUsername"
                    >
                      <i class="bi bi-magic"></i> Acak
                    </button>
                  </div>
                  <div class="form-text small">Username 6 digit angka sama dengan password saat digenerate otomatis.</div>
                </div>

                <!-- 4. Password -->
                <div class="mb-3">
                  <label for="studentPassword" class="form-label fw-bold text-dark small d-flex justify-content-between">
                    <span>Password <span class="text-danger">*</span></span>
                    <span class="text-primary fw-semibold small">Format: 6 Digit Angka (Sama)</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text bg-light text-muted">
                      <i class="bi bi-key"></i>
                    </span>
                    <input 
                      type="text" 
                      id="studentPassword" 
                      v-model="formData.password" 
                      class="form-control font-monospace fw-bold text-primary" 
                      placeholder="Contoh: 482910"
                      required
                    />
                    <button 
                      type="button" 
                      class="btn btn-outline-secondary btn-sm" 
                      title="Generate 6 Digit Angka (Username & Password Sama)"
                      @click="generateOnlyPassword"
                    >
                      <i class="bi bi-magic"></i> Acak
                    </button>
                  </div>
                  <div class="form-text small">Kata sandi 6 digit angka sama dengan username saat digenerate otomatis.</div>
                </div>

                <!-- Status Memilih (Khusus Edit - Read-only agar sinkron dengan suara paslon) -->
                <div v-if="isEditMode" class="mb-3 p-3 bg-light rounded-3 border">
                  <div class="d-flex align-items-center justify-content-between mb-1">
                    <label class="form-label fw-bold text-dark small mb-0">Status Hak Suara</label>
                    <span
                      class="badge rounded-pill px-2.5 py-1"
                      :class="formData.has_voted ? 'bg-success text-white' : 'bg-danger text-white'"
                    >
                      {{ formData.has_voted ? 'Sudah Memilih' : 'Belum Memilih' }}
                    </span>
                  </div>
                  <small class="text-muted d-block" style="font-size: 0.74rem;">
                    Untuk mengubah status hak suara sambil menjaga total suara paslon tetap sinkron, gunakan tombol <strong>Reset Hak Suara</strong> atau <strong>Tandai Sudah Memilih</strong> pada tabel.
                  </small>
                </div>

              </div>

              <div class="modal-footer-custom">
                <button type="button" class="btn btn-outline-secondary px-3" @click="closeModal" :disabled="isSaving">
                  Batal
                </button>
                <button type="submit" class="btn btn-primary px-4 fw-bold shadow-sm d-flex align-items-center gap-1.5" :disabled="isSaving">
                  <span v-if="isSaving" class="spinner-border spinner-border-sm" role="status"></span>
                  <i v-else :class="isEditMode ? 'bi bi-check2-circle' : 'bi bi-person-plus-fill'"></i>
                  <span>{{ isEditMode ? 'Simpan Perubahan' : 'Tambahkan Siswa' }}</span>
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
      title="Hapus Data Siswa"
      :message="`Apakah Anda yakin ingin menghapus data siswa '${studentToDelete?.name}'?`"
      :detail="studentToDelete ? `Username: ${studentToDelete.username} | Kelas: ${getClassName(studentToDelete.class_id)}` : ''"
      :is-deleting="isDeleting"
      @confirm="executeDeleteStudent"
      @cancel="showDeleteModal = false"
    />

    <!-- Reset All Votes Modal -->
    <ResetDataModal
      :show="showResetAllModal"
      @close="showResetAllModal = false"
      @success="handleResetSuccess"
    />

    <!-- Import Students Modal (Excel & Gemini AI Vision OCR) -->
    <ImportStudentsModal
      :show="showImportModal"
      @close="showImportModal = false"
      @success="handleImportSuccess"
    />

    <!-- Print Voter Login Cards Preview Modal -->
    <PrintVoterCardsModal
      :show="showPrintModal"
      :pre-selected-student-id="printStudentId"
      @close="closePrintModal"
    />

    <!-- Precise Vote Allocation Confirmation Modal -->
    <BulkMarkVotedModal
      :show="showBulkMarkVotedModal"
      :selected-count="eligibleBulkVoteIds.length"
      :candidates="state.candidates"
      :is-saving="isBulkSaving"
      @confirm="confirmBulkSetVoted"
      @cancel="showBulkMarkVotedModal = false"
    />

    <!-- Single Vote Reset Modal (with optional candidate vote deduction) -->
    <Teleport to="body">
      <div
        v-if="showSingleResetModal"
        class="modal-backdrop-custom"
        @click.self="showSingleResetModal = false"
      >
        <div class="modal-dialog-custom modal-sm" style="max-width: 440px;">
          <div class="modal-card-custom">
            <div class="modal-header-custom bg-warning text-dark">
              <h6 class="modal-title fw-bold mb-0 text-dark">
                <i class="bi bi-arrow-counterclockwise me-1.5"></i>Reset Hak Suara Siswa
              </h6>
              <button type="button" class="btn-close" :disabled="isResettingSingle" @click="showSingleResetModal = false"></button>
            </div>
            <div class="modal-body-custom p-4">
              <p class="small text-secondary mb-3">
                Reset status memilih untuk <strong class="text-dark">{{ studentToReset?.name }}</strong> menjadi <strong>Belum Memilih</strong>?
              </p>
              <div v-if="state.candidates.length > 0" class="mb-2">
                <label class="form-label small fw-bold text-dark">Penyesuaian Suara Paslon (-1 Suara)</label>
                <select v-model="singleResetCandidateId" class="form-select form-select-sm">
                  <option value="">Jangan kurangi suara Paslon</option>
                  <option v-for="cand in state.candidates" :key="cand.id" :value="cand.id">
                    #{{ cand.candidate_number }} - {{ cand.chairman_name }} ({{ cand.votes_count }} suara)
                  </option>
                </select>
                <small class="text-muted d-block mt-1" style="font-size: 0.72rem;">
                  Pilih paslon jika Anda ingin mengurangi 1 suara paslon agar total suara tetap sama dengan jumlah pemilih.
                </small>
              </div>
            </div>
            <div class="modal-footer-custom bg-light">
              <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="isResettingSingle" @click="showSingleResetModal = false">
                Batal
              </button>
              <button type="button" class="btn btn-warning btn-sm fw-bold" :disabled="isResettingSingle" @click="confirmSingleResetVote">
                <span v-if="isResettingSingle" class="spinner-border spinner-border-sm me-1"></span>
                <span>Reset Hak Suara</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  state, 
  electionStats,
  getClassName, 
  addStudent, 
  updateStudent, 
  deleteStudent, 
  resetStudentVote, 
  bulkImportStudents,
  generateVoterCode6Digits,
  bulkUpdateStudentVotingStatus,
  bulkDeleteStudents
} from '../../services/store';
import type { Student } from '../../types';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal.vue';
import ResetDataModal from '../../components/ResetDataModal.vue';
import ImportStudentsModal from '../../components/ImportStudentsModal.vue';
import PrintVoterCardsModal from '../../components/PrintVoterCardsModal.vue';
import BulkMarkVotedModal from '../../components/BulkMarkVotedModal.vue';
import * as XLSX from 'xlsx';

const searchQuery = ref('');
const filterClass = ref('');
const filterStatus = ref('');
const currentPage = ref(1);
const pageSize = 15;

const showModal = ref(false);
const showImportModal = ref(false);
const showPrintModal = ref(false);
const printStudentId = ref<string | undefined>(undefined);
const isEditMode = ref(false);
const currentStudentId = ref<string | null>(null);
const isSaving = ref(false);
const alertMessage = ref<string | null>(null);

// Bulk actions state
const selectedIds = ref<string[]>([]);
const bulkAdjustCandidateId = ref('');
const showBulkMarkVotedModal = ref(false);
const isBulkSaving = ref(false);

const showSingleResetModal = ref(false);
const studentToReset = ref<Student | null>(null);
const singleResetCandidateId = ref('');
const isResettingSingle = ref(false);

const eligibleBulkVoteIds = computed(() => {
  const idSet = new Set(selectedIds.value);
  return state.students.filter(s => idSet.has(s.id) && !s.has_voted).map(s => s.id);
});

const eligibleBulkResetIds = computed(() => {
  const idSet = new Set(selectedIds.value);
  return state.students.filter(s => idSet.has(s.id) && Boolean(s.has_voted)).map(s => s.id);
});

const isAllSelected = computed(() => {
  const currentIds = paginatedStudents.value.map(s => s.id);
  if (currentIds.length === 0) return false;
  return currentIds.every(id => selectedIds.value.includes(id));
});

function toggleSelectAll() {
  const currentIds = paginatedStudents.value.map(s => s.id);
  if (isAllSelected.value) {
    selectedIds.value = selectedIds.value.filter(id => !currentIds.includes(id));
  } else {
    currentIds.forEach(id => {
      if (!selectedIds.value.includes(id)) {
        selectedIds.value.push(id);
      }
    });
  }
}

watch([searchQuery, filterClass, filterStatus, currentPage], () => {
  selectedIds.value = [];
});

async function executeBulkResetVote() {
  if (selectedIds.value.length === 0) return;
  const targets = eligibleBulkResetIds.value;
  if (targets.length === 0) {
    alertMessage.value = 'Tidak ada siswa terpilih yang berstatus Sudah Memilih untuk direset.';
    setTimeout(() => alertMessage.value = null, 4000);
    return;
  }
  const count = targets.length;
  const success = await bulkUpdateStudentVotingStatus(targets, false, bulkAdjustCandidateId.value || null);
  if (success) {
    alertMessage.value = `Berhasil me-reset status memilih ${count} siswa secara massal.`;
    selectedIds.value = [];
    setTimeout(() => alertMessage.value = null, 4000);
  } else {
    alertMessage.value = 'Gagal melakukan reset massal.';
  }
}

function executeBulkSetVoted() {
  if (selectedIds.value.length === 0) return;
  if (eligibleBulkVoteIds.value.length === 0) {
    alertMessage.value = 'Semua siswa yang terpilih sudah berstatus Memilih.';
    setTimeout(() => alertMessage.value = null, 4000);
    return;
  }
  showBulkMarkVotedModal.value = true;
}

async function confirmBulkSetVoted(allocations: Record<string, number>) {
  const targets = eligibleBulkVoteIds.value;
  if (targets.length === 0) return;
  isBulkSaving.value = true;
  const count = targets.length;
  const success = await bulkUpdateStudentVotingStatus(
    targets, 
    true, 
    null, 
    allocations
  );
  isBulkSaving.value = false;
  if (success) {
    alertMessage.value = `Berhasil menandai ${count} siswa telah memilih dengan alokasi suara yang presisi.`;
    selectedIds.value = [];
    showBulkMarkVotedModal.value = false;
    setTimeout(() => alertMessage.value = null, 4000);
  } else {
    alertMessage.value = 'Gagal menandai status memilih secara massal.';
  }
}

async function executeBulkDelete() {
  if (selectedIds.value.length === 0) return;
  const count = selectedIds.value.length;
  if (confirm(`Apakah Anda yakin ingin menghapus ${count} data siswa terpilih?`)) {
    const success = await bulkDeleteStudents(selectedIds.value);
    if (success) {
      alertMessage.value = `Berhasil menghapus ${count} data siswa secara massal.`;
      selectedIds.value = [];
      setTimeout(() => alertMessage.value = null, 4000);
    } else {
      alertMessage.value = 'Gagal menghapus data siswa terpilih.';
    }
  }
}

// Delete modal state
const showDeleteModal = ref(false);
const studentToDelete = ref<Student | null>(null);
const isDeleting = ref(false);

// Reset modal state
const showResetAllModal = ref(false);

const formData = ref({
  name: '',
  class_id: '',
  username: '',
  password: '',
  has_voted: false,
});

const countVoted = computed(() => state.students.filter(s => s.has_voted).length);
const countNotVoted = computed(() => state.students.filter(s => !s.has_voted).length);

const filteredStudents = computed(() => {
  return state.students.filter(s => {
    // Search query
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchUsername = (s.username || '').toLowerCase().includes(q);
      const matchClass = getClassName(s.class_id).toLowerCase().includes(q);
      if (!matchName && !matchUsername && !matchClass) return false;
    }

    // Filter class
    if (filterClass.value && s.class_id !== filterClass.value) {
      return false;
    }

    // Filter status
    if (filterStatus.value === 'voted' && !s.has_voted) return false;
    if (filterStatus.value === 'not_voted' && s.has_voted) return false;

    return true;
  });
});

const totalPages = computed(() => {
  return Math.ceil(filteredStudents.value.length / pageSize) || 1;
});

const paginatedStudents = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredStudents.value.slice(start, start + pageSize);
});

function handleNameInput() {
  if (!isEditMode.value && (!formData.value.username || !formData.value.password)) {
    const code = generateVoterCode6Digits();
    formData.value.username = code;
    formData.value.password = code;
  }
}

function generateCredentials() {
  const code = generateVoterCode6Digits();
  formData.value.username = code;
  formData.value.password = code;
}

function generateOnlyUsername() {
  generateCredentials();
}

function generateOnlyPassword() {
  generateCredentials();
}

function openAddModal() {
  isEditMode.value = false;
  currentStudentId.value = null;
  const code = generateVoterCode6Digits();
  formData.value = {
    name: '',
    class_id: state.classes[0]?.id || '',
    username: code,
    password: code,
    has_voted: false,
  };
  showModal.value = true;
}

function openEditModal(student: Student) {
  isEditMode.value = true;
  currentStudentId.value = student.id;
  const fallback = generateVoterCode6Digits();
  const uname = student.username || fallback;
  formData.value = {
    name: student.name,
    class_id: student.class_id || state.classes[0]?.id || '',
    username: uname,
    password: student.password || (/^\d{6}$/.test(uname) ? uname : fallback),
    has_voted: Boolean(student.has_voted),
  };
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

async function handleSaveStudent() {
  if (!formData.value.name || !formData.value.class_id || !formData.value.username || !formData.value.password) {
    alertMessage.value = 'Mohon lengkapi Nama, Kelas, Username, dan Password siswa.';
    return;
  }

  isSaving.value = true;
  try {
    if (isEditMode.value && currentStudentId.value) {
      await updateStudent(currentStudentId.value, {
        name: formData.value.name.trim(),
        class_id: formData.value.class_id,
        username: formData.value.username.trim(),
        password: formData.value.password.trim(),
      });
      alertMessage.value = `Data siswa "${formData.value.name}" berhasil diperbarui`;
    } else {
      await addStudent({
        name: formData.value.name.trim(),
        class_id: formData.value.class_id,
        username: formData.value.username.trim(),
        password: formData.value.password.trim(),
      });
      alertMessage.value = `Siswa "${formData.value.name}" berhasil ditambahkan ke DPT`;
    }
    closeModal();
    setTimeout(() => (alertMessage.value = null), 3500);
  } catch (err: any) {
    alertMessage.value = 'Gagal menyimpan data siswa: ' + err?.message;
  } finally {
    isSaving.value = false;
  }
}

function promptDeleteStudent(student: Student) {
  studentToDelete.value = student;
  showDeleteModal.value = true;
}

async function executeDeleteStudent() {
  if (!studentToDelete.value) return;

  isDeleting.value = true;
  try {
    const name = studentToDelete.value.name;
    await deleteStudent(studentToDelete.value.id);
    showDeleteModal.value = false;
    alertMessage.value = `Data siswa "${name}" berhasil dihapus`;
    setTimeout(() => (alertMessage.value = null), 3500);
  } catch (err: any) {
    alertMessage.value = 'Gagal menghapus siswa: ' + err?.message;
  } finally {
    isDeleting.value = false;
    studentToDelete.value = null;
  }
}

function promptResetSingleVote(student: Student) {
  studentToReset.value = student;
  singleResetCandidateId.value = '';
  showSingleResetModal.value = true;
}

async function confirmSingleResetVote() {
  if (!studentToReset.value) return;
  isResettingSingle.value = true;
  try {
    const target = studentToReset.value;
    await resetStudentVote(target.id, singleResetCandidateId.value || null);
    showSingleResetModal.value = false;
    alertMessage.value = `Hak suara siswa "${target.name}" telah direset menjadi Belum Memilih`;
    setTimeout(() => (alertMessage.value = null), 3500);
  } finally {
    isResettingSingle.value = false;
    studentToReset.value = null;
  }
}

function handleResetSuccess(msg: string) {
  alertMessage.value = msg;
  setTimeout(() => (alertMessage.value = null), 4000);
}

// Export to Excel
function exportToExcel() {
  const dataToExport = filteredStudents.value.map((s, idx) => ({
    No: idx + 1,
    'Nama Lengkap': s.name,
    Kelas: getClassName(s.class_id),
    Username: s.username,
    Password: s.password,
    'Status Memilih': s.has_voted ? 'Sudah Memilih' : 'Belum Memilih',
    'Waktu Memilih': s.voted_at ? new Date(s.voted_at).toLocaleString('id-ID') : '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daftar Pemilih Tetap');
  XLSX.writeFile(workbook, `DPT_OSIS_${state.settings.school_name.replace(/\s+/g, '_')}_${Date.now()}.xlsx`);
}

// Open Print Cards Modal
function openPrintModal(studentId?: string) {
  printStudentId.value = studentId;
  showPrintModal.value = true;
}

function closePrintModal() {
  showPrintModal.value = false;
  printStudentId.value = undefined;
}

function handleImportSuccess(count: number) {
  alertMessage.value = `Berhasil mengimpor ${count} data siswa pemilih ke dalam sistem.`;
  setTimeout(() => (alertMessage.value = null), 4000);
}

// Print single student card via modal preview or direct
function printSingleStudent(student: Student) {
  openPrintModal(student.id);
}
</script>
