<template>
  <div class="animate-fade-in">
    
    <!-- Page Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
      <div>
        <h3 class="fw-bold text-dark mb-1">Kelola Calon Kandidat OSIS</h3>
        <p class="text-secondary mb-0">Pasangan calon Ketua dan Wakil Ketua OSIS Periode {{ state.settings.election_period }}</p>
      </div>

      <button 
        type="button" 
        class="btn btn-primary d-flex align-items-center gap-2 shadow-sm btn-bounce"
        @click="openAddModal"
      >
        <i class="bi bi-plus-circle-fill"></i>
        <span>Tambah Paslon Baru</span>
      </button>
    </div>

    <!-- Alert Notifications -->
    <div v-if="alertMessage" class="alert alert-success alert-dismissible fade show border-0 shadow-sm animate-fade-in" role="alert">
      <i class="bi bi-check-circle-fill me-2"></i> {{ alertMessage }}
      <button type="button" class="btn-close" @click="alertMessage = null"></button>
    </div>

    <!-- Candidates Grid -->
    <div v-if="state.candidates.length === 0" class="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
      <i class="bi bi-person-badge text-secondary display-4 mb-3"></i>
      <h5 class="fw-bold text-dark">Belum Ada Data Calon Kandidat</h5>
      <p class="text-muted">Klik tombol "Tambah Paslon Baru" di atas untuk mendaftarkan pasangan calon OSIS.</p>
    </div>

    <div v-else class="row g-4">
      <div 
        v-for="candidate in sortedCandidates" 
        :key="candidate.id" 
        class="col-12 col-md-6 col-xl-4"
      >
        <div class="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white d-flex flex-column position-relative card-hover">
          
          <!-- Top Candidate Number Badge -->
          <div class="position-absolute top-0 start-0 m-3 z-3">
            <div class="candidate-number-badge bg-primary text-white shadow-md">
              {{ candidate.candidate_number }}
            </div>
          </div>

          <!-- Action Buttons Overlay (Prominent & Always Clickable) -->
          <div class="position-absolute top-0 end-0 m-3 z-3 d-flex gap-2">
            <button 
              type="button" 
              class="btn btn-sm btn-light border rounded-pill shadow-sm d-flex align-items-center gap-1 px-2.5 py-1.5 btn-bounce" 
              title="Edit Kandidat"
              @click.stop="openEditModal(candidate)"
            >
              <i class="bi bi-pencil-fill text-primary"></i>
              <span class="small fw-semibold text-dark">Edit</span>
            </button>
            <button 
              type="button" 
              class="btn btn-sm btn-light border rounded-pill shadow-sm d-flex align-items-center gap-1 px-2.5 py-1.5 btn-bounce" 
              title="Hapus Kandidat"
              @click.stop="promptDeleteCandidate(candidate)"
            >
              <i class="bi bi-trash-fill text-danger"></i>
              <span class="small fw-semibold text-danger">Hapus</span>
            </button>
          </div>

          <!-- Photo (Standard 1080x1350 Canvas 4:5 Aspect Ratio) -->
          <div class="bg-light position-relative overflow-hidden" style="height: 270px; aspect-ratio: 4/5;">
            <img 
              v-if="candidate.photo_url"
              :src="candidate.photo_url" 
              :alt="`${candidate.chairman_name}`"
              class="w-100 h-100 object-fit-cover transition-transform"
              :style="{ objectPosition: candidate.photo_position || '50% 15%' }"
              @error="handleImgFallback"
            />
            <div v-else class="w-100 h-100 d-flex flex-column align-items-center justify-content-center text-secondary">
              <i class="bi bi-people display-4 mb-1"></i>
              <small>Belum ada foto</small>
            </div>

            <!-- Standard Aspect Ratio Badge -->
            <div class="position-absolute bottom-0 end-0 m-2 z-2">
              <span class="badge bg-dark bg-opacity-75 text-white fw-semibold" style="font-size: 0.65rem; backdrop-filter: blur(4px);">
                <i class="bi bi-aspect-ratio me-1"></i>1080×1350 (4:5)
              </span>
            </div>
          </div>

          <!-- Body -->
          <div class="card-body p-4 d-flex flex-column flex-grow-1">
            <div class="text-center mb-3">
              <h5 class="fw-bold text-dark mb-1">{{ candidate.chairman_name }}</h5>
              <div class="text-primary fw-semibold" style="font-size: 0.9rem;">
                &amp; {{ candidate.vice_chairman_name }}
              </div>
              <small class="text-muted d-block mt-0.5">Calon Ketua &amp; Wakil Ketua</small>
            </div>

            <!-- Slogan -->
            <div v-if="candidate.slogan" class="alert alert-light border py-2 px-3 text-center mb-3 bg-light rounded-3">
              <small class="fst-italic text-secondary">"{{ candidate.slogan }}"</small>
            </div>

            <!-- Visi -->
            <div class="mb-3">
              <div class="fw-bold text-dark small mb-1">
                <i class="bi bi-eye-fill text-primary me-1"></i> Visi:
              </div>
              <p class="text-secondary small mb-0 text-break" style="line-height: 1.4;">
                {{ candidate.vision || '-' }}
              </p>
            </div>

            <!-- Misi -->
            <div class="mb-3">
              <div class="fw-bold text-dark small mb-1">
                <i class="bi bi-card-checklist text-primary me-1"></i> Misi:
              </div>
              <ol v-if="getMissionArray(candidate.mission).length" class="ps-3 mb-0 small text-secondary">
                <li v-for="(m, i) in getMissionArray(candidate.mission)" :key="i" class="mb-1">{{ m }}</li>
              </ol>
              <span v-else class="text-muted small">-</span>
            </div>

            <!-- Program Kerja (ProKer) -->
            <div class="mb-3 flex-grow-1">
              <div class="fw-bold text-dark small mb-1">
                <i class="bi bi-briefcase-fill text-primary me-1"></i> Program Kerja (ProKer):
              </div>
              <ol v-if="getProgramsArray(candidate.programs).length" class="ps-3 mb-0 small text-secondary">
                <li v-for="(p, pIdx) in getProgramsArray(candidate.programs)" :key="pIdx" class="mb-1">{{ p }}</li>
              </ol>
              <span v-else class="text-muted small">-</span>
            </div>

            <!-- Vote Tally Badge -->
            <div class="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
              <span class="text-muted small">Perolehan Suara:</span>
              <span class="badge bg-success text-white fs-6 px-3 py-1.5 rounded-pill fw-bold shadow-xs">
                {{ candidate.votes_count || 0 }} Suara
              </span>
            </div>

          </div>

        </div>
      </div>
    </div>

    <!-- Modal Form Tambah / Edit Kandidat -->
    <Teleport to="body">
      <div 
        v-if="showModal" 
        class="modal-backdrop-custom"
        @click.self="closeModal"
      >
        <div class="modal-dialog-custom modal-lg">
          <div class="modal-card-custom">
            
            <!-- Modal Header -->
            <div class="modal-header-custom bg-primary text-white">
              <div class="d-flex align-items-center gap-2.5">
                <div class="rounded-circle bg-white text-primary p-2 d-flex align-items-center justify-content-center shadow-xs flex-shrink-0" style="width: 38px; height: 38px;">
                  <i :class="isEditMode ? 'bi bi-pencil-square text-primary' : 'bi bi-person-badge-fill text-primary'" class="fs-5"></i>
                </div>
                <div>
                  <h6 class="modal-title fw-bold mb-0 text-white">
                    {{ isEditMode ? 'Edit Calon Paslon OSIS' : 'Tambah Paslon OSIS Baru' }}
                  </h6>
                  <small class="text-white-50" style="font-size: 0.74rem;">Kandidat Ketua &amp; Wakil Ketua OSIS</small>
                </div>
              </div>
              <button type="button" class="btn-close btn-close-white" @click="closeModal" aria-label="Tutup"></button>
            </div>

            <form @submit.prevent="handleSaveCandidate" class="d-flex flex-column flex-grow-1 overflow-hidden m-0">
              <div class="modal-body-custom">
                
                <div class="row g-3">
                  <!-- Nomor Urut -->
                  <div class="col-12 col-sm-4">
                    <label for="candNumber" class="form-label fw-bold text-dark small">
                      Nomor Urut Paslon <span class="text-danger">*</span>
                    </label>
                    <input 
                      type="number" 
                      id="candNumber" 
                      v-model.number="formData.candidate_number" 
                      class="form-control form-control-lg fs-6" 
                      min="1" 
                      max="99" 
                      required
                    />
                  </div>

                  <!-- Foto Paslon (Database / Cloud Upload / URL) -->
                  <div class="col-12 col-sm-8">
                    <label class="form-label fw-bold text-dark small">
                      Unggah Foto Paslon (Rasio Canvas 1080 × 1350 px)
                    </label>
                    <div class="d-flex align-items-center gap-2">
                      <input 
                        type="file" 
                        ref="photoInputRef" 
                        class="form-control" 
                        accept="image/*"
                        @change="handlePhotoUpload"
                      />
                    </div>
                    <small v-if="isUploadingPhoto" class="text-primary d-block mt-1">
                      <span class="spinner-border spinner-border-sm me-1"></span> Mengunggah ke database cloud...
                    </small>
                    <small class="text-muted d-block mt-1" style="font-size: 0.74rem;">
                      <i class="bi bi-info-circle text-primary me-1"></i> Standar foto resmi paslon: Canvas 1080×1350 pixel (Rasio 4:5 Portrait).
                    </small>
                  </div>

                  <!-- Real-Time Smart Framing Adjuster (1080x1350 Canvas Preview Box) -->
                  <div v-if="formData.photo_url" class="col-12 my-2">
                    <div class="card border border-primary border-opacity-25 bg-primary bg-opacity-10 rounded-3 p-3">
                      <div class="d-flex align-items-center justify-content-between mb-2">
                        <span class="fw-bold text-dark small d-flex align-items-center gap-1.5">
                          <i class="bi bi-crop text-primary fs-6"></i>
                          <span>Sistem Smart Framing Setengah Badan (Canvas 1080×1350 px)</span>
                        </span>
                        <span class="badge bg-primary text-white font-monospace" style="font-size: 0.7rem;">
                          Rasio 4:5 (1080×1350)
                        </span>
                      </div>

                      <div class="row g-3 align-items-center">
                        <!-- Left: Live 1080x1350 Canvas Frame Box -->
                        <div class="col-12 col-md-5 text-center">
                          <div 
                            class="position-relative d-inline-block rounded-3 shadow-sm border border-secondary overflow-hidden bg-dark"
                            style="width: 190px; height: 237.5px; aspect-ratio: 4/5;"
                          >
                            <img 
                              :src="formData.photo_url" 
                              alt="Canvas Preview 1080x1350" 
                              class="w-100 h-100 object-fit-cover" 
                              :style="{ objectPosition: formData.photo_position }"
                              @error="handleImgFallback"
                            />
                            
                            <!-- Half-Body Guidelines Overlay -->
                            <div class="position-absolute top-0 start-0 w-100 h-100 pointer-events-none d-flex flex-column justify-content-between p-2">
                              <span class="badge bg-dark bg-opacity-75 text-warning text-start align-self-start border border-warning border-opacity-50" style="font-size: 0.6rem;">
                                <i class="bi bi-person-bounding-box me-1"></i> Setengah Badan
                              </span>
                              <div class="border-top border-warning border-dashed opacity-50 w-100"></div>
                            </div>
                          </div>
                          <div class="small text-muted mt-1" style="font-size: 0.72rem;">
                            Tampilan Otomatis Presisi di Bilik Suara
                          </div>
                        </div>

                        <!-- Right: Preset Buttons & Position Slider -->
                        <div class="col-12 col-md-7">
                          <label class="form-label text-dark fw-bold small mb-2">
                            Pilih Mode Posisi Fokus Otomatis:
                          </label>
                          
                          <div class="d-grid gap-1.5 mb-3">
                            <button 
                              type="button" 
                              class="btn btn-sm text-start d-flex align-items-center justify-content-between py-1.5 px-2.5 rounded-2"
                              :class="formData.photo_position === '50% 15%' ? 'btn-primary fw-bold shadow-xs' : 'btn-outline-secondary bg-white'"
                              @click="setPhotoPos('50% 15%')"
                            >
                              <span><i class="bi bi-person-bounding-box me-1"></i> Auto Setengah Badan (Top 15%)</span>
                              <i v-if="formData.photo_position === '50% 15%'" class="bi bi-check-circle-fill"></i>
                            </button>

                            <button 
                              type="button" 
                              class="btn btn-sm text-start d-flex align-items-center justify-content-between py-1.5 px-2.5 rounded-2"
                              :class="formData.photo_position === '50% 25%' ? 'btn-primary fw-bold shadow-xs' : 'btn-outline-secondary bg-white'"
                              @click="setPhotoPos('50% 25%')"
                            >
                              <span><i class="bi bi-person me-1"></i> Posisi Kepala &amp; Dada (Top 25%)</span>
                              <i v-if="formData.photo_position === '50% 25%'" class="bi bi-check-circle-fill"></i>
                            </button>

                            <button 
                              type="button" 
                              class="btn btn-sm text-start d-flex align-items-center justify-content-between py-1.5 px-2.5 rounded-2"
                              :class="formData.photo_position === '50% 50%' ? 'btn-primary fw-bold shadow-xs' : 'btn-outline-secondary bg-white'"
                              @click="setPhotoPos('50% 50%')"
                            >
                              <span><i class="bi bi-crosshair me-1"></i> Posisi Tengah (Center 50%)</span>
                              <i v-if="formData.photo_position === '50% 50%'" class="bi bi-check-circle-fill"></i>
                            </button>
                          </div>

                          <!-- Manual Vertical Slider -->
                          <div>
                            <div class="d-flex justify-content-between align-items-center mb-1">
                              <label class="form-label text-secondary small fw-semibold mb-0" style="font-size: 0.76rem;">
                                Geser Posisi Vertikal Manual:
                              </label>
                              <span class="badge bg-secondary font-monospace" style="font-size: 0.7rem;">
                                Y: {{ getPosYValue() }}%
                              </span>
                            </div>
                            <input 
                              type="range" 
                              class="form-range" 
                              min="0" 
                              max="100" 
                              step="1"
                              :value="getPosYValue()"
                              @input="onSliderPosChange"
                            />
                            <div class="d-flex justify-content-between text-muted" style="font-size: 0.65rem;">
                              <span>Atas (0%)</span>
                              <span>Tengah (50%)</span>
                              <span>Bawah (100%)</span>
                            </div>
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Nama Calon Ketua -->
                  <div class="col-12 col-sm-6">
                    <label for="chairmanName" class="form-label fw-bold text-dark small">
                      Nama Calon Ketua OSIS <span class="text-danger">*</span>
                    </label>
                    <input 
                      type="text" 
                      id="chairmanName" 
                      v-model="formData.chairman_name" 
                      class="form-control" 
                      placeholder="Contoh: Muhammad Farhan" 
                      required
                    />
                  </div>

                  <!-- Nama Calon Wakil Ketua -->
                  <div class="col-12 col-sm-6">
                    <label for="viceChairmanName" class="form-label fw-bold text-dark small">
                      Nama Calon Wakil Ketua OSIS <span class="text-danger">*</span>
                    </label>
                    <input 
                      type="text" 
                      id="viceChairmanName" 
                      v-model="formData.vice_chairman_name" 
                      class="form-control" 
                      placeholder="Contoh: Anindya Putri" 
                      required
                    />
                  </div>

                  <!-- Slogan / Tagline -->
                  <div class="col-12">
                    <label for="candSlogan" class="form-label fw-bold text-dark small">
                      Slogan / Tagline Paslon
                    </label>
                    <input 
                      type="text" 
                      id="candSlogan" 
                      v-model="formData.slogan" 
                      class="form-control" 
                      placeholder="Contoh: BERAKSI - Bersama Edukatif Responsif Adaptif Kolaboratif Solutif Inovatif" 
                    />
                  </div>

                  <!-- Visi -->
                  <div class="col-12">
                    <label for="candVision" class="form-label fw-bold text-dark small">
                      Visi Paslon <span class="text-danger">*</span>
                    </label>
                    <textarea 
                      id="candVision" 
                      v-model="formData.vision" 
                      class="form-control" 
                      rows="3" 
                      placeholder="Tuliskan visi utama pasangan calon..." 
                      required
                    ></textarea>
                  </div>

                  <!-- Misi (Textarea, tiap baris 1 poin misi) -->
                  <div class="col-12">
                    <label for="candMission" class="form-label fw-bold text-dark small">
                      Misi Paslon (Pisahkan tiap poin dengan Enter/Baris Baru) <span class="text-danger">*</span>
                    </label>
                    <textarea 
                      id="candMission" 
                      v-model="rawMissionText" 
                      class="form-control" 
                      rows="3" 
                      placeholder="1. Meningkatkan kegiatan ekstrakurikuler&#10;2. Mengoptimalkan wadah aspirasi siswa&#10;3. Menyelenggarakan festival seni dan teknologi" 
                      required
                    ></textarea>
                    <div class="form-text small">Tiap baris baru akan otomatis menjadi butir nomor misi.</div>
                  </div>

                  <!-- Program Kerja / ProKer (Textarea, tiap baris 1 butir nomor program kerja) -->
                  <div class="col-12">
                    <label for="candPrograms" class="form-label fw-bold text-dark small d-flex align-items-center justify-content-between">
                      <span><i class="bi bi-briefcase-fill text-primary me-1"></i> Program Kerja (ProKer) Unggulan</span>
                      <span v-if="parsedProgramsPreview.length > 0" class="badge bg-primary bg-opacity-10 text-primary font-monospace" style="font-size: 0.72rem;">
                        {{ parsedProgramsPreview.length }} Butir Program
                      </span>
                    </label>
                    <textarea 
                      id="candPrograms" 
                      v-model="rawProgramsText" 
                      class="form-control" 
                      rows="4" 
                      placeholder="Penyelenggaraan Pekan Olahraga & Seni (PORSENI) Antar Kelas&#10;Pengembangan Forum Aspirasi Siswa Digital&#10;Program Green School & Bank Sampah Sekolah&#10;Pelatihan Kepemimpinan & Kewirausahaan Siswa" 
                    ></textarea>
                    <div class="form-text small text-muted">
                      <i class="bi bi-info-circle text-primary me-1"></i>
                      Tiap baris baru akan otomatis menjadi butir nomor Program Kerja (ProKer) yang muncul pada bilik suara pemilihan.
                    </div>

                    <!-- Live Preview Butir Nomor ProKer -->
                    <div v-if="parsedProgramsPreview.length > 0" class="mt-2 p-2.5 bg-light rounded-3 border">
                      <div class="small fw-bold text-dark mb-1 d-flex align-items-center gap-1">
                        <i class="bi bi-check2-square text-success"></i>
                        <span>Pratinjau Nomor Butir ProKer:</span>
                      </div>
                      <ol class="ps-3 mb-0 small text-secondary" style="line-height: 1.4;">
                        <li v-for="(p, pIdx) in parsedProgramsPreview" :key="pIdx" class="mb-0.5">{{ p }}</li>
                      </ol>
                    </div>
                  </div>

                </div>

              </div>

              <div class="modal-footer-custom">
                <button type="button" class="btn btn-outline-secondary px-3" @click="closeModal" :disabled="isSaving || isUploadingPhoto">
                  Batal
                </button>
                <button type="submit" class="btn btn-primary px-4 fw-bold shadow-sm d-flex align-items-center gap-1.5" :disabled="isSaving || isUploadingPhoto">
                  <span v-if="isSaving" class="spinner-border spinner-border-sm" role="status"></span>
                  <i v-else :class="isEditMode ? 'bi bi-check2-circle' : 'bi bi-person-badge-fill'"></i>
                  <span>{{ isEditMode ? 'Simpan Perubahan' : 'Tambahkan Paslon' }}</span>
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
      title="Hapus Calon Kandidat"
      :message="`Apakah Anda yakin ingin menghapus Paslon No. ${candidateToDelete?.candidate_number}?`"
      :detail="candidateToDelete ? `${candidateToDelete.chairman_name} & ${candidateToDelete.vice_chairman_name}` : ''"
      :is-deleting="isDeleting"
      @confirm="executeDeleteCandidate"
      @cancel="showDeleteModal = false"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { state, addCandidate, updateCandidate, deleteCandidate, refreshFirestoreState } from '../../services/store';
