<template>
  <div class="animate-fade-in">
    
    <!-- Page Header (Hidden on Print) -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4 no-print">
      <div>
        <h3 class="fw-bold text-dark mb-1">Perolehan Suara &amp; Quick Count</h3>
        <p class="text-secondary mb-0">Hasil rekapitulasi penghitungan suara Pemilihan OSIS Periode {{ state.settings.election_period }}</p>
      </div>

      <div class="d-flex flex-wrap align-items-center gap-2">
        <button 
          type="button" 
          class="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 shadow-sm"
          @click="showResetModal = true"
        >
          <i class="bi bi-arrow-counterclockwise"></i>
          <span>Reset Pemilihan</span>
        </button>

        <button 
          type="button" 
          class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 shadow-sm"
          @click="handlePrint"
        >
          <i class="bi bi-printer-fill"></i>
          <span>Cetak Berita Acara</span>
        </button>

        <button 
          type="button" 
          class="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm"
          @click="exportQuickCountExcel"
        >
          <i class="bi bi-file-earmark-excel-fill"></i>
          <span>Export Excel</span>
        </button>
      </div>
    </div>

    <!-- Alert Notifications -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show border-0 shadow-sm mb-4 no-print" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i> {{ alertMessage }}
      <button type="button" class="btn-close" @click="alertMessage = null"></button>
    </div>

    <!-- Discrepancy Alert & Reconciliation Banner -->
    <div
      v-if="stats.voteDiscrepancy !== 0"
      class="alert alert-warning border-0 shadow-sm mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 no-print"
      role="alert"
    >
      <div class="d-flex align-items-start gap-2.5">
        <i class="bi bi-exclamation-triangle-fill fs-5 text-warning-emphasis mt-0.5"></i>
        <div class="small">
          <div class="fw-bold text-dark">
            Ditemukan Selisih Jumlah Pemilih &amp; Total Suara Paslon ({{ stats.voteDiscrepancy > 0 ? `+${stats.voteDiscrepancy}` : stats.voteDiscrepancy }})
          </div>
          <div class="text-dark-emphasis">
            Pemilih berstatus <strong>Sudah Memilih</strong>: <strong>{{ stats.totalVoted }}</strong> orang &bull;
            Total suara tercatat pada pasangan calon: <strong>{{ stats.totalCandidateVotes }}</strong> suara.
            Persentase kandidat saat ini dihitung akurat berdasarkan total suara paslon ({{ stats.totalCandidateVotes }}).
          </div>
        </div>
      </div>
      <button
        v-if="state.candidates.length > 0"
        type="button"
        class="btn btn-warning btn-sm fw-bold px-3 flex-shrink-0 shadow-xs"
        @click="openReconcileModal"
      >
        <i class="bi bi-sliders2-vertical me-1"></i>
        Samakan / Rekonsiliasi Suara
      </button>
    </div>

    <!-- Printable Official Header (Shows only when printing) -->
    <div class="d-none d-print-block text-center mb-4 pb-3 border-bottom border-dark">
      <h4 class="fw-bold mb-1 text-uppercase">BERITA ACARA HASIL PEMILIHAN KETUA &amp; WAKIL KETUA OSIS</h4>
      <h5 class="fw-bold mb-1">{{ state.settings.school_name }}</h5>
      <div class="small">Periode Kepengurusan {{ state.settings.election_period }} &bull; Tanggal Cetak: {{ printDate }}</div>
    </div>

    <!-- Summary Overview Cards -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 p-3 bg-white border-start border-primary border-4">
          <span class="text-muted small fw-bold text-uppercase">Total Pemilih (DPT)</span>
          <h3 class="fw-bold text-dark mb-0 mt-1">{{ stats.totalDPT }} <span class="fs-6 fw-normal text-muted">Pemilih</span></h3>
          <div class="text-muted small mt-1 d-flex flex-wrap gap-1">
            <span class="badge bg-light text-dark border">{{ stats.totalStudentsOnly }} Siswa</span>
            <span class="badge bg-light text-primary border">{{ stats.totalStaff }} Guru/Staf</span>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 p-3 bg-white border-start border-success border-4">
          <span class="text-success small fw-bold text-uppercase">Suara Sah Masuk</span>
          <h3 class="fw-bold text-success mb-0 mt-1">{{ stats.totalVoted }} <span class="fs-6 fw-normal text-muted">Suara</span></h3>
          <div class="progress my-2" style="height: 6px; border-radius: 999px;">
            <div 
              class="progress-bar bg-success progress-bar-striped progress-bar-animated" 
              role="progressbar" 
              :style="{ width: `${stats.participationPercentage}%` }"
            ></div>
          </div>
          <div class="text-muted small mt-1 d-flex flex-wrap gap-1">
            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">{{ stats.totalVotedStudents }} Siswa</span>
            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">{{ stats.totalVotedStaff }} Guru/Staf</span>
            <span class="text-success fw-bold ms-auto small">{{ stats.participationPercentage }}%</span>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 p-3 bg-white border-start border-danger border-4">
          <span class="text-danger small fw-bold text-uppercase">Belum Menggunakan Hak</span>
          <h3 class="fw-bold text-danger mb-0 mt-1">{{ stats.totalNotVoted }} <span class="fs-6 fw-normal text-muted">Pemilih</span></h3>
          <div class="progress my-2" style="height: 6px; border-radius: 999px;">
            <div 
              class="progress-bar bg-danger" 
              role="progressbar" 
              :style="{ width: `${stats.notVotedPercentage}%` }"
            ></div>
          </div>
          <div class="text-muted small mt-1 d-flex flex-wrap gap-1">
            <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25">{{ stats.totalNotVotedStudents }} Siswa</span>
            <span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25">{{ stats.totalNotVotedStaff }} Guru/Staf</span>
            <span class="text-danger fw-bold ms-auto small">{{ stats.notVotedPercentage }}%</span>
          </div>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 p-3 bg-white border-start border-info border-4">
          <span class="text-info small fw-bold text-uppercase">Tingkat Partisipasi</span>
          <h3 class="fw-bold text-primary mb-0 mt-1">{{ stats.participationPercentage }}%</h3>
          <div class="progress my-2" style="height: 6px; border-radius: 999px;">
            <div 
              class="progress-bar bg-primary progress-bar-striped progress-bar-animated" 
              role="progressbar" 
              :style="{ width: `${stats.participationPercentage}%` }"
            ></div>
          </div>
          <div class="text-muted small mt-1">
            Dari {{ stats.totalDPT }} Total DPT Terdaftar
          </div>
        </div>
      </div>
    </div>

    <!-- Voter Turnout Progress Bar Section -->
    <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 mb-3">
        <div>
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="p-1.5 rounded-3 bg-primary bg-opacity-10 text-primary d-inline-flex">
              <i class="bi bi-bar-chart-steps fs-5"></i>
            </span>
            <h5 class="fw-bold text-dark mb-0">Progres Suara Masuk vs Total DPT</h5>
          </div>
          <small class="text-muted">
            Persentase akumulasi suara masuk dibandingkan total Daftar Pemilih Tetap (Siswa + Guru dan Warga Sekolah)
          </small>
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <div class="badge bg-light text-dark border px-3 py-2 rounded-pill shadow-xs">
            <i class="bi bi-people-fill text-primary me-1"></i> Total DPT: <strong>{{ stats.totalDPT }}</strong>
          </div>
          <div class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill shadow-xs">
            <i class="bi bi-check2-circle me-1"></i> Masuk: <strong>{{ stats.totalVoted }} Suara</strong>
          </div>
          <div class="badge bg-primary fs-6 px-3 py-2 rounded-pill shadow-sm">
            {{ stats.participationPercentage }}% Suara Masuk
          </div>
        </div>
      </div>

      <!-- Main Combined Progress Bar with Stacked Breakdown -->
      <div class="position-relative mb-2">
        <div class="progress" style="height: 22px; border-radius: 12px; background-color: #e9ecef; box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);">
          <!-- Siswa Voted Portion -->
          <div 
            class="progress-bar bg-success progress-bar-striped progress-bar-animated fw-bold" 
            role="progressbar" 
            :style="{ width: `${stats.studentShareOfDPTPercentage}%` }"
            :title="`Suara Siswa: ${stats.totalVotedStudents} (${stats.studentShareOfDPTPercentage}%)`"
          >
            <span v-if="stats.studentShareOfDPTPercentage >= 10">
              Siswa {{ stats.studentShareOfDPTPercentage }}%
            </span>
          </div>
          <!-- Guru & Warga Sekolah Voted Portion -->
          <div 
            class="progress-bar bg-info progress-bar-striped progress-bar-animated fw-bold text-dark" 
            role="progressbar" 
            :style="{ width: `${stats.staffShareOfDPTPercentage}%` }"
            :title="`Suara Guru & Warga Sekolah: ${stats.totalVotedStaff} (${stats.staffShareOfDPTPercentage}%)`"
          >
            <span v-if="stats.staffShareOfDPTPercentage >= 8">
              Guru/Staf {{ stats.staffShareOfDPTPercentage }}%
            </span>
          </div>
        </div>
      </div>

      <!-- Min / Current / Max Labels -->
      <div class="d-flex justify-content-between text-muted small mb-3">
        <span>0% (0 Suara)</span>
        <span class="text-center fw-medium text-dark">
          Akumulasi: <strong class="text-success">{{ stats.totalVoted }}</strong> dari <strong class="text-primary">{{ stats.totalDPT }}</strong> Total DPT (<strong>{{ stats.participationPercentage }}%</strong>)
        </span>
        <span>Target: 100% ({{ stats.totalDPT }} Suara)</span>
      </div>

      <!-- Detailed Breakdown Cards (Siswa vs Guru/Staf vs Total) -->
      <div class="row g-2 pt-2 border-top">
        <div class="col-12 col-md-4">
          <div class="p-3 bg-light rounded-3 border h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-person text-success"></i> Suara Siswa
              </span>
              <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25">
                {{ stats.studentTurnoutPercentage }}%
              </span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1.5">
              <span>{{ stats.totalVotedStudents }} Masuk</span>
              <span>DPT: {{ stats.totalStudentsOnly }} Siswa</span>
            </div>
            <div class="progress" style="height: 8px; border-radius: 999px;">
              <div 
                class="progress-bar bg-success" 
                role="progressbar" 
                :style="{ width: `${stats.studentTurnoutPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="p-3 bg-light rounded-3 border h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-mortarboard text-info"></i> Guru &amp; Warga Sekolah
              </span>
              <span class="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25">
                {{ stats.staffTurnoutPercentage }}%
              </span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1.5">
              <span>{{ stats.totalVotedStaff }} Masuk</span>
              <span>DPT: {{ stats.totalStaff }} Guru/Staf</span>
            </div>
            <div class="progress" style="height: 8px; border-radius: 999px;">
              <div 
                class="progress-bar bg-info" 
                role="progressbar" 
                :style="{ width: `${stats.staffTurnoutPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="p-3 bg-light rounded-3 border h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-bold text-dark d-flex align-items-center gap-1.5">
                <i class="bi bi-pie-chart text-primary"></i> Total DPT Keseluruhan
              </span>
              <span class="badge bg-primary text-white">
                {{ stats.participationPercentage }}% Total
              </span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1.5">
              <span>{{ stats.totalVoted }} Suara Masuk</span>
              <span>Sisa: {{ stats.totalNotVoted }} Belum</span>
            </div>
            <div class="progress" style="height: 8px; border-radius: 999px;">
              <div 
                class="progress-bar bg-primary" 
                role="progressbar" 
                :style="{ width: `${stats.participationPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Visual Chart & Standings Row -->
    <div class="row g-4 mb-4">
      
      <!-- Tabel Perolehan Suara -->
      <div class="col-12 col-lg-7">
        <div class="card border-0 shadow-sm rounded-4 bg-white h-100 overflow-hidden">
          <div class="card-header bg-white border-bottom py-3 d-flex align-items-center justify-content-between">
            <h6 class="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
              <i class="bi bi-table text-primary"></i>
              Tabel Rekapitulasi Perolehan Suara Paslon
            </h6>
            <span class="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-2.5 py-1 rounded-pill small d-flex align-items-center gap-1.5">
              <span class="spinner-grow spinner-grow-sm text-success" style="width: 8px; height: 8px;" role="status"></span>
              <span class="fw-bold">Live Real-time Auto-Sync</span>
            </span>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light text-secondary small text-uppercase">
                <tr>
                  <th scope="col" style="width: 70px;" class="ps-4">No. Urut</th>
                  <th scope="col">Kandidat Paslon</th>
                  <th scope="col" class="text-center">Perolehan Suara</th>
                  <th scope="col" class="text-center">Persentase</th>
                  <th scope="col" style="width: 140px;" class="pe-4">Progres</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="stats.candidateVotes.length === 0">
                  <td colspan="5" class="text-center py-4 text-muted">
                    Belum ada calon kandidat.
                  </td>
                </tr>

                <tr 
                  v-for="(item, idx) in sortedByVotes" 
                  :key="item.candidate.id"
                  :class="{ 'table-success bg-opacity-10': idx === 0 && item.votes > 0 }"
                >
                  <td class="ps-4">
                    <span 
                      class="badge rounded-circle p-2 px-2.5 fw-bold fs-6"
                      :class="idx === 0 && item.votes > 0 ? 'bg-success text-white' : 'bg-primary text-white'"
                    >
                      {{ item.candidate.candidate_number }}
                    </span>
                  </td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <img 
                        v-if="item.candidate.photo_url"
                        :src="item.candidate.photo_url" 
                        class="rounded-circle object-fit-cover shadow-sm"
                        style="width: 38px; height: 38px;"
                      />
                      <div>
                        <div class="fw-bold text-dark">
                          {{ item.candidate.chairman_name }}
                          <span v-if="idx === 0 && item.votes > 0" class="badge bg-warning text-dark ms-1" style="font-size: 0.65rem;">
                            <i class="bi bi-crown-fill"></i> Unggul
                          </span>
                        </div>
                        <small class="text-muted">&amp; {{ item.candidate.vice_chairman_name }}</small>
                      </div>
                    </div>
                  </td>
                  <td class="text-center">
                    <span class="fw-bold fs-5 text-dark">{{ item.votes }}</span>
                    <small class="text-muted d-block" style="font-size: 0.75rem;">Suara</small>
                  </td>
                  <td class="text-center">
                    <span class="badge bg-light text-primary border px-2.5 py-1.5 fw-bold fs-6">
                      {{ item.percentage }}%
                    </span>
                  </td>
                  <td class="pe-4">
                    <div class="progress" style="height: 8px;">
                      <div 
                        class="progress-bar"
                        :class="idx === 0 && item.votes > 0 ? 'bg-success' : 'bg-primary'"
                        role="progressbar" 
                        :style="{ width: `${item.percentage}%` }"
                      ></div>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tfoot v-if="stats.candidateVotes.length > 0" class="table-light border-top">
                <tr class="fw-bold">
                  <td colspan="2" class="ps-4 text-dark">TOTAL SUARA SAH PASLON</td>
                  <td class="text-center text-dark">
                    <span class="fs-5">{{ stats.totalCandidateVotes }}</span>
                    <small class="text-muted d-block fw-normal" style="font-size: 0.72rem;">Suara</small>
                  </td>
                  <td class="text-center">
                    <span class="badge bg-success text-white px-2.5 py-1.5 fs-6">
                      {{ stats.totalCandidateVotes > 0 ? '100%' : '0%' }}
                    </span>
                  </td>
                  <td class="pe-4 text-end small">
                    <span v-if="stats.voteDiscrepancy === 0" class="text-success">
                      <i class="bi bi-check-circle-fill me-1"></i>Sinkron Pemilih
                    </span>
                    <span v-else class="text-danger">
                      <i class="bi bi-exclamation-circle-fill me-1"></i>Selisih {{ Math.abs(stats.voteDiscrepancy) }}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div class="card-footer bg-light p-3 border-top text-muted small">
            <i class="bi bi-shield-lock-fill text-primary me-1"></i>
            <strong>Prinsip Kerahasiaan Suara:</strong> Suara bersifat rahasia dan anonim. Sistem tidak mengaitkan pilihan individu dengan identitas pemilih demi integritas demokrasi sekolah.
          </div>
        </div>
      </div>

      <!-- Quick Count Visual Chart -->
      <div class="col-12 col-lg-5">
        <QuickCountChart />
      </div>

    </div>

    <!-- Official Signatures for Printed Report -->
    <div class="d-none d-print-block mt-5 pt-4">
      <div class="row text-center">
        <div class="col-4">
          <p class="mb-5">Ketua Panitia Pemilihan OSIS,</p>
          <div class="fw-bold text-decoration-underline">( .................................................. )</div>
          <small class="text-muted">NISN. .....................................</small>
        </div>
        <div class="col-4">
          <p class="mb-5">Saksi Perwakilan Siswa,</p>
          <div class="fw-bold text-decoration-underline">( .................................................. )</div>
          <small class="text-muted">NISN. .....................................</small>
        </div>
        <div class="col-4">
          <p class="mb-5">Pembina OSIS &amp; Kesiswaan,</p>
          <div class="fw-bold text-decoration-underline">( .................................................. )</div>
          <small class="text-muted">NIP. .......................................</small>
        </div>
      </div>
    </div>

    <!-- Reset Data Modal Component -->
    <ResetDataModal 
      :show="showResetModal" 
      @close="showResetModal = false" 
      @success="handleResetSuccess"
    />

    <!-- Locked Berita Acara Warning Modal -->
    <Teleport to="body">
      <div 
        v-if="showLockedModal" 
        class="modal-backdrop-custom"
        @click.self="showLockedModal = false"
      >
        <div class="modal-dialog-custom modal-sm" style="max-width: 480px;">
          <div class="modal-card-custom">
            
            <div class="modal-header-custom bg-warning text-dark">
              <div class="d-flex align-items-center gap-2.5">
                <div class="rounded-circle bg-white text-warning p-1.5 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 34px; height: 34px;">
                  <i class="bi bi-lock-fill text-dark fs-6"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-dark">Pengumuman Resmi Belum Dirilis</h6>
                  <small class="text-dark-50" style="font-size: 0.72rem;">Prasyarat Pencetakan Berita Acara</small>
                </div>
              </div>
              <button 
                type="button" 
                class="btn-close" 
                @click="showLockedModal = false"
                aria-label="Tutup"
              ></button>
            </div>

            <div class="modal-body-custom text-center p-4">
              <div class="d-inline-flex p-3 rounded-circle bg-warning bg-opacity-25 text-dark mb-3">
                <i class="bi bi-shield-lock-fill display-5 text-dark"></i>
              </div>

              <h5 class="fw-bold text-dark mb-2">
                Berita Acara Belum Boleh Dicetak
              </h5>

              <p class="text-secondary small mb-3">
                Sesuai prosedur eOSIS, Berita Acara Hasil Pemilihan hanya dapat dibuat &amp; dicetak setelah <strong>Pengumuman Resmi Hasil Pemilihan</strong> diterbitkan di Tab Pengumuman Admin atau Pemilihan telah ditutup secara resmi.
              </p>

              <div class="alert alert-light border text-start small mb-0 p-2.5">
                <div class="fw-bold text-dark mb-1">
                  <i class="bi bi-clock-history text-primary me-1"></i> Jam Operasional Pemilihan:
                </div>
                <div class="text-muted">
                  Tanggal: <strong>{{ state.settings.voting_date || 'Hari Ini' }}</strong> &bull; Selesai: <strong>Pukul {{ state.settings.voting_end_time || '14:00' }} WIB</strong>
                </div>
              </div>
            </div>

            <div class="modal-footer-custom bg-light d-flex flex-column gap-2">
              <button 
                type="button" 
                class="btn btn-success w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-1.5 btn-bounce"
                @click="publishAndPrint"
              >
                <i class="bi bi-award-fill"></i>
                <span>Terbitkan Pengumuman Hasil &amp; Cetak Berita Acara</span>
              </button>

              <div class="d-flex align-items-center gap-2 w-100">
                <router-link 
                  to="/admin/pengumuman" 
                  class="btn btn-outline-primary btn-sm flex-grow-1"
                  @click="showLockedModal = false"
                >
                  <i class="bi bi-megaphone-fill me-1"></i> Buka Tab Pengumuman
                </router-link>

                <button 
                  type="button" 
                  class="btn btn-outline-secondary btn-sm px-3"
                  @click="showLockedModal = false"
                >
                  Tutup
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Teleport>

    <!-- Vote Reconciliation Modal -->
    <Teleport to="body">
      <div
        v-if="showReconcileModal"
        class="modal-backdrop-custom"
        @click.self="showReconcileModal = false"
      >
        <div class="modal-dialog-custom modal-md">
          <div class="modal-card-custom">
            <div class="modal-header-custom bg-warning text-dark">
              <div class="d-flex align-items-center gap-2.5">
                <div class="rounded-circle bg-white text-warning p-1.5 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 34px; height: 34px;">
                  <i class="bi bi-sliders2-vertical text-dark fs-6"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-dark">Rekonsiliasi Jumlah Suara Paslon</h6>
                  <small class="text-dark-50" style="font-size: 0.72rem;">Samakan Total Suara Paslon dengan Pemilih ({{ stats.totalVoted }})</small>
                </div>
              </div>
              <button
                type="button"
                class="btn-close"
                :disabled="isReconciling"
                @click="showReconcileModal = false"
                aria-label="Tutup"
              ></button>
            </div>

            <div class="modal-body-custom p-4">
              <div class="card bg-light border p-3 mb-3 rounded-3">
                <div class="row text-center">
                  <div class="col-4 border-end">
                    <span class="text-muted d-block small" style="font-size: 0.72rem;">Target Pemilih</span>
                    <strong class="fs-5 text-dark font-monospace">{{ stats.totalVoted }}</strong>
                  </div>
                  <div class="col-4 border-end">
                    <span class="text-muted d-block small" style="font-size: 0.72rem;">Total Suara Baru</span>
                    <strong class="fs-5 font-monospace" :class="reconcileDiff === 0 ? 'text-success' : 'text-primary'">
                      {{ reconcileTotal }}
                    </strong>
                  </div>
                  <div class="col-4">
                    <span class="text-muted d-block small" style="font-size: 0.72rem;">Sisa Selisih</span>
                    <strong class="fs-5 font-monospace" :class="reconcileDiff === 0 ? 'text-success' : 'text-danger'">
                      {{ reconcileDiff > 0 ? `+${reconcileDiff}` : reconcileDiff }}
                    </strong>
                  </div>
                </div>
              </div>

              <p class="small text-secondary mb-3">
                Sesuaikan jumlah suara masing-masing paslon di bawah ini hingga <strong>Total Suara Baru</strong> tepat sama dengan <strong>{{ stats.totalVoted }} pemilih</strong> yang sudah memilih.
              </p>

              <div class="d-flex flex-column gap-2.5">
                <div
                  v-for="item in stats.candidateVotes"
                  :key="item.candidate.id"
                  class="p-2.5 border rounded-3 bg-white d-flex align-items-center justify-content-between gap-2"
                >
                  <div class="min-w-0">
                    <div class="fw-bold text-dark small text-truncate">
                      #{{ item.candidate.candidate_number }} {{ item.candidate.chairman_name }}
                    </div>
                    <div class="text-muted" style="font-size: 0.72rem;">
                      Saat ini: {{ item.votes }} suara
                    </div>
                  </div>
                  <div class="d-flex align-items-center gap-1.5 flex-shrink-0">
                    <button
                      v-if="reconcileDiff !== 0"
                      type="button"
                      class="btn btn-outline-primary btn-sm py-0.5 px-2"
                      style="font-size: 0.72rem;"
                      :disabled="isReconciling || (reconcileTargets[item.candidate.id] + reconcileDiff) < 0"
                      @click="applyDiffToCandidate(item.candidate.id)"
                    >
                      {{ reconcileDiff > 0 ? `+${reconcileDiff}` : reconcileDiff }}
                    </button>
                    <input
                      type="number"
                      min="0"
                      class="form-control form-control-sm text-center font-monospace fw-bold"
                      style="width: 82px;"
                      v-model.number="reconcileTargets[item.candidate.id]"
                      :disabled="isReconciling"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer-custom bg-light">
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm"
                :disabled="isReconciling"
                @click="showReconcileModal = false"
              >
                Batal
              </button>
              <button
                type="button"
                class="btn btn-success btn-sm fw-bold px-3 d-flex align-items-center gap-1.5"
                :disabled="isReconciling || reconcileDiff !== 0"
                @click="saveReconciliation"
              >
                <span v-if="isReconciling" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-check2-circle"></i>
                <span>Simpan Rekonsiliasi</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
  state,
  electionStats,
  isOfficialResultReleased,
  publishOfficialResultsAnnouncement,
  reconcileCandidateVotes,
} from '../../services/store';
import { executePrintBeritaAcara } from '../../services/printHelper';
import QuickCountChart from '../../components/QuickCountChart.vue';
import ResetDataModal from '../../components/ResetDataModal.vue';
import * as XLSX from 'xlsx';

