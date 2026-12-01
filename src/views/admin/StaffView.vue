<template>
  <div class="animate-fade-in">
    
    <!-- Top Alert Message -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show d-flex align-items-center gap-2 mb-4 py-2 px-3 shadow-xs">
      <i class="bi bi-check-circle-fill text-success fs-5"></i>
      <span class="small fw-semibold flex-grow-1">{{ alertMessage }}</span>
      <button type="button" class="btn-close p-2" @click="alertMessage = null"></button>
    </div>

    <!-- Header Title & Action Buttons -->
    <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div>
        <h4 class="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
          <i class="bi bi-person-workspace text-primary"></i>
          <span>Data Pemilih Guru / Warga Sekolah</span>
        </h4>
        <p class="text-secondary small mb-1">
          Kelola hak pilih Kepala Sekolah, Guru, Petugas Kebersihan, dan Staf Warga Sekolah SMAN 3 Tumijajar
        </p>
        <div class="d-flex align-items-center gap-2 mt-1">
          <span class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2.5 py-1 small">
            <i class="bi bi-person-badge-fill me-1"></i>DPT Guru &amp; Warga: <strong>{{ totalStaff }}</strong> Pemilih
          </span>
          <span class="text-muted small">&bull;</span>
          <span class="badge bg-light text-dark border rounded-pill px-2.5 py-1 small">
            Total DPT Pemilihan: <strong>{{ electionStats.totalDPT }}</strong> ({{ electionStats.totalStudentsOnly }} Siswa + {{ electionStats.totalStaff }} Guru &amp; Warga)
          </span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="d-flex flex-wrap align-items-center gap-2">
        
        <!-- Cetak Kartu Pemilih -->
        <button 
          type="button" 
          class="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="openPrintModal()"
          title="Buka Pratinjau Cetak Kartu Login Pemilih Guru/Staf"
        >
          <i class="bi bi-printer-fill text-primary"></i>
          <span>Cetak Kartu Pemilih</span>
        </button>

        <!-- Impor Data Pemilih (Excel) -->
        <button 
          type="button" 
          class="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="showImportModal = true"
          title="Impor Data Guru/Staf via File Excel (.xlsx / .xls / .csv)"
        >
          <i class="bi bi-file-earmark-arrow-up-fill text-success"></i>
          <span>Impor Data Pemilih</span>
        </button>

        <!-- Ekspor Data Pemilih -->
        <button 
          type="button" 
          class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="exportStaffExcel"
          title="Ekspor seluruh Data Pemilih Guru/Staf ke File Excel"
        >
          <i class="bi bi-file-earmark-arrow-down-fill"></i>
          <span>Ekspor Data Pemilih</span>
        </button>

        <!-- Tambah Guru/Warga Sekolah Baru -->
        <button 
          type="button" 
          class="btn btn-primary btn-sm d-flex align-items-center gap-1 shadow-sm btn-bounce"
          @click="openAddModal"
        >
          <i class="bi bi-person-plus-fill"></i>
          <span class="fw-bold">Tambah Guru/Warga Sekolah</span>
        </button>

      </div>
    </div>

    <!-- Summary Stats Cards -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-primary border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Total Guru &amp; Warga Sekolah</span>
              <h3 class="fw-bold text-dark mb-0 mt-1">{{ totalStaff }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-primary bg-opacity-10 text-primary">
              <i class="bi bi-person-workspace fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-success border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Sudah Memilih</span>
              <h3 class="fw-bold text-success mb-0 mt-1">{{ votedStaffCount }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-success bg-opacity-10 text-success">
              <i class="bi bi-check-circle-fill fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-warning border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Belum Memilih</span>
              <h3 class="fw-bold text-warning mb-0 mt-1">{{ notVotedStaffCount }}</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-warning bg-opacity-10 text-warning">
              <i class="bi bi-clock-history fs-4"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-3">
        <div class="card border-0 shadow-xs rounded-3 p-3 bg-white border-start border-info border-4 h-100">
          <div class="d-flex align-items-center justify-content-between">
            <div>
              <span class="text-uppercase text-muted fw-bold" style="font-size: 0.68rem; letter-spacing: 0.5px;">Partisipasi Suara</span>
              <h3 class="fw-bold text-info mb-0 mt-1">{{ participationRate }}%</h3>
            </div>
            <div class="p-2.5 rounded-circle bg-info bg-opacity-10 text-info">
              <i class="bi bi-pie-chart-fill fs-4"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Search & Filter Controls -->
    <div class="card border-0 shadow-xs rounded-3 p-3 mb-4 bg-white">
      <div class="row g-2 align-items-center justify-content-between">
        
        <!-- Filter Jabatan & Status -->
        <div class="col-12 col-md-8">
          <div class="d-flex flex-wrap align-items-center gap-2">
            
            <!-- Filter Jabatan -->
            <div class="d-flex align-items-center gap-1.5">
              <label class="small text-muted fw-semibold mb-0" style="font-size: 0.78rem;">Jabatan:</label>
              <select v-model="filterRole" class="form-select form-select-sm" style="min-width: 160px;">
                <option value="">Semua Jabatan</option>
                <option value="Kepala Sekolah">Kepala Sekolah</option>
                <option value="Guru">Guru</option>
                <option value="Petugas Kebersihan">Petugas Kebersihan</option>
                <option value="Staf Tata Usaha">Staf Tata Usaha</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <!-- Filter Status Memilih -->
            <div class="d-flex align-items-center gap-1.5">
              <label class="small text-muted fw-semibold mb-0" style="font-size: 0.78rem;">Status Suara:</label>
              <select v-model="filterStatus" class="form-select form-select-sm" style="min-width: 140px;">
                <option value="">Semua Status</option>
                <option value="voted">Sudah Memilih</option>
                <option value="not_voted">Belum Memilih</option>
              </select>
            </div>

            <!-- Reset Filter -->
            <button 
              v-if="filterRole || filterStatus || searchQuery"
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
              placeholder="Cari nama, jabatan, username..."
            />
          </div>
        </div>

      </div>
    </div>

    <!-- Main Table Card -->
    <div class="card border-0 shadow-xs rounded-3 overflow-hidden bg-white">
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
            Terpilih <strong class="text-primary">{{ selectedIds.length }}</strong> Guru/Staf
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
            <span>Hapus Guru/Staf</span>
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
        <table class="table table-hover align-middle mb-0 text-nowrap">
          <thead class="table-light border-bottom">
            <tr class="text-uppercase text-secondary" style="font-size: 0.72rem; letter-spacing: 0.5px;">
              <th scope="col" style="width: 40px;" class="text-center">
                <input 
                  type="checkbox" 
                  class="form-check-input cursor-pointer" 
                  :checked="isAllSelected" 
                  @change="toggleSelectAll" 
                />
              </th>
              <th style="width: 45px;" class="text-center">No</th>
              <th>Nama Lengkap</th>
              <th>Jabatan</th>
              <th>Username</th>
              <th>Password</th>
              <th class="text-center">Status Suara</th>
              <th style="width: 120px;" class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="paginatedStaff.length === 0">
              <td colspan="8" class="text-center py-5 text-muted">
                <i class="bi bi-person-workspace display-6 d-block mb-2 text-opacity-50"></i>
                <span class="fw-semibold">Tidak ada data pemilih Guru / Warga Sekolah yang ditemukan</span>
                <small class="d-block mt-1">Coba sesuaikan kata kunci pencarian atau tambah data baru.</small>
              </td>
            </tr>

            <tr v-for="(staff, index) in paginatedStaff" :key="staff.id" class="transition-all">
              <!-- Checkbox -->
              <td class="text-center">
                <input 
                  type="checkbox" 
                  class="form-check-input cursor-pointer" 
                  :value="staff.id" 
                  v-model="selectedIds" 
                />
              </td>

              <!-- No -->
              <td class="text-center text-muted fw-semibold small">
                {{ (currentPage - 1) * pageSize + index + 1 }}
              </td>

              <!-- Nama Lengkap -->
              <td>
                <div class="d-flex align-items-center gap-2.5">
                  <div class="rounded-circle bg-primary bg-opacity-10 text-primary p-2 d-flex align-items-center justify-content-center fw-bold" style="width: 36px; height: 36px; font-size: 0.85rem;">
                    {{ getInitials(staff.name) }}
                  </div>
                  <div>
                    <span class="fw-bold text-dark d-block leading-tight">{{ staff.name }}</span>
                    <small class="text-muted" style="font-size: 0.7rem;">ID: {{ staff.id }}</small>
                  </div>
                </div>
              </td>

              <!-- Jabatan -->
              <td>
                <span class="badge px-2.5 py-1.5 rounded-pill fw-semibold border" :class="getRoleBadgeClass(staff.role_title)">
                  <i class="bi bi-person-vcard me-1"></i> {{ staff.role_title }}
                </span>
              </td>

              <!-- Username -->
              <td>
                <span class="font-monospace text-primary fw-bold small bg-primary bg-opacity-10 px-2 py-1 rounded">
                  {{ staff.username }}
                </span>
              </td>

              <!-- Password -->
              <td>
                <span class="font-monospace text-secondary fw-semibold small bg-light px-2 py-1 rounded border">
                  {{ staff.password || staff.username || '-' }}
                </span>
              </td>

              <!-- Status Suara -->
              <td class="text-center">
                <span v-if="staff.has_voted" class="badge bg-success bg-opacity-10 text-success border border-success px-2.5 py-1 rounded-pill small">
                  <i class="bi bi-check-circle-fill me-1"></i> Sudah Memilih
                </span>
                <span v-else class="badge bg-warning bg-opacity-25 text-dark border border-warning border-opacity-50 px-2.5 py-1 rounded-pill small">
                  <i class="bi bi-clock-history me-1"></i> Belum Memilih
                </span>
              </td>

              <!-- Aksi -->
              <td class="text-center">
                <div class="d-inline-flex align-items-center gap-1">
                  <!-- Edit Button -->
                  <button 
                    type="button" 
                    class="btn btn-sm btn-outline-primary p-1.5 rounded-2"
                    @click="openEditModal(staff)"
                    title="Edit Data Guru/Staf"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>

                  <!-- Cetak Kartu Individual -->
                  <button 
                    type="button" 
                    class="btn btn-sm btn-outline-info p-1.5 rounded-2"
                    @click="openPrintModal(staff.id)"
                    title="Cetak Kartu Login"
                  >
                    <i class="bi bi-printer-fill"></i>
                  </button>

                  <!-- Reset Vote Button -->
                  <button 
                    v-if="staff.has_voted"
                    type="button" 
                    class="btn btn-sm btn-outline-warning p-1.5 rounded-2"
                    @click="promptResetStaffVote(staff)"
                    title="Reset Status Memilih Guru/Staf"
                  >
                    <i class="bi bi-arrow-counterclockwise"></i>
                  </button>

                  <!-- Delete Button -->
                  <button 
                    type="button" 
                    class="btn btn-sm btn-outline-danger p-1.5 rounded-2"
                    @click="confirmDelete(staff)"
                    title="Hapus Data"
                  >
                    <i class="bi bi-trash-fill"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div v-if="totalPages > 1" class="card-footer bg-white py-3 px-4 d-flex align-items-center justify-content-between border-top">
        <small class="text-muted">
          Menampilkan {{ (currentPage - 1) * pageSize + 1 }} - {{ Math.min(currentPage * pageSize, filteredStaff.length) }} dari {{ filteredStaff.length }} Guru/Staf
        </small>

        <ul class="pagination pagination-sm mb-0 gap-1">
          <li class="page-item" :class="{ 'disabled': currentPage === 1 }">
            <button class="page-link rounded" @click="currentPage--" aria-label="Sebelumnya">&laquo;</button>
          </li>
          <li 
            v-for="p in totalPages" 
            :key="p" 
            class="page-item" 
            :class="{ 'active': currentPage === p }"
          >
            <button class="page-link rounded" @click="currentPage = p">{{ p }}</button>
          </li>
          <li class="page-item" :class="{ 'disabled': currentPage === totalPages }">
            <button class="page-link rounded" @click="currentPage++" aria-label="Selanjutnya">&raquo;</button>
          </li>
        </ul>
      </div>
    </div>

    <!-- ==================================================== -->
    <!-- MODAL: ADD / EDIT GURU & WARGA SEKOLAH -->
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
                  <i :class="isEditMode ? 'bi bi-pencil-square text-primary' : 'bi bi-person-workspace text-primary'" class="fs-5"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-white">
                    {{ isEditMode ? 'Edit Data Guru / Warga Sekolah' : 'Tambah Guru / Warga Sekolah Baru' }}
                  </h6>
                  <small class="text-white-50" style="font-size: 0.74rem;">Kelola Hak Pilih Guru, Staf, &amp; Warga Sekolah</small>
                </div>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="closeModal" aria-label="Tutup"></button>
            </div>

            <!-- Form -->
            <form @submit.prevent="handleSaveStaff" class="d-flex flex-column flex-grow-1 overflow-hidden m-0">
              <div class="modal-body-custom p-4">
                
                <!-- 1. Nama Lengkap -->
                <div class="mb-3">
                  <label for="staffName" class="form-label fw-bold text-dark small">
                    Nama Lengkap <span class="text-danger">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="staffName" 
                    v-model="formData.name" 
                    class="form-control" 
                    placeholder="Contoh: Drs. H. M. Supriyadi, M.Pd."
                    required
                  />
                  <small class="text-muted" style="font-size: 0.72rem;">Sertakan gelar akademik lengkap jika ada.</small>
                </div>

                <!-- 2. Jabatan / Posisi -->
                <div class="mb-3">
                  <label for="staffRole" class="form-label fw-bold text-dark small">
                    Jabatan / Posisi <span class="text-danger">*</span>
                  </label>
                  <select 
                    id="staffRole" 
                    v-model="formData.role_category" 
                    class="form-select"
                    required
                  >
                    <option value="Kepala Sekolah">Kepala Sekolah</option>
                    <option value="Guru">Guru</option>
                    <option value="Petugas Kebersihan">Petugas Kebersihan</option>
                    <option value="Lainnya">Lainnya (Tuliskan Sendiri)</option>
                  </select>
                </div>

                <!-- Custom Role Input (If "Lainnya" is selected) -->
                <div v-if="formData.role_category === 'Lainnya'" class="mb-3 animate-fade-in">
                  <label for="customRole" class="form-label fw-bold text-dark small">
                    Tuliskan Jabatan / Posisi Spesifik <span class="text-danger">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="customRole" 
                    v-model="formData.custom_role" 
                    class="form-control" 
                    placeholder="Contoh: Wakil Kepala Sekolah, Staf TU, Satpam, dll"
                    required
                  />
                </div>

                <!-- 3. Username -->
                <div class="mb-3">
                  <label for="staffUsername" class="form-label fw-bold text-dark small d-flex align-items-center justify-content-between">
                    <span>Username Login <span class="text-danger">*</span></span>
                    <button 
                      type="button" 
                      class="btn btn-link btn-sm p-0 text-primary text-decoration-none" 
                      style="font-size: 0.72rem;"
                      @click="autoGenerateUsername"
                    >
                      <i class="bi bi-magic me-1"></i> Acak 6 Digit (Sama)
                    </button>
                  </label>
                  <input 
                    type="text" 
                    id="staffUsername" 
                    v-model="formData.username" 
                    class="form-control font-monospace fw-bold text-primary" 
                    placeholder="Contoh: 482910"
                    required
                  />
                  <small class="text-muted" style="font-size: 0.72rem;">Username &amp; password otomatis dibuat sama (6 digit angka).</small>
                </div>

                <!-- 4. Password -->
                <div class="mb-3">
                  <label for="staffPassword" class="form-label fw-bold text-dark small d-flex align-items-center justify-content-between">
                    <span>Password <span class="text-danger">*</span></span>
                    <button 
                      type="button" 
                      class="btn btn-link btn-sm p-0 text-primary text-decoration-none" 
                      style="font-size: 0.72rem;"
                      @click="autoGeneratePassword"
                    >
                      <i class="bi bi-shuffle me-1"></i> Acak 6 Digit (Sama)
                    </button>
                  </label>
                  <input 
                    type="text" 
                    id="staffPassword" 
                    v-model="formData.password" 
                    class="form-control font-monospace fw-bold text-primary" 
                    placeholder="Contoh: 482910"
                    required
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
                  <span>{{ isEditMode ? 'Simpan Perubahan' : 'Tambah Guru/Staf' }}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </Teleport>

    <!-- Import Staff Modal -->
    <ImportStaffModal
      :show="showImportModal"
      @close="showImportModal = false"
      @success="handleImportSuccess"
    />

    <!-- Print Voter Cards Modal -->
    <PrintVoterCardsModal
      :show="showPrintModal"
      :pre-selected-student-id="printStaffId"
      @close="closePrintModal"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :show="showDeleteModal"
      :title="'Hapus Data Guru / Warga Sekolah'"
      :item-name="staffToDelete?.name || ''"
      :is-deleting="isDeleting"
      @confirm="executeDelete"
      @cancel="showDeleteModal = false"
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

    <!-- Single Staff Vote Reset Modal -->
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
                <i class="bi bi-arrow-counterclockwise me-1.5"></i>Reset Hak Suara Guru / Staf
              </h6>
              <button type="button" class="btn-close" :disabled="isResettingSingle" @click="showSingleResetModal = false"></button>
            </div>
            <div class="modal-body-custom p-4">
              <p class="small text-secondary mb-3">
                Reset status memilih untuk <strong class="text-dark">{{ staffToReset?.name }}</strong> menjadi <strong>Belum Memilih</strong>?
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
  addStaff, 
  updateStaff, 
  deleteStaff, 
  resetStaffVote,
  generateVoterCode6Digits,
  bulkUpdateStaffVotingStatus,
  bulkDeleteStaff
} from '../../services/store';
import type { StaffMember } from '../../types';
import ImportStaffModal from '../../components/ImportStaffModal.vue';
import PrintVoterCardsModal from '../../components/PrintVoterCardsModal.vue';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal.vue';
import BulkMarkVotedModal from '../../components/BulkMarkVotedModal.vue';
import * as XLSX from 'xlsx';

const searchQuery = ref('');
const filterRole = ref('');
const filterStatus = ref('');
const alertMessage = ref<string | null>(null);

const currentPage = ref(1);
const pageSize = 15;

const showModal = ref(false);
const showImportModal = ref(false);
const showPrintModal = ref(false);
const showDeleteModal = ref(false);

const printStaffId = ref<string | undefined>(undefined);
const isEditMode = ref(false);
const currentStaffId = ref<string | null>(null);
const isSaving = ref(false);
const isDeleting = ref(false);
const staffToDelete = ref<StaffMember | null>(null);

// Bulk actions state
const selectedIds = ref<string[]>([]);
const bulkAdjustCandidateId = ref('');
const showBulkMarkVotedModal = ref(false);
const isBulkSaving = ref(false);

const showSingleResetModal = ref(false);
const staffToReset = ref<StaffMember | null>(null);
const singleResetCandidateId = ref('');
const isResettingSingle = ref(false);

const eligibleBulkVoteIds = computed(() => {
  const idSet = new Set(selectedIds.value);
  return state.staff.filter(st => idSet.has(st.id) && !st.has_voted).map(st => st.id);
});

const eligibleBulkResetIds = computed(() => {
  const idSet = new Set(selectedIds.value);
  return state.staff.filter(st => idSet.has(st.id) && Boolean(st.has_voted)).map(st => st.id);
});

const isAllSelected = computed(() => {
  const currentIds = paginatedStaff.value.map(s => s.id);
  if (currentIds.length === 0) return false;
  return currentIds.every(id => selectedIds.value.includes(id));
});

function toggleSelectAll() {
  const currentIds = paginatedStaff.value.map(s => s.id);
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

watch([searchQuery, filterRole, filterStatus, currentPage], () => {
  selectedIds.value = [];
});

async function executeBulkResetVote() {
  if (selectedIds.value.length === 0) return;
  const targets = eligibleBulkResetIds.value;
  if (targets.length === 0) {
    alertMessage.value = 'Tidak ada Guru/Staf terpilih yang berstatus Sudah Memilih untuk direset.';
    setTimeout(() => alertMessage.value = null, 4000);
    return;
  }
  const count = targets.length;
  const success = await bulkUpdateStaffVotingStatus(targets, false, bulkAdjustCandidateId.value || null);
  if (success) {
    alertMessage.value = `Berhasil me-reset status memilih ${count} Guru/Staf secara massal.`;
    selectedIds.value = [];
    setTimeout(() => alertMessage.value = null, 4000);
  } else {
    alertMessage.value = 'Gagal melakukan reset massal.';
  }
}

function executeBulkSetVoted() {
  if (selectedIds.value.length === 0) return;
  if (eligibleBulkVoteIds.value.length === 0) {
    alertMessage.value = 'Semua Guru/Staf yang terpilih sudah berstatus Memilih.';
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
  const success = await bulkUpdateStaffVotingStatus(
    targets, 
    true, 
    null, 
    allocations
  );
  isBulkSaving.value = false;
  if (success) {
    alertMessage.value = `Berhasil menandai ${count} Guru/Staf telah memilih dengan alokasi suara yang presisi.`;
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
  if (confirm(`Apakah Anda yakin ingin menghapus ${count} data Guru/Staf terpilih?`)) {
    const success = await bulkDeleteStaff(selectedIds.value);
    if (success) {
      alertMessage.value = `Berhasil menghapus ${count} data Guru/Staf secara massal.`;
      selectedIds.value = [];
      setTimeout(() => alertMessage.value = null, 4000);
    } else {
      alertMessage.value = 'Gagal menghapus data Guru/Staf terpilih.';
    }
  }
}

// Form state
const formData = ref({
  name: '',
  role_category: 'Guru',
  custom_role: '',
  username: '',
  password: '',
});

// Computed Stats
const totalStaff = computed(() => electionStats.value.totalStaff);
const votedStaffCount = computed(() => electionStats.value.totalVotedStaff);
const notVotedStaffCount = computed(() => electionStats.value.totalNotVotedStaff);
const participationRate = computed(() => electionStats.value.staffTurnoutPercentage);

// Filtered Staff List
const filteredStaff = computed(() => {
  let list = [...state.staff];

  if (filterRole.value) {
    if (filterRole.value === 'Lainnya') {
      const standardRoles = ['kepala sekolah', 'guru', 'petugas kebersihan'];
      list = list.filter(s => !standardRoles.includes(s.role_title.toLowerCase()));
    } else {
      list = list.filter(s => s.role_title.toLowerCase() === filterRole.value.toLowerCase());
    }
  }

  if (filterStatus.value === 'voted') {
    list = list.filter(s => s.has_voted);
  } else if (filterStatus.value === 'not_voted') {
    list = list.filter(s => !s.has_voted);
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase();
    list = list.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.role_title.toLowerCase().includes(q) ||
      (s.username && s.username.toLowerCase().includes(q))
    );
  }

  return list;
});

const totalPages = computed(() => Math.ceil(filteredStaff.value.length / pageSize) || 1);

const paginatedStaff = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredStaff.value.slice(start, start + pageSize);
});

function resetFilters() {
  filterRole.value = '';
  filterStatus.value = '';
  searchQuery.value = '';
  currentPage.value = 1;
}

function getInitials(name: string): string {
  if (!name) return 'GS';
  const clean = name.replace(/^(drs|dr|h|hj|s\.pd|m\.pd|s\.kom|s\.ap|\.)/gi, '').trim();
  const parts = clean.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0]?.slice(0, 2).toUpperCase() || 'GS';
}

