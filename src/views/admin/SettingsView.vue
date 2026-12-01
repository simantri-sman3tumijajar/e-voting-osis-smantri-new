<template>
  <div class="animate-fade-in">
    
    <!-- Page Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold text-dark mb-1">Pengaturan Aplikasi eOSIS</h3>
        <p class="text-secondary mb-0">Atur identitas sekolah, periode pemilihan, status voting, dan keamanan akun administrator</p>
      </div>
    </div>

    <!-- Alert Notifications -->
    <div v-if="successMsg" class="alert alert-success alert-dismissible fade show border-0 shadow-sm" style="white-space: pre-line;" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i> {{ successMsg }}
      <button type="button" class="btn-close" @click="successMsg = null"></button>
    </div>

    <div v-if="errorMsg" class="alert alert-danger alert-dismissible fade show border-0 shadow-sm" role="alert">
      <i class="bi bi-x-circle-fill me-2"></i> {{ errorMsg }}
      <button type="button" class="btn-close" @click="errorMsg = null"></button>
    </div>

    <div class="row g-4">
      
      <!-- 1. Identitas Sekolah & Pemilihan Card -->
      <div class="col-12 col-lg-7">
        <div class="card border-0 shadow-sm rounded-4 bg-white mb-4">
          <div class="card-header bg-white border-bottom py-3">
            <h5 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-building-gear text-primary"></i>
              Identitas Sekolah &amp; Pemilihan
            </h5>
          </div>

          <form @submit.prevent="handleSaveGeneralSettings">
            <div class="card-body p-4">
              
              <!-- Nama Sekolah -->
              <div class="mb-3">
                <label for="schoolName" class="form-label fw-bold text-dark small">
                  Nama Sekolah <span class="text-danger">*</span>
                </label>
                <input 
                  type="text" 
                  id="schoolName" 
                  v-model="formSettings.school_name" 
                  class="form-control" 
                  placeholder="Contoh: SMA Negeri 1 Indonesia" 
                  required
                />
              </div>

              <!-- Periode & Status Pemilihan -->
              <div class="row g-3 mb-3">
                <div class="col-12 col-sm-6">
                  <label for="electionPeriod" class="form-label fw-bold text-dark small">
                    Periode Pemilihan <span class="text-danger">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="electionPeriod" 
                    v-model="formSettings.election_period" 
                    class="form-control" 
                    placeholder="Contoh: 2025/2026" 
                    required
                  />
                </div>

                <div class="col-12">
                  <label class="form-label fw-bold text-dark small d-flex align-items-center justify-content-between mb-2">
                    <span><i class="bi bi-toggles text-primary me-1"></i> Kontrol Status Pemilihan Saat Ini <span class="text-danger">*</span></span>
                    <span class="badge" :class="{
                      'bg-success text-white': formSettings.voting_status === 'open',
                      'bg-primary text-white': formSettings.voting_status === 'upcoming',
                      'bg-warning text-dark border border-dark': formSettings.voting_status === 'paused',
                      'bg-secondary text-white': formSettings.voting_status === 'closed',
                    }">
                      Aktif: {{ formSettings.voting_status.toUpperCase() }}
                    </span>
                  </label>

                  <!-- 4 Interactive High-Contrast Status Option Buttons (White Font & Icons when Active) -->
                  <div class="row g-2 mb-2">
                    <!-- 1. Belum Dibuka -->
                    <div class="col-6 col-md-3">
                      <div 
                        class="p-2.5 rounded-3 border text-start cursor-pointer transition-all h-100 d-flex flex-column justify-content-between shadow-sm"
                        :style="formSettings.voting_status === 'upcoming' 
                          ? { backgroundColor: '#0284c7', borderColor: '#0284c7', color: '#ffffff' } 
                          : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#1e293b' }"
                        @click="formSettings.voting_status = 'upcoming'"
                      >
                        <div class="d-flex align-items-center gap-2.5 mb-1.5">
                          <div 
                            class="rounded-circle d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" 
                            :style="{ width: '20px', height: '20px', backgroundColor: formSettings.voting_status === 'upcoming' ? 'rgba(255, 255, 255, 0.25)' : '#0284c7', color: '#ffffff' }"
                          >
                            <i class="bi bi-clock-history text-white" style="font-size: 10px;"></i>
                          </div>
                          <span class="fw-bold small" :class="formSettings.voting_status === 'upcoming' ? 'text-white' : 'text-dark'">Belum Buka</span>
                        </div>
                        <small :class="formSettings.voting_status === 'upcoming' ? 'text-white text-opacity-90' : 'text-muted'" class="d-block" style="font-size: 0.7rem; line-height: 1.2;">Bilik suara dikunci sistem</small>
                      </div>
                    </div>

                    <!-- 2. Buka (Live) -->
                    <div class="col-6 col-md-3">
                      <div 
                        class="p-2.5 rounded-3 border text-start cursor-pointer transition-all h-100 d-flex flex-column justify-content-between shadow-sm"
                        :style="formSettings.voting_status === 'open' 
                          ? { backgroundColor: '#16a34a', borderColor: '#16a34a', color: '#ffffff' } 
                          : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#1e293b' }"
                        @click="formSettings.voting_status = 'open'"
                      >
                        <div class="d-flex align-items-center gap-2.5 mb-1.5">
                          <div 
                            class="rounded-circle d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" 
                            :style="{ width: '20px', height: '20px', backgroundColor: formSettings.voting_status === 'open' ? 'rgba(255, 255, 255, 0.25)' : '#16a34a', color: '#ffffff' }"
                          >
                            <i class="bi bi-play-fill text-white" style="font-size: 13px;"></i>
                          </div>
                          <span class="fw-bold small" :class="formSettings.voting_status === 'open' ? 'text-white' : 'text-dark'">Buka (Live)</span>
                        </div>
                        <small :class="formSettings.voting_status === 'open' ? 'text-white text-opacity-90' : 'text-muted'" class="d-block" style="font-size: 0.7rem; line-height: 1.2;">Pemilih dapat coblos</small>
                      </div>
                    </div>

                    <!-- 3. Jeda Sementara -->
                    <div class="col-6 col-md-3">
                      <div 
                        class="p-2.5 rounded-3 border text-start cursor-pointer transition-all h-100 d-flex flex-column justify-content-between shadow-sm"
                        :style="formSettings.voting_status === 'paused' 
                          ? { backgroundColor: '#d97706', borderColor: '#d97706', color: '#ffffff' } 
                          : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#1e293b' }"
                        @click="formSettings.voting_status = 'paused'"
                      >
                        <div class="d-flex align-items-center gap-2.5 mb-1.5">
                          <div 
                            class="rounded-circle d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" 
                            :style="{ width: '20px', height: '20px', backgroundColor: formSettings.voting_status === 'paused' ? 'rgba(255, 255, 255, 0.25)' : '#d97706', color: '#ffffff' }"
                          >
                            <i class="bi bi-pause-fill text-white" style="font-size: 13px;"></i>
                          </div>
                          <span class="fw-bold small" :class="formSettings.voting_status === 'paused' ? 'text-white' : 'text-dark'">Dijeda</span>
                        </div>
                        <small :class="formSettings.voting_status === 'paused' ? 'text-white text-opacity-90' : 'text-muted'" class="d-block" style="font-size: 0.7rem; line-height: 1.2;">Istirahat/ditangguhkan</small>
                      </div>
                    </div>

                    <!-- 4. Tutup / Selesai -->
                    <div class="col-6 col-md-3">
                      <div 
                        class="p-2.5 rounded-3 border text-start cursor-pointer transition-all h-100 d-flex flex-column justify-content-between shadow-sm"
                        :style="formSettings.voting_status === 'closed' 
                          ? { backgroundColor: '#475569', borderColor: '#475569', color: '#ffffff' } 
                          : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#1e293b' }"
                        @click="formSettings.voting_status = 'closed'"
                      >
                        <div class="d-flex align-items-center gap-2.5 mb-1.5">
                          <div 
                            class="rounded-circle d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" 
                            :style="{ width: '20px', height: '20px', backgroundColor: formSettings.voting_status === 'closed' ? 'rgba(255, 255, 255, 0.25)' : '#475569', color: '#ffffff' }"
                          >
                            <i class="bi bi-lock-fill text-white" style="font-size: 10px;"></i>
                          </div>
                          <span class="fw-bold small" :class="formSettings.voting_status === 'closed' ? 'text-white' : 'text-dark'">Selesai/Tutup</span>
                        </div>
                        <small :class="formSettings.voting_status === 'closed' ? 'text-white text-opacity-90' : 'text-muted'" class="d-block" style="font-size: 0.7rem; line-height: 1.2;">Berita acara aktif</small>
                      </div>
                    </div>
                  </div>

                  <select id="votingStatus" v-model="formSettings.voting_status" class="form-select form-select-sm" required>
                    <option value="upcoming">Belum Dibuka (Pemilihan Belum Dimulai)</option>
                    <option value="open">Buka (Pemilih Bisa Memberi Suara)</option>
                    <option value="paused">Jeda Sementara</option>
                    <option value="closed">Selesai / Tutup Pemilihan (Berita Acara Aktif)</option>
                  </select>
                </div>
              </div>

              <!-- Tanggal, Jam Mulai & Jam Selesai Pemilihan -->
              <div class="card bg-light border-0 rounded-3 p-3 mb-3">
                <h6 class="fw-bold text-dark mb-2.5 small d-flex align-items-center gap-1.5">
                  <i class="bi bi-clock-history text-primary"></i>
                  <span>Jadwal Operasional Bilik Suara (WIB)</span>
                </h6>
                <div class="row g-2">
                  <div class="col-12 col-sm-4">
                    <label class="form-label text-secondary small fw-semibold mb-1">Tanggal Pemilihan</label>
                    <input 
                      type="date" 
                      v-model="formSettings.voting_date" 
                      class="form-control form-control-sm"
                    />
                  </div>
                  <div class="col-6 col-sm-4">
                    <label class="form-label text-secondary small fw-semibold mb-1">Jam Mulai</label>
                    <input 
                      type="time" 
                      v-model="formSettings.voting_start_time" 
                      class="form-control form-control-sm"
                    />
                  </div>
                  <div class="col-6 col-sm-4">
                    <label class="form-label text-secondary small fw-semibold mb-1">Jam Selesai</label>
                    <input 
                      type="time" 
                      v-model="formSettings.voting_end_time" 
                      class="form-control form-control-sm"
                    />
                  </div>
                </div>
                <div class="form-text small mt-2">
                  <i class="bi bi-info-circle text-primary me-1"></i>
                  Pengumuman Resmi Hasil Pemilihan & Berita Acara akan otomatis aktif saat jam selesai terlampaui atau status diset ke <strong>Tutup Pemilihan</strong>.
                </div>
              </div>

              <!-- Data Pejabat Sekolah & Penandatangan Berita Acara (PDF) -->
              <div class="card bg-light border-0 rounded-3 p-3 mb-3">
                <h6 class="fw-bold text-dark mb-2.5 small d-flex align-items-center gap-1.5">
                  <i class="bi bi-file-earmark-pdf-fill text-primary"></i>
                  <span>Data Kepala Sekolah &amp; Pejabat Penandatangan Berita Acara (PDF)</span>
                </h6>
                <div class="row g-3">
                  <!-- Kepala Sekolah & NIP -->
                  <div class="col-12 col-sm-6">
                    <label class="form-label text-dark small fw-bold mb-1">Nama Kepala Sekolah</label>
                    <input 
                      type="text" 
                      v-model="formSettings.headmaster_name" 
                      class="form-control form-control-sm"
                      placeholder="Contoh: Drs. H. M. Supriyadi, M.Pd."
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="form-label text-dark small fw-bold mb-1">NIP Kepala Sekolah</label>
                    <input 
                      type="text" 
                      v-model="formSettings.headmaster_nip" 
                      class="form-control form-control-sm"
                      placeholder="Contoh: NIP. 19680512 199403 1 004"
                    />
                  </div>

                  <!-- Pembina OSIS & NIP -->
                  <div class="col-12 col-sm-6">
                    <label class="form-label text-dark small fw-bold mb-1">Nama Pembina OSIS &amp; Kesiswaan</label>
                    <input 
                      type="text" 
                      v-model="formSettings.pembina_name" 
                      class="form-control form-control-sm"
                      placeholder="Contoh: Budi Santoso, S.Pd."
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="form-label text-dark small fw-bold mb-1">NIP Pembina OSIS</label>
                    <input 
                      type="text" 
                      v-model="formSettings.pembina_nip" 
                      class="form-control form-control-sm"
                      placeholder="Contoh: NIP. 19820315 200801 1 008"
                    />
                  </div>
                </div>
              </div>

              <!-- Judul Pemilihan -->
              <div class="mb-3">
                <label for="electionTitle" class="form-label fw-bold text-dark small">
                  Judul Acara Pemilihan <span class="text-danger">*</span>
                </label>
                <input 
                  type="text" 
                  id="electionTitle" 
                  v-model="formSettings.election_title" 
                  class="form-control" 
                  placeholder="Contoh: Pemilihan Ketua & Wakil Ketua OSIS" 
                  required
                />
              </div>

              <!-- Logo Sekolah Upload (Database / Firebase) -->
              <div class="mb-3">
                <label class="form-label fw-bold text-dark small">
                  Logo Sekolah (Upload ke Database / Cloud)
                </label>
                <input 
                  type="file" 
                  class="form-control" 
                  accept="image/*" 
                  @change="handleLogoUpload"
                />
                <small v-if="isUploadingLogo" class="text-primary d-block mt-1">
                  <span class="spinner-border spinner-border-sm me-1"></span> Mengunggah logo ke database cloud...
                </small>
              </div>

              <!-- Preview Logo -->
              <div v-if="formSettings.school_logo" class="p-3 bg-light rounded-3 border d-flex align-items-center gap-3">
                <img 
                  :src="formSettings.school_logo" 
                  alt="Logo Preview" 
                  class="rounded-circle shadow-sm object-fit-cover" 
                  style="width: 50px; height: 50px;"
                />
                <div>
                  <small class="fw-bold d-block text-dark">Preview Logo Aktif</small>
                  <small class="text-muted text-break" style="font-size: 0.75rem;">{{ formSettings.school_logo.substring(0, 60) }}...</small>
                </div>
              </div>

            </div>

            <div class="card-footer bg-light px-4 py-3 text-end border-top">
              <button type="submit" class="btn btn-primary px-4 fw-bold shadow-sm" :disabled="isSavingSettings || isUploadingLogo">
                <span v-if="isSavingSettings" class="spinner-border spinner-border-sm me-1"></span>
                <span>Simpan Pengaturan Sekolah</span>
              </button>
            </div>
          </form>
        </div>


      </div>

      <!-- 2. Akun & Password Administrator Card -->
      <div class="col-12 col-lg-5">
        <div class="card border-0 shadow-sm rounded-4 bg-white mb-4">
          <div class="card-header bg-white border-bottom py-3">
            <h5 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-shield-lock-fill text-danger"></i>
              Akun &amp; Kata Sandi Admin
            </h5>
          </div>

          <form @submit.prevent="handleSaveAdminSecurity">
            <div class="card-body p-4">
              
              <!-- Username Admin -->
              <div class="mb-3">
                <label for="adminUsername" class="form-label fw-bold text-dark small">
                  Username Administrator <span class="text-danger">*</span>
                </label>
                <input 
                  type="text" 
                  id="adminUsername" 
                  v-model="securityData.username" 
                  class="form-control" 
                  required
                />
              </div>

              <!-- Password Baru -->
              <div class="mb-3">
                <label for="newPassword" class="form-label fw-bold text-dark small">
                  Password Baru (Opsional)
                </label>
                <input 
                  type="password" 
                  id="newPassword" 
                  v-model="securityData.newPassword" 
                  class="form-control" 
                  placeholder="Kosongkan jika tidak ingin mengganti"
                />
                <div class="form-text small">Password akan dienkripsi dengan standar hash SHA-256.</div>
              </div>

              <!-- Konfirmasi Password Baru -->
              <div v-if="securityData.newPassword" class="mb-3">
                <label for="confirmPassword" class="form-label fw-bold text-dark small">
                  Konfirmasi Password Baru <span class="text-danger">*</span>
                </label>
                <input 
                  type="password" 
                  id="confirmPassword" 
                  v-model="securityData.confirmPassword" 
                  class="form-control" 
                  placeholder="Ulangi password baru"
                  required
                />
              </div>

              <div class="alert alert-light border p-3 small text-muted">
                <i class="bi bi-shield-check text-success me-1"></i>
                <strong>Keamanan:</strong> Sistem tidak menyimpan kata sandi dalam teks biasa (plain text).
              </div>

            </div>

            <div class="card-footer bg-light px-4 py-3 text-end border-top">
              <button type="submit" class="btn btn-danger px-4 fw-bold shadow-sm" :disabled="isSavingSecurity">
                <span v-if="isSavingSecurity" class="spinner-border spinner-border-sm me-1"></span>
                <span>Perbarui Akun Admin</span>
              </button>
            </div>
          </form>
        </div>

        <!-- 3. Manajemen Akun Admin & Panitia Card -->
        <div class="card border-0 shadow-sm rounded-4 bg-white mb-4">
          <div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
            <h5 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-people-fill text-primary"></i>
              <span>Akun Panitia &amp; Admin</span>
            </h5>
            <button 
              type="button" 
              class="btn btn-primary btn-sm d-flex align-items-center gap-1.5 btn-bounce"
              @click="openAddAdminUserModal"
            >
              <i class="bi bi-plus-circle-fill"></i>
              <span class="fw-bold">Tambah Akun Panitia</span>
            </button>
          </div>

          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light small text-uppercase text-secondary">
                  <tr>
                    <th class="ps-4">Nama User</th>
                    <th>Username</th>
                    <th>Role / Peran</th>
                    <th class="text-end pe-4">Aksi</th>
                  </tr>
                </thead>
                <tbody class="small">
                  <tr v-for="user in state.adminUsers" :key="user.id">
                    <td class="ps-4 fw-bold text-dark">
                      {{ user.name }}
                    </td>
                    <td>
                      <code class="text-primary font-monospace fw-bold">{{ user.username }}</code>
                    </td>
                    <td>
                      <span 
                        class="badge rounded-pill fw-semibold"
                        :class="user.role === 'Super Admin' ? 'bg-primary text-white' : user.role === 'Ketua Panitia' ? 'bg-success text-white' : user.role === 'Pembina OSIS' ? 'bg-info text-dark' : 'bg-secondary text-white'"
                      >
                        {{ user.role }}
                      </span>
                    </td>
                    <td class="text-end pe-4">
                      <div class="d-flex align-items-center justify-content-end gap-1.5">
                        <button 
                          type="button" 
                          class="btn btn-outline-primary btn-xs py-1 px-2 border-0" 
                          title="Edit User"
                          @click="openEditAdminUserModal(user)"
                        >
                          <i class="bi bi-pencil-fill"></i>
                        </button>
                        <button 
                          v-if="user.username !== 'admin'"
                          type="button" 
                          class="btn btn-outline-danger btn-xs py-1 px-2 border-0" 
                          title="Hapus User"
                          @click="handleDeleteAdminUser(user.id)"
                        >
                          <i class="bi bi-trash-fill"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 2.5. Arsip & Cadangan Sistem Seumur Hidup (Lifetime Backup) -->
        <div class="card border border-primary border-opacity-25 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
          <div class="card-header bg-primary bg-opacity-10 text-primary border-bottom border-primary border-opacity-25 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
            <h5 class="fw-bold mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-cloud-arrow-down-fill"></i>
              Cadangkan &amp; Pulihkan Arsip Data (Lifetime Backup)
            </h5>
            <span class="badge bg-success text-white border border-success rounded-pill px-2.5 py-1 small fw-semibold shadow-xs">
              <i class="bi bi-patch-check-fill text-white me-1"></i>Kompatibel Semua Versi .JSON
            </span>
          </div>
          <div class="card-body p-4">
            <p class="text-secondary small mb-3">
              Unduh salinan cadangan lengkap seluruh data pemilihan dalam format <code>.json</code> untuk diarsipkan. Sistem secara otomatis mengenali dan mengimpor file cadangan <code>.json</code> dari versi terdahulu maupun ekspor kustom ke Firebase Firestore.
            </p>

            <div class="alert alert-info bg-info bg-opacity-10 border border-info border-opacity-25 rounded-3 py-2 px-3 mb-3 small d-flex align-items-center gap-2">
              <i class="bi bi-info-circle-fill text-info fs-5 flex-shrink-0"></i>
              <div class="text-dark">
                <strong>Otomatis Normalisasi Data:</strong> Data DPT Siswa, Guru &amp; Pegawai, Kelas, Paslon Kandidat, Perolehan Suara, dan Akun Panitia dari file <code>.json</code> akan langsung terpetakan utuh dan tersinkron permanen di Firebase Firestore.
              </div>
            </div>

            <!-- Ringkasan Data Aktif Saat Ini di Sistem -->
            <div class="mb-3">
              <label class="form-label text-muted small fw-bold mb-1.5 d-flex align-items-center gap-1">
                <i class="bi bi-database-check text-success"></i>
                Status Database Aktif Saat Ini (Tersimpan Permanen):
              </label>
              <div class="row g-2">
                <div class="col-4 col-md-2">
                  <div class="p-2 border rounded-3 text-center bg-light shadow-xs">
                    <div class="text-muted" style="font-size: 11px;">Kelas</div>
                    <div class="fw-bold text-dark fs-6">{{ state.classes.length }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-2">
                  <div class="p-2 border rounded-3 text-center bg-light shadow-xs">
                    <div class="text-muted" style="font-size: 11px;">DPT Siswa</div>
                    <div class="fw-bold text-primary fs-6">{{ state.students.length }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-2">
                  <div class="p-2 border rounded-3 text-center bg-light shadow-xs">
                    <div class="text-muted" style="font-size: 11px;">Guru / Staff</div>
                    <div class="fw-bold text-dark fs-6">{{ state.staff.length }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-2">
                  <div class="p-2 border rounded-3 text-center bg-light shadow-xs">
                    <div class="text-muted" style="font-size: 11px;">Paslon</div>
                    <div class="fw-bold text-success fs-6">{{ state.candidates.length }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-2">
                  <div class="p-2 border rounded-3 text-center bg-light shadow-xs">
                    <div class="text-muted" style="font-size: 11px;">Suara Masuk</div>
                    <div class="fw-bold text-info fs-6">{{ state.candidates.reduce((a, c) => a + (c.votes_count || 0), 0) }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-2">
                  <div class="p-2 border rounded-3 text-center bg-light shadow-xs">
                    <div class="text-muted" style="font-size: 11px;">Panitia</div>
                    <div class="fw-bold text-dark fs-6">{{ state.adminUsers.length }}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="d-flex flex-column flex-sm-row gap-2">
              <button 
                type="button" 
                class="btn btn-outline-primary py-2.5 px-3 fw-bold d-flex align-items-center justify-content-center gap-2 flex-grow-1 btn-bounce"
                @click="exportFullBackupJSON"
              >
                <i class="bi bi-download fs-5"></i>
                <span>Unduh Cadangan (.json)</span>
              </button>

              <label 
                class="btn btn-primary py-2.5 px-3 fw-bold d-flex align-items-center justify-content-center gap-2 flex-grow-1 mb-0 cursor-pointer shadow-sm btn-bounce"
                :class="{ 'disabled opacity-50': isRestoringBackup }"
              >
                <span v-if="isRestoringBackup" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-upload fs-5"></i>
                <span>{{ isRestoringBackup ? 'Memproses File...' : 'Pulihkan File Database (.json)' }}</span>
                <input 
                  type="file" 
                  accept=".json,application/json" 
                  class="d-none" 
                  :disabled="isRestoringBackup"
                  @change="handleRestoreBackupFile"
                />
              </label>
            </div>
          </div>
        </div>

        <!-- 2.6. Integrasi GitHub, Firebase & Custom Domain (Vercel) -->
        <div class="card border border-primary border-opacity-25 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
          <div class="card-header bg-primary bg-opacity-10 text-primary border-bottom border-primary border-opacity-25 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
            <h5 class="fw-bold mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-cloud-check-fill"></i>
              Integrasi GitHub, Firebase Firestore &amp; Custom Domain
            </h5>
            <span class="badge bg-primary text-white rounded-pill px-2.5 py-1 small fw-semibold">
              <i class="bi bi-shield-check me-1"></i>Firebase Cloud Aktif
            </span>
          </div>
          <div class="card-body p-4">
            <p class="text-secondary small mb-3">
              Sistem eOSIS kini didukung penuh oleh penyimpanan permanen, aman, dan stabil dari <strong>Firebase Firestore Cloud</strong>. Semua data Anda disinkronkan secara real-time ke seluruh Chromebook, komputer, dan HP Android panitia di area sekolah.
            </p>

            <!-- Status Koneksi Firebase -->
            <div class="p-3 bg-light rounded-3 border mb-3">
              <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                <div>
                  <span class="text-muted small d-block">Firebase Project ID Terkoneksi:</span>
                  <code class="text-primary fw-bold" style="font-size: 0.8rem;">{{ config.projectId }}</code>
                </div>
                <button 
                  type="button" 
                  class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5"
                  :disabled="isTestingFirebase"
                  @click="handleTestFirebaseConnection"
                >
                  <span v-if="isTestingFirebase" class="spinner-border spinner-border-sm"></span>
                  <i v-else class="bi bi-broadcast"></i>
                  <span>{{ isTestingFirebase ? 'Menguji...' : 'Uji Diagnostik Firestore' }}</span>
                </button>
              </div>

              <div v-if="firebaseDiagnosticResult" class="alert alert-secondary py-2 px-3 mb-0 small border-0 font-monospace">
                <i class="bi bi-info-circle-fill text-primary me-1"></i>{{ firebaseDiagnosticResult }}
              </div>
            </div>

            <!-- Tombol Aksi: Sinkronisasi ke Firebase -->
            <div class="d-flex flex-column flex-sm-row gap-2 mb-3">
              <button 
                type="button" 
                class="btn btn-primary py-2.5 px-3 fw-bold d-flex align-items-center justify-content-center gap-2 flex-grow-1 text-white shadow-sm btn-bounce"
                :disabled="isSyncingToFirebase"
                @click="handleSyncToFirebase"
              >
                <span v-if="isSyncingToFirebase" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-cloud-arrow-up-fill fs-5"></i>
                <span>{{ isSyncingToFirebase ? 'Menyinkronkan...' : 'Sinkronkan Seluruh Data Lokal ke Firebase Firestore' }}</span>
              </button>
            </div>

            <!-- Petunjuk Singkat Deploy Vercel & Custom Domain -->
            <div class="border rounded-3 p-3 bg-white">
              <h6 class="fw-bold small text-dark mb-2 d-flex align-items-center gap-1.5">
                <i class="bi bi-globe-americas text-primary"></i>
                <span>Langkah Menghubungkan Custom Domain di Vercel:</span>
              </h6>
              <ol class="small text-secondary ps-3 mb-0" style="line-height: 1.6;">
                <li><strong>Push ke GitHub</strong>: Seluruh konfigurasi <code>vercel.json</code>, dan <code>.env.example</code> sudah siap.</li>
                <li><strong>Impor di Vercel</strong>: Pilih framework <strong>Vite</strong>. Tidak perlu menyetel variabel lingkungan database manual karena file konfigurasi Firebase terkompilasi langsung ke dalam build aplikasi klien.</li>
                <li><strong>Pasang Custom Domain</strong>: Masuk ke <strong>Settings &gt; Domains</strong> di Vercel, masukkan domain sekolah (misal: <code>osis.sman3tumijajar.sch.id</code>), lalu arahkan CNAME DNS sesuai petunjuk Vercel.</li>
              </ol>
            </div>
          </div>
        </div>

        <!-- 3. Zona Bahaya: Reset Pemilihan Card -->
        <div class="card border border-danger border-opacity-50 shadow-sm rounded-4 bg-white overflow-hidden">
          <div class="card-header bg-danger bg-opacity-10 text-danger border-bottom border-danger border-opacity-25 py-3">
            <h5 class="fw-bold mb-0 d-flex align-items-center gap-2">
              <i class="bi bi-exclamation-octagon-fill"></i>
              Zona Bahaya: Reset Pemilihan
            </h5>
          </div>
          <div class="card-body p-4">
            <p class="text-secondary small mb-3">
              Gunakan opsi ini jika Anda ingin mengulangi proses pemilihan dari awal atau mereset seluruh hak suara dan perolehan suara paslon ke angka 0.
            </p>
            <button 
              type="button" 
              class="btn btn-outline-danger w-100 py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2"
              @click="showResetModal = true"
            >
              <i class="bi bi-arrow-counterclockwise fs-5"></i>
              <span>Buka Menu Reset Data Pemilihan</span>
            </button>
          </div>
        </div>
      </div>

    </div>

    <!-- Reset Data Modal -->
    <ResetDataModal 
      :show="showResetModal" 
      @close="showResetModal = false" 
      @success="handleResetSuccess"
    />



    <!-- Modal Add/Edit Admin User -->
    <Teleport to="body">
      <div 
        v-if="showAdminUserModal" 
        class="modal-backdrop-custom"
        @click.self="showAdminUserModal = false"
      >
        <div class="modal-dialog-custom modal-sm" style="max-width: 480px;">
          <div class="modal-card-custom">
            
            <div class="modal-header-custom bg-primary text-white">
              <div class="d-flex align-items-center gap-2">
                <i :class="isEditingAdminUser ? 'bi bi-pencil-square' : 'bi bi-person-plus-fill'" class="fs-5"></i>
                <h6 class="modal-title fw-bold mb-0 text-white">
                  {{ isEditingAdminUser ? 'Edit Akun Panitia / Admin' : 'Tambah Akun Panitia / Admin Baru' }}
                </h6>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="showAdminUserModal = false" aria-label="Tutup"></button>
            </div>

            <form @submit.prevent="handleSaveAdminUser">
              <div class="modal-body-custom p-4">
                
                <div class="mb-3">
                  <label class="form-label fw-bold text-dark small">Nama Lengkap User <span class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    v-model="adminUserForm.name" 
                    class="form-control" 
                    placeholder="Contoh: Ahmad Syahputra" 
                    required
                  />
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold text-dark small">Username Akses <span class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    v-model="adminUserForm.username" 
                    class="form-control font-monospace" 
                    placeholder="Contoh: panitia_01" 
                    required
                  />
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold text-dark small">Password Akses <span class="text-danger">*</span></label>
                  <input 
                    type="text" 
                    v-model="adminUserForm.password" 
                    class="form-control font-monospace" 
                    placeholder="Masukkan password akun" 
                    :required="!isEditingAdminUser"
                  />
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold text-dark small">Peran / Role Panitia <span class="text-danger">*</span></label>
                  <select v-model="adminUserForm.role" class="form-select" required>
                    <option value="Ketua Panitia">Ketua Panitia Pemilihan</option>
                    <option value="Anggota Panitia">Anggota Panitia Pemilihan</option>
                    <option value="Pembina OSIS">Pembina OSIS / Guru</option>
                    <option value="Saksi MPK">Saksi MPK / Perwakilan Siswa</option>
                    <option value="Super Admin">Super Administrator</option>
                  </select>
                </div>

              </div>

              <div class="modal-footer-custom bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm" @click="showAdminUserModal = false">Batal</button>
                <button type="submit" class="btn btn-primary btn-sm fw-bold shadow-sm">
                  Simpan Akun
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { 
  state, 
  updateSettings, 
  refreshFirestoreState,
  hashPassword,
  addAdminUser,
  updateAdminUser,
  deleteAdminUser,
  exportFullBackupJSON,
  importFullBackupJSON,
  syncAllDataToFirebase
} from '../../services/store';
import { config } from '../../services/firebase';
import type { AdminUser } from '../../types';
import ResetDataModal from '../../components/ResetDataModal.vue';

const showResetModal = ref(false);
const isSavingSettings = ref(false);
const isSavingSecurity = ref(false);
const isUploadingLogo = ref(false);
const isRestoringBackup = ref(false);
const successMsg = ref<string | null>(null);
const errorMsg = ref<string | null>(null);

// Admin / Panitia User Modal State
const showAdminUserModal = ref(false);
const isEditingAdminUser = ref(false);
const currentAdminUserId = ref<string | null>(null);

const adminUserForm = ref<{
  name: string;
  username: string;
  password: string;
  role: 'Super Admin' | 'Ketua Panitia' | 'Anggota Panitia' | 'Saksi MPK' | 'Pembina OSIS';
}>({
  name: '',
  username: '',
  password: '',
  role: 'Ketua Panitia',
});

function handleResetSuccess(msg: string) {
  successMsg.value = msg;
  setTimeout(() => (successMsg.value = null), 5000);
}

const formSettings = ref({
  school_name: state.settings.school_name,
  election_period: state.settings.election_period,
  election_title: state.settings.election_title,
  voting_status: state.settings.voting_status,
  voting_date: state.settings.voting_date || new Date().toISOString().split('T')[0],
  voting_start_time: state.settings.voting_start_time || '07:30',
  voting_end_time: state.settings.voting_end_time || '14:00',
  school_logo: state.settings.school_logo,
  headmaster_name: state.settings.headmaster_name || 'Drs. H. M. Supriyadi, M.Pd.',
  headmaster_nip: state.settings.headmaster_nip || 'NIP. 19680512 199403 1 004',
  pembina_name: state.settings.pembina_name || 'Budi Santoso, S.Pd.',
  pembina_nip: state.settings.pembina_nip || 'NIP. 19820315 200801 1 008',
});

// Keep formSettings in sync if state.settings changes from server
watch(
  () => state.settings,
  (newSettings) => {
    if (newSettings && !isSavingSettings.value) {
      formSettings.value.school_name = newSettings.school_name;
      formSettings.value.election_period = newSettings.election_period;
      formSettings.value.election_title = newSettings.election_title;
      formSettings.value.voting_status = newSettings.voting_status;
      if (newSettings.voting_date) formSettings.value.voting_date = newSettings.voting_date;
      if (newSettings.voting_start_time) formSettings.value.voting_start_time = newSettings.voting_start_time;
      if (newSettings.voting_end_time) formSettings.value.voting_end_time = newSettings.voting_end_time;
      if (newSettings.school_logo) formSettings.value.school_logo = newSettings.school_logo;
      if (newSettings.headmaster_name) formSettings.value.headmaster_name = newSettings.headmaster_name;
      if (newSettings.headmaster_nip) formSettings.value.headmaster_nip = newSettings.headmaster_nip;
      if (newSettings.pembina_name) formSettings.value.pembina_name = newSettings.pembina_name;
      if (newSettings.pembina_nip) formSettings.value.pembina_nip = newSettings.pembina_nip;
    }
  },
  { deep: true }
);

onMounted(() => {
  refreshFirestoreState();
});

const securityData = ref({
  username: state.settings.admin_username,
  newPassword: '',
  confirmPassword: '',
});

function openAddAdminUserModal() {
  isEditingAdminUser.value = false;
  currentAdminUserId.value = null;
  adminUserForm.value = {
    name: '',
    username: '',
    password: '',
    role: 'Ketua Panitia',
  };
  showAdminUserModal.value = true;
}

function openEditAdminUserModal(user: AdminUser) {
  isEditingAdminUser.value = true;
  currentAdminUserId.value = user.id;
  adminUserForm.value = {
    name: user.name,
    username: user.username,
    password: user.password || '',
    role: user.role,
  };
  showAdminUserModal.value = true;
}

async function handleSaveAdminUser() {
  if (!adminUserForm.value.name.trim() || !adminUserForm.value.username.trim()) {
    errorMsg.value = 'Mohon lengkapi Nama User dan Username.';
    return;
  }

  try {
    if (isEditingAdminUser.value && currentAdminUserId.value) {
      await updateAdminUser(currentAdminUserId.value, {
        name: adminUserForm.value.name.trim(),
        username: adminUserForm.value.username.trim(),
        password: adminUserForm.value.password || undefined,
        role: adminUserForm.value.role,
      });
      successMsg.value = `Akun panitia ${adminUserForm.value.name} berhasil diperbarui.`;
    } else {
      await addAdminUser({
        name: adminUserForm.value.name.trim(),
        username: adminUserForm.value.username.trim(),
        password: adminUserForm.value.password,
        role: adminUserForm.value.role,
      });
      successMsg.value = `Akun panitia baru ${adminUserForm.value.name} (${adminUserForm.value.role}) berhasil ditambahkan!`;
    }

    showAdminUserModal.value = false;
    setTimeout(() => (successMsg.value = null), 4000);
  } catch (err: any) {
    errorMsg.value = 'Gagal menyimpan akun panitia: ' + err?.message;
  }
}

async function handleDeleteAdminUser(id: string) {
  if (confirm('Apakah Anda yakin ingin menghapus akun panitia ini?')) {
    await deleteAdminUser(id);
    successMsg.value = 'Akun panitia berhasil dihapus.';
    setTimeout(() => (successMsg.value = null), 3000);
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 400;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height >= width && height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleLogoUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;

  const file = input.files[0];
  isUploadingLogo.value = true;
  try {
    const base64Url = await fileToDataUrl(file);
    formSettings.value.school_logo = base64Url;
    successMsg.value = 'Logo sekolah berhasil diproses dan disimpan secara permanen di database.';
  } catch (e: any) {
    errorMsg.value = 'Gagal memproses logo: ' + e?.message;
  } finally {
    isUploadingLogo.value = false;
  }
}

async function handleSaveGeneralSettings() {
  isSavingSettings.value = true;
  successMsg.value = null;
  errorMsg.value = null;

  try {
    await updateSettings({
      school_name: formSettings.value.school_name,
      election_period: formSettings.value.election_period,
      election_title: formSettings.value.election_title,
      voting_status: formSettings.value.voting_status,
      voting_date: formSettings.value.voting_date,
      voting_start_time: formSettings.value.voting_start_time,
      voting_end_time: formSettings.value.voting_end_time,
      school_logo: formSettings.value.school_logo,
      headmaster_name: formSettings.value.headmaster_name,
      headmaster_nip: formSettings.value.headmaster_nip,
      pembina_name: formSettings.value.pembina_name,
      pembina_nip: formSettings.value.pembina_nip,
    });

    if (formSettings.value.voting_status === 'closed') {
      const { publishOfficialResultsAnnouncement } = await import('../../services/store');
      await publishOfficialResultsAnnouncement();
      successMsg.value = 'Pengaturan disimpan & Pengumuman Resmi Hasil Pemilihan + Berita Acara telah berhasil diterbitkan!';
    } else {
      successMsg.value = 'Pengaturan sekolah, data pejabat, & status pemilihan berhasil disimpan.';
    }

    setTimeout(() => (successMsg.value = null), 4000);
  } catch (err: any) {
    errorMsg.value = 'Gagal menyimpan pengaturan: ' + err?.message;
  } finally {
    isSavingSettings.value = false;
  }
}

async function handleSaveAdminSecurity() {
  if (!securityData.value.username.trim()) {
    errorMsg.value = 'Username tidak boleh kosong.';
    return;
  }

  if (securityData.value.newPassword) {
    if (securityData.value.newPassword !== securityData.value.confirmPassword) {
      errorMsg.value = 'Konfirmasi password baru tidak cocok!';
      return;
    }
  }

  isSavingSecurity.value = true;
  successMsg.value = null;
  errorMsg.value = null;

  try {
    const updates: any = {
      admin_username: securityData.value.username.trim(),
    };

    if (securityData.value.newPassword) {
      updates.admin_password_hash = hashPassword(securityData.value.newPassword);
    }

    await updateSettings(updates);
    securityData.value.newPassword = '';
    securityData.value.confirmPassword = '';
    successMsg.value = 'Data username dan kata sandi admin berhasil diperbarui!';
    setTimeout(() => (successMsg.value = null), 4000);
  } catch (err: any) {
    errorMsg.value = 'Gagal memperbarui keamanan: ' + err?.message;
  } finally {
    isSavingSecurity.value = false;
  }
}

async function handleRestoreBackupFile(event: Event) {
  event.preventDefault();
  event.stopPropagation();
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  if (!confirm(`Apakah Anda yakin ingin memulihkan data sistem dari file database "${file.name}"?\n\nSeluruh data kandidat, DPT, kelas, dan pengaturan akan disimpan permanen ke Firebase Firestore dan tersinkron real-time ke semua perangkat.`)) {
    target.value = '';
    return;
  }

  isRestoringBackup.value = true;
  successMsg.value = null;
  errorMsg.value = null;

  try {
    const text = await file.text();
    const res = await importFullBackupJSON(text);
    if (res.success) {
      successMsg.value = res.message;
      // Immediately reflect restored settings into the current form fields
      formSettings.value.school_name = state.settings.school_name;
      formSettings.value.election_period = state.settings.election_period;
      formSettings.value.election_title = state.settings.election_title;
      formSettings.value.voting_status = state.settings.voting_status;
      if (state.settings.voting_date) formSettings.value.voting_date = state.settings.voting_date;
      if (state.settings.voting_start_time) formSettings.value.voting_start_time = state.settings.voting_start_time;
      if (state.settings.voting_end_time) formSettings.value.voting_end_time = state.settings.voting_end_time;
      if (state.settings.school_logo) formSettings.value.school_logo = state.settings.school_logo;
      if (state.settings.headmaster_name) formSettings.value.headmaster_name = state.settings.headmaster_name;
      if (state.settings.headmaster_nip) formSettings.value.headmaster_nip = state.settings.headmaster_nip;
      if (state.settings.pembina_name) formSettings.value.pembina_name = state.settings.pembina_name;
      if (state.settings.pembina_nip) formSettings.value.pembina_nip = state.settings.pembina_nip;

      // Smoothly scroll to the top to see the success notification and restored stats
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      errorMsg.value = res.message;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  } catch (err: any) {
    errorMsg.value = 'Gagal memproses berkas cadangan: ' + err?.message;
  } finally {
    isRestoringBackup.value = false;
    target.value = '';
    setTimeout(() => {
      successMsg.value = null;
      errorMsg.value = null;
    }, 8000);
  }
}

// Firebase Cloud Diagnostic & Manual Sync Handlers
const isSyncingToFirebase = ref(false);
const isTestingFirebase = ref(false);
const firebaseDiagnosticResult = ref<string | null>(null);

async function handleSyncToFirebase() {
  isSyncingToFirebase.value = true;
  successMsg.value = null;
  errorMsg.value = null;
  try {
    const res = await syncAllDataToFirebase();
    if (res.success) {
      successMsg.value = res.message;
    } else {
      errorMsg.value = res.message;
    }
  } catch (e: any) {
    errorMsg.value = 'Gagal sinkronisasi data ke Firebase Firestore: ' + e?.message;
  } finally {
    isSyncingToFirebase.value = false;
    setTimeout(() => {
      successMsg.value = null;
    }, 8000);
  }
}

async function handleTestFirebaseConnection() {
  isTestingFirebase.value = true;
  firebaseDiagnosticResult.value = null;
  const startTime = Date.now();
  try {
    const { getDocs, collection } = await import('firebase/firestore');
    const { db } = await import('../../services/firebase');
    
    const [cRes, sRes, cdRes, stfRes, setRes] = await Promise.all([
      getDocs(collection(db, 'classes')),
      getDocs(collection(db, 'students')),
      getDocs(collection(db, 'candidates')),
      getDocs(collection(db, 'staff')),
      getDocs(collection(db, 'announcements')),
    ]);
    const duration = Date.now() - startTime;
    firebaseDiagnosticResult.value = `✓ Koneksi Firebase Firestore Aktif & Stabil (${duration}ms). Status Koleksi: ` +
      `Kelas (${cRes.size}), Siswa (${sRes.size}), Paslon (${cdRes.size}), Guru (${stfRes.size}), Pengumuman (${setRes.size}).`;
  } catch (err: any) {
    firebaseDiagnosticResult.value = `Gagal uji koneksi Firebase Firestore: ${err?.message || 'Periksa jaringan internet, konfigurasi CORS, atau aturan keamanan'}`;
  } finally {
    isTestingFirebase.value = false;
  }
}
</script>