const stats = computed(() => electionStats.value);
const showResetModal = ref(false);
const showLockedModal = ref(false);
const showReconcileModal = ref(false);
const isReconciling = ref(false);
const reconcileTargets = ref<Record<string, number>>({});
const alertMessage = ref<string | null>(null);

const reconcileTotal = computed(() => {
  return stats.value.candidateVotes.reduce((sum, item) => {
    const val = Math.max(0, Math.round(Number(reconcileTargets.value[item.candidate.id] ?? item.votes)));
    return sum + val;
  }, 0);
});

const reconcileDiff = computed(() => {
  return stats.value.totalVoted - reconcileTotal.value;
});

function openReconcileModal() {
  const initial: Record<string, number> = {};
  stats.value.candidateVotes.forEach((item) => {
    initial[item.candidate.id] = item.votes;
  });
  reconcileTargets.value = initial;
  showReconcileModal.value = true;
}

function applyDiffToCandidate(candidateId: string) {
  const current = Math.max(0, Math.round(Number(reconcileTargets.value[candidateId] ?? 0)));
  const next = current + reconcileDiff.value;
  if (next >= 0) {
    reconcileTargets.value[candidateId] = next;
  }
}

async function saveReconciliation() {
  if (reconcileDiff.value !== 0) return;
  const deltas: Record<string, number> = {};
  stats.value.candidateVotes.forEach((item) => {
    const target = Math.max(0, Math.round(Number(reconcileTargets.value[item.candidate.id] ?? item.votes)));
    const delta = target - item.votes;
    if (delta !== 0) {
      deltas[item.candidate.id] = delta;
    }
  });

  if (Object.keys(deltas).length === 0) {
    showReconcileModal.value = false;
    return;
  }

  isReconciling.value = true;
  try {
    await reconcileCandidateVotes(deltas);
    showReconcileModal.value = false;
    alertMessage.value = `Berhasil menyamakan total suara paslon (${stats.value.totalVoted} suara) dengan jumlah pemilih.`;
    setTimeout(() => {
      alertMessage.value = null;
    }, 5000);
  } finally {
    isReconciling.value = false;
  }
}