import type { Candidate } from '../../types';
import ConfirmDeleteModal from '../../components/ConfirmDeleteModal.vue';

onMounted(async () => {
  if (state.candidates.length === 0) {
    try {
      await refreshFirestoreState();
    } catch (e) {
      console.warn('onMounted refreshFirestoreState warning:', e);
    }
  }
});

const showModal = ref(false);
const isEditMode = ref(false);
const currentCandidateId = ref<string | null>(null);
const isSaving = ref(false);
const isUploadingPhoto = ref(false);
const alertMessage = ref<string | null>(null);
const photoInputRef = ref<HTMLInputElement | null>(null);

// Delete modal state
const showDeleteModal = ref(false);
const candidateToDelete = ref<Candidate | null>(null);
const isDeleting = ref(false);

const rawMissionText = ref('');
const rawProgramsText = ref('');

const formData = ref({
  candidate_number: 1,
  chairman_name: '',
  vice_chairman_name: '',
  photo_url: '',
  photo_position: '50% 15%',
  slogan: '',
  vision: '',
  mission: [] as string[],
  programs: [] as string[],
});

const parsedProgramsPreview = computed(() => {
  return rawProgramsText.value
    .split('\n')
    .map(line => line.replace(/^[\d\.\-\*]\s*/, '').trim())
    .filter(line => line.length > 0);
});