function getRoleBadgeClass(role: string): string {
  const r = (role || '').toLowerCase();
  if (r.includes('kepala sekolah')) return 'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25 fw-bold';
  if (r.includes('guru')) return 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-25 fw-bold';
  if (r.includes('kebersihan')) return 'bg-warning bg-opacity-25 text-dark border-warning border-opacity-50 fw-bold';
  return 'bg-success bg-opacity-10 text-success border-success border-opacity-25 fw-bold';
}

function openAddModal() {
  isEditMode.value = false;
  currentStaffId.value = null;
  const code = generateVoterCode6Digits();
  formData.value = {
    name: '',
    role_category: 'Guru',
    custom_role: '',
    username: code,
    password: code,
  };
  showModal.value = true;
}

function openEditModal(staff: StaffMember) {
  isEditMode.value = true;
  currentStaffId.value = staff.id;

  const standardRoles = ['Kepala Sekolah', 'Guru', 'Petugas Kebersihan'];
  const isStandard = standardRoles.includes(staff.role_title);
  const fallback = generateVoterCode6Digits();
  const uname = staff.username || fallback;

  formData.value = {
    name: staff.name,
    role_category: isStandard ? staff.role_title : 'Lainnya',
    custom_role: isStandard ? '' : staff.role_title,
    username: uname,
    password: staff.password || (/^\d{6}$/.test(uname) ? uname : fallback),
  };
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

function autoGenerateUsername() {
  const code = generateVoterCode6Digits();
  formData.value.username = code;
  formData.value.password = code;
}

function autoGeneratePassword() {
  const code = generateVoterCode6Digits();
  formData.value.username = code;
  formData.value.password = code;
}

async function handleSaveStaff() {
  if (!formData.value.name.trim()) return;

  const finalRole = formData.value.role_category === 'Lainnya' 
    ? (formData.value.custom_role.trim() || 'Warga Sekolah')
    : formData.value.role_category;

  if (!formData.value.username) autoGenerateUsername();
  if (!formData.value.password) autoGeneratePassword();

  isSaving.value = true;

  try {
    if (isEditMode.value && currentStaffId.value) {
      await updateStaff(
        currentStaffId.value,
        formData.value.name,
        finalRole,
        formData.value.username,
        formData.value.password
      );
      alertMessage.value = `Berhasil memperbarui data ${formData.value.name}`;
    } else {
      await addStaff(
        formData.value.name,
        finalRole,
        formData.value.username,
        formData.value.password
      );
      alertMessage.value = `Berhasil menambahkan Guru/Staf baru: ${formData.value.name}`;
    }

    setTimeout(() => (alertMessage.value = null), 4000);
    closeModal();
  } catch (err: any) {
    alertMessage.value = `Gagal menyimpan data: ${err?.message}`;
  } finally {
    isSaving.value = false;
  }
}

function confirmDelete(staff: StaffMember) {
  staffToDelete.value = staff;
  showDeleteModal.value = true;
}

async function executeDelete() {
  if (!staffToDelete.value) return;
  isDeleting.value = true;

  try {
    await deleteStaff(staffToDelete.value.id);
    alertMessage.value = `Data ${staffToDelete.value.name} telah berhasil dihapus.`;
    setTimeout(() => (alertMessage.value = null), 4000);
  } catch (err: any) {
    alertMessage.value = `Gagal menghapus data: ${err?.message}`;
  } finally {
    isDeleting.value = false;
    showDeleteModal.value = false;
    staffToDelete.value = null;
  }
}

function promptResetStaffVote(staff: StaffMember) {
  staffToReset.value = staff;
  singleResetCandidateId.value = '';
  showSingleResetModal.value = true;
}

async function confirmSingleResetVote() {
  if (!staffToReset.value) return;
  isResettingSingle.value = true;
  try {
    const target = staffToReset.value;
    await resetStaffVote(target.id, singleResetCandidateId.value || null);
    showSingleResetModal.value = false;
    alertMessage.value = `Hak suara Guru/Staf "${target.name}" telah berhasil direset menjadi Belum Memilih.`;
    setTimeout(() => (alertMessage.value = null), 3500);
  } finally {
    isResettingSingle.value = false;
    staffToReset.value = null;
  }
}

function openPrintModal(staffId?: string) {
  printStaffId.value = staffId;
  showPrintModal.value = true;
}

function closePrintModal() {
  showPrintModal.value = false;
  printStaffId.value = undefined;
}

function handleImportSuccess(count: number) {
  alertMessage.value = `Berhasil mengimpor ${count} data Guru / Warga Sekolah ke dalam sistem.`;
  setTimeout(() => (alertMessage.value = null), 4000);
}

function exportStaffExcel() {
  if (state.staff.length === 0) return;

  const exportData = state.staff.map((st, idx) => ({
    'No': idx + 1,
    'Nama Lengkap': st.name,
    'Jabatan': st.role_title,
    'Username': st.username,
    'Password': st.password || st.username || '-',
    'Status Suara': st.has_voted ? 'Sudah Memilih' : 'Belum Memilih',
    'Waktu Memilih': st.voted_at ? new Date(st.voted_at).toLocaleString('id-ID') : '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Guru Warga Sekolah');
  XLSX.writeFile(workbook, `DPT_Guru_Warga_Sekolah_${state.settings.school_name.replace(/\s+/g, '_')}_${Date.now()}.xlsx`);
}
</script>

<style scoped>
.transition-all {
  transition: all 0.2s ease-in-out;
}
.shadow-xs {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style>