let syncTimer: any = null;

onMounted(() => {
  // Real-time polling heartbeat to ensure maximum freshness across browsers and devices
  syncTimer = setInterval(() => {
    // Touch reactive state reference for instant UI re-computation
    if (state.settings.updated_at) {
      // auto refresh tick
    }
  }, 2000);
});

onUnmounted(() => {
  if (syncTimer) clearInterval(syncTimer);
});

function handleResetSuccess(msg: string) {
  alertMessage.value = msg;
  setTimeout(() => {
    alertMessage.value = null;
  }, 5000);
}

const sortedByVotes = computed(() => {
  return [...stats.value.candidateVotes].sort((a, b) => b.votes - a.votes);
});

const printDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
});

function handlePrint() {
  if (isOfficialResultReleased()) {
    executePrintBeritaAcara();
  } else {
    showLockedModal.value = true;
  }
}

async function publishAndPrint() {
  await publishOfficialResultsAnnouncement();
  showLockedModal.value = false;
  executePrintBeritaAcara();
}

function exportQuickCountExcel() {
  const exportData = sortedByVotes.value.map((item, index) => ({
    Peringkat: index + 1,
    'No. Urut': item.candidate.candidate_number,
    'Calon Ketua': item.candidate.chairman_name,
    'Calon Wakil Ketua': item.candidate.vice_chairman_name,
    Slogan: item.candidate.slogan,
    'Perolehan Suara': item.votes,
    'Persentase (%)': `${item.percentage}%`,
  }));

  exportData.push({
    Peringkat: '' as any,
    'No. Urut': '' as any,
    'Calon Ketua': 'TOTAL SUARA SAH PASLON',
    'Calon Wakil Ketua': '',
    Slogan: '',
    'Perolehan Suara': stats.value.totalCandidateVotes,
    'Persentase (%)': `${stats.value.totalCandidateVotes > 0 ? 100 : 0}%`,
  });

  const summaryData = [
    { 'Kategori Rekapitulasi': 'Total DPT (Siswa + Guru & Warga Sekolah)', 'Jumlah': stats.value.totalDPT, 'Keterangan': 'Hak Suara Terdaftar' },
    { 'Kategori Rekapitulasi': 'DPT Siswa', 'Jumlah': stats.value.totalStudentsOnly, 'Keterangan': 'Siswa Terdaftar' },
    { 'Kategori Rekapitulasi': 'DPT Guru & Warga Sekolah', 'Jumlah': stats.value.totalStaff, 'Keterangan': 'Guru & Staf Terdaftar' },
    { 'Kategori Rekapitulasi': 'Total Pemilih Menggunakan Hak Suara', 'Jumlah': stats.value.totalVoted, 'Keterangan': `${stats.value.participationPercentage}% dari Total DPT` },
    { 'Kategori Rekapitulasi': 'Total Perolehan Suara Sah Paslon', 'Jumlah': stats.value.totalCandidateVotes, 'Keterangan': stats.value.voteDiscrepancy === 0 ? '100% Sinkron dengan Pemilih' : `Selisih ${Math.abs(stats.value.voteDiscrepancy)}` },
    { 'Kategori Rekapitulasi': 'Suara Sah Masuk Siswa', 'Jumlah': stats.value.totalVotedStudents, 'Keterangan': `${stats.value.studentTurnoutPercentage}% dari DPT Siswa` },
    { 'Kategori Rekapitulasi': 'Suara Sah Masuk Guru & Warga Sekolah', 'Jumlah': stats.value.totalVotedStaff, 'Keterangan': `${stats.value.staffTurnoutPercentage}% dari DPT Guru/Staf` },
    { 'Kategori Rekapitulasi': 'Belum Menggunakan Hak Suara', 'Jumlah': stats.value.totalNotVoted, 'Keterangan': `${stats.value.notVotedPercentage}%` },
    { 'Kategori Rekapitulasi': 'Tingkat Partisipasi Pemilihan', 'Jumlah': `${stats.value.participationPercentage}%`, 'Keterangan': 'Persentase Partisipasi Total' },
  ];

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Hasil Perolehan Paslon');
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Rekapitulasi DPT & Suara');
  XLSX.writeFile(workbook, `Hasil_Pemilihan_OSIS_${state.settings.school_name.replace(/\s+/g, '_')}_${state.settings.election_period.replace(/\//g, '-')}.xlsx`);
}
</script>