function setPhotoPos(pos: string) {
  formData.value.photo_position = pos;
}

function getPosYValue(): number {
  if (!formData.value.photo_position) return 15;
  const match = formData.value.photo_position.match(/\d+%/g);
  if (match && match.length >= 2) {
    return parseInt(match[1], 10) || 15;
  }
  return 15;
}

function onSliderPosChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const val = parseInt(input.value, 10) || 0;
  formData.value.photo_position = `50% ${val}%`;
}

const sortedCandidates = computed(() => {
  return [...state.candidates].sort((a, b) => a.candidate_number - b.candidate_number);
});

function getMissionArray(mission: any): string[] {
  if (Array.isArray(mission)) return mission;
  if (typeof mission === 'string') {
    try {
      const parsed = JSON.parse(mission);
      return Array.isArray(parsed) ? parsed : [mission];
    } catch {
      return [mission];
    }
  }
  return [];
}

function getProgramsArray(programs: any): string[] {
  if (Array.isArray(programs)) return programs;
  if (typeof programs === 'string') {
    try {
      const parsed = JSON.parse(programs);
      return Array.isArray(parsed) ? parsed : [programs];
    } catch {
      return programs.split('\n').map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function handleImgFallback(e: Event) {
  const target = e.target as HTMLImageElement;
  target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80';
}

function openAddModal() {
  isEditMode.value = false;
  currentCandidateId.value = null;
  const nextNum = (state.candidates.length > 0 ? Math.max(...state.candidates.map(c => c.candidate_number)) : 0) + 1;
  formData.value = {
    candidate_number: nextNum,
    chairman_name: '',
    vice_chairman_name: '',
    photo_url: '',
    photo_position: '50% 15%',
    slogan: '',
    vision: '',
    mission: [],
    programs: [],
  };
  rawMissionText.value = '';
  rawProgramsText.value = '';
  showModal.value = true;
}

function openEditModal(cand: Candidate) {
  isEditMode.value = true;
  currentCandidateId.value = cand.id;
  const missionArr = getMissionArray(cand.mission);
  const programsArr = getProgramsArray(cand.programs);
  formData.value = {
    candidate_number: cand.candidate_number,
    chairman_name: cand.chairman_name,
    vice_chairman_name: cand.vice_chairman_name,
    photo_url: cand.photo_url || '',
    photo_position: cand.photo_position || '50% 15%',
    slogan: cand.slogan || '',
    vision: cand.vision || '',
    mission: [...missionArr],
    programs: [...programsArr],
  };
  rawMissionText.value = missionArr.join('\n');
  rawProgramsText.value = programsArr.join('\n');
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const maxHeight = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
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
        // Compress to high quality JPEG under 60KB
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handlePhotoUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;

  const file = input.files[0];
  isUploadingPhoto.value = true;
  try {
    const base64Url = await fileToDataUrl(file);
    formData.value.photo_url = base64Url;
    alertMessage.value = 'Foto berhasil diproses dan disimpan secara permanen di database.';
    setTimeout(() => (alertMessage.value = null), 3000);
  } catch (err: any) {
    alertMessage.value = 'Gagal memproses foto: ' + err?.message;
  } finally {
    isUploadingPhoto.value = false;
  }
}

async function handleSaveCandidate() {
  if (!formData.value.chairman_name.trim() || !formData.value.vice_chairman_name.trim() || !formData.value.vision.trim()) {
    alertMessage.value = 'Mohon lengkapi nama ketua, wakil ketua, dan visi paslon.';
    return;
  }

  const missionArray = rawMissionText.value
    .split('\n')
    .map(line => line.replace(/^[\d\.\-\*]\s*/, '').trim())
    .filter(line => line.length > 0);

  if (missionArray.length === 0) {
    alertMessage.value = 'Mohon masukkan minimal 1 poin misi paslon.';
    return;
  }

  const programsArray = rawProgramsText.value
    .split('\n')
    .map(line => line.replace(/^[\d\.\-\*]\s*/, '').trim())
    .filter(line => line.length > 0);

  isSaving.value = true;
  try {
    const payload = {
      candidate_number: Number(formData.value.candidate_number || 1),
      chairman_name: String(formData.value.chairman_name || '').trim(),
      vice_chairman_name: String(formData.value.vice_chairman_name || '').trim(),
      photo_url: String(formData.value.photo_url || '').trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
      photo_position: formData.value.photo_position || '50% 15%',
      slogan: String(formData.value.slogan || '').trim(),
      vision: String(formData.value.vision || '').trim(),
      mission: missionArray,
      programs: programsArray,
    };

    if (isEditMode.value && currentCandidateId.value) {
      await updateCandidate(currentCandidateId.value, payload);
      alertMessage.value = `Data Paslon No. ${payload.candidate_number} berhasil diperbarui`;
    } else {
      await addCandidate(payload);
      alertMessage.value = `Paslon No. ${payload.candidate_number} (${payload.chairman_name} & ${payload.vice_chairman_name}) berhasil didaftarkan`;
    }
    closeModal();
    setTimeout(() => (alertMessage.value = null), 3500);
  } catch (err: any) {
    alertMessage.value = 'Gagal menyimpan data calon kandidat: ' + err?.message;
  } finally {
    isSaving.value = false;
  }
}

function promptDeleteCandidate(cand: Candidate) {
  candidateToDelete.value = cand;
  showDeleteModal.value = true;
}

async function executeDeleteCandidate() {
  if (!candidateToDelete.value) return;

  isDeleting.value = true;
  try {
    const num = candidateToDelete.value.candidate_number;
    await deleteCandidate(candidateToDelete.value.id);
    showDeleteModal.value = false;
    alertMessage.value = `Paslon No. ${num} berhasil dihapus`;
    setTimeout(() => (alertMessage.value = null), 3500);
  } catch (err: any) {
    alertMessage.value = 'Gagal menghapus kandidat: ' + err?.message;
  } finally {
    isDeleting.value = false;
    candidateToDelete.value = null;
  }
}
</script>
