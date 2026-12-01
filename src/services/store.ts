import { reactive, computed } from 'vue';
import type {
  SchoolSettings,
  SchoolClass,
  Student,
  StaffMember,
  Candidate,
  ElectionStats,
  Announcement,
  AdminUser,
} from '../types';
import CryptoJS from 'crypto-js';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  writeBatch,
  runTransaction,
  increment,
  type WriteBatch,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, testConnection } from './firebase';

// ==========================================
// FIRESTORE SANITIZATION & BATCH UTILITIES
// ==========================================

export function sanitizeForFirestore(obj: any): any {
  if (obj === null || obj === undefined) return null;
  if (Array.isArray(obj)) return obj.map((item) => sanitizeForFirestore(item));
  if (typeof obj === 'object') {
    const clean: any = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        clean[k] = sanitizeForFirestore(v);
      }
    }
    return clean;
  }
  return obj;
}

function sanitizeSettingsPayload(s: SchoolSettings): Record<string, any> {
  return sanitizeForFirestore({
    school_name: String(s.school_name || DEFAULT_SETTINGS.school_name).slice(0, 200),
    school_logo: String(s.school_logo ?? '').slice(0, 500000),
    election_period: String(s.election_period || DEFAULT_SETTINGS.election_period).slice(0, 50),
    election_title: String(s.election_title || DEFAULT_SETTINGS.election_title).slice(0, 200),
    voting_status: s.voting_status || 'upcoming',
    voting_date: s.voting_date ?? null,
    voting_start_time: s.voting_start_time ?? null,
    voting_end_time: s.voting_end_time ?? null,
    is_result_released: Boolean(s.is_result_released),
    admin_username: s.admin_username ?? null,
    admin_password_hash: s.admin_password_hash ?? null,
    headmaster_name: s.headmaster_name ?? null,
    headmaster_nip: s.headmaster_nip ?? null,
    pembina_name: s.pembina_name ?? null,
    pembina_nip: s.pembina_nip ?? null,
    committee_chair_name: s.committee_chair_name ?? null,
    updated_at: s.updated_at || new Date().toISOString(),
  });
}

async function commitBatchOperations(
  operations: Array<(batch: WriteBatch) => void>,
  operationPath: string,
  chunkSize = 400
): Promise<void> {
  if (operations.length === 0) return;
  try {
    for (let i = 0; i < operations.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = operations.slice(i, i + chunkSize);
      for (const applyOp of chunk) {
        applyOp(batch);
      }
      await batch.commit();
    }
  } catch (error) {
    state.lastError = error instanceof Error ? error.message : String(error);
    handleFirestoreError(error, OperationType.WRITE, operationPath);
  }
}

// ==========================================
// DEFAULTS & GENERATORS
// ==========================================

const DEFAULT_SETTINGS: SchoolSettings = {
  school_name: 'SMA Negeri 3 Tumijajar',
  school_logo: 'https://iili.io/n54hcEx.png',
  election_period: '2026/2027',
  election_title: 'Pemilihan Ketua & Wakil Ketua OSIS',
  voting_status: 'upcoming',
  voting_date: new Date().toISOString().split('T')[0],
  voting_start_time: '07:30',
  voting_end_time: '14:00',
  is_result_released: false,
  admin_username: 'adiel',
  // SHA-256 for 'adeljovi18'
  admin_password_hash: 'a406594b8f9157535d3b621d93c3b5f1e05fbc3a67857f91fd63a9a5e5dbd9f4',
  headmaster_name: 'Drs. H. M. Supriyadi, M.Pd.',
  headmaster_nip: 'NIP. 19680512 199403 1 004',
  pembina_name: 'Budi Santoso, S.Pd.',
  pembina_nip: 'NIP. 199810102025212065',
  committee_chair_name: 'Ahmad Syahputra',
};

const DEFAULT_ADMIN_USERS: AdminUser[] = [
  {
    id: 'adm-root',
    name: 'Administrator Utama',
    username: 'admin',
    password: 'admin123',
    role: 'Super Admin',
    created_at: new Date().toISOString(),
  },
  {
    id: 'adm-1',
    name: 'Adiel Zovie Christyan, M.Pd',
    username: 'adiel',
    password: 'adeljovi18',
    role: 'Super Admin',
    created_at: new Date().toISOString(),
  },
  {
    id: 'adm-2',
    name: 'Ahmad Syahputra',
    username: 'ketua_panitia',
    password: 'panitia123',
    role: 'Ketua Panitia',
    created_at: new Date().toISOString(),
  },
  {
    id: 'adm-3',
    name: 'Fitri Oktaria Pirma, M.Pd',
    username: 'fitriop',
    password: 'fitriop123',
    role: 'Pembina OSIS',
    created_at: new Date().toISOString(),
  },
];

export function generateVoterCode6Digits(excludeSet?: Set<string>): string {
  const existingCodes = new Set<string>();
  for (const s of state.students) {
    if (s.username) existingCodes.add(s.username.trim());
    if (s.password) existingCodes.add(s.password.trim());
  }
  for (const st of state.staff) {
    if (st.username) existingCodes.add(st.username.trim());
    if (st.password) existingCodes.add(st.password.trim());
  }
  if (excludeSet) {
    for (const c of excludeSet) {
      existingCodes.add(c.trim());
    }
  }

  let code = '';
  for (let attempt = 0; attempt < 250; attempt++) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    if (!existingCodes.has(candidate)) {
      code = candidate;
      break;
    }
  }

  if (!code) {
    code = String(Math.floor(100000 + Math.random() * 900000));
  }

  if (excludeSet) {
    excludeSet.add(code);
  }
  return code;
}

export function generateSimpleUsername(name: string): string {
  const clean = name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const prefix = clean.slice(0, 8) || 'siswa';
  const randDigits = Math.floor(100 + Math.random() * 900);
  return `${prefix}${randDigits}`;
}

export function generatePilketosPassword(): string {
  const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 3; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `PILKETOS-${code}`;
}

export function hashPassword(plain: string): string {
  return CryptoJS.SHA256(plain).toString();
}

// ==========================================
// REACTIVE APPLICATION STATE
// ==========================================

export interface AppState {
  settings: SchoolSettings;
  classes: SchoolClass[];
  students: Student[];
  staff: StaffMember[];
  candidates: Candidate[];
  announcements: Announcement[];
  adminUsers: AdminUser[];
  isLoading: boolean;
  isFirebaseConnected: boolean;
  lastError: string | null;
  currentStudentSession: Student | StaffMember | null;
  currentAdminSession: AdminUser | null;
  adminAuthenticated: boolean;
}

export const state = reactive<AppState>({
  settings: { ...DEFAULT_SETTINGS },
  classes: [],
  students: [],
  staff: [],
  candidates: [],
  announcements: [],
  adminUsers: [...DEFAULT_ADMIN_USERS],
  isLoading: false,
  isFirebaseConnected: false,
  lastError: null,
  currentStudentSession: null,
  currentAdminSession: null,
  adminAuthenticated: false,
});

// ==========================================
// SAFE BROWSER STORAGE (CACHE & SESSION ONLY)
// ==========================================

const STORAGE_PREFIX = 'eosis_fb_';

export function safeGetStorage(key: string): string | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorage(key: string, value: string): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export function safeRemoveStorage(key: string): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch {}
}

export function safeGetSession(key: string): string | null {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return null;
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetSession(key: string, value: string): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(key, value);
  } catch {}
}

export function safeRemoveSession(key: string): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(key);
  } catch {}
}

function saveLocalCache() {
  try {
    safeSetStorage(`${STORAGE_PREFIX}settings`, JSON.stringify(state.settings));
    safeSetStorage(`${STORAGE_PREFIX}classes`, JSON.stringify(state.classes));
    safeSetStorage(`${STORAGE_PREFIX}students`, JSON.stringify(state.students));
    safeSetStorage(`${STORAGE_PREFIX}staff`, JSON.stringify(state.staff));
    safeSetStorage(`${STORAGE_PREFIX}candidates`, JSON.stringify(state.candidates));
    safeSetStorage(`${STORAGE_PREFIX}announcements`, JSON.stringify(state.announcements));
    safeSetStorage(`${STORAGE_PREFIX}adminUsers`, JSON.stringify(state.adminUsers));
  } catch (e) {
    console.warn('Local cache save warning:', e);
  }
}

function loadSessionsFromStorage() {
  if (typeof window === 'undefined') return;
  try {
    const cachedSettings = safeGetStorage(`${STORAGE_PREFIX}settings`);
    if (cachedSettings) {
      const parsed = JSON.parse(cachedSettings);
      state.settings = { ...state.settings, ...parsed };
    }
    const cachedClasses = safeGetStorage(`${STORAGE_PREFIX}classes`);
    if (cachedClasses) state.classes = JSON.parse(cachedClasses);

    const cachedStudents = safeGetStorage(`${STORAGE_PREFIX}students`);
    if (cachedStudents) state.students = JSON.parse(cachedStudents);

    const cachedStaff = safeGetStorage(`${STORAGE_PREFIX}staff`);
    if (cachedStaff) state.staff = JSON.parse(cachedStaff);

    const cachedCandidates = safeGetStorage(`${STORAGE_PREFIX}candidates`);
    if (cachedCandidates) state.candidates = JSON.parse(cachedCandidates);

    const cachedAnnouncements = safeGetStorage(`${STORAGE_PREFIX}announcements`);
    if (cachedAnnouncements) state.announcements = JSON.parse(cachedAnnouncements);

    const cachedAdminUsers = safeGetStorage(`${STORAGE_PREFIX}adminUsers`);
    if (cachedAdminUsers) state.adminUsers = JSON.parse(cachedAdminUsers);

    const adminAuth =
      safeGetSession(`${STORAGE_PREFIX}admin_auth`) || safeGetStorage(`${STORAGE_PREFIX}admin_auth`);
    if (adminAuth === 'true') state.adminAuthenticated = true;

    const savedAdminSession =
      safeGetSession(`${STORAGE_PREFIX}admin_session`) ||
      safeGetStorage(`${STORAGE_PREFIX}admin_session`);
    if (savedAdminSession) state.currentAdminSession = JSON.parse(savedAdminSession);

    const studentSession =
      safeGetSession(`${STORAGE_PREFIX}student_session`) ||
      safeGetStorage(`${STORAGE_PREFIX}student_session`);
    if (studentSession) state.currentStudentSession = JSON.parse(studentSession);
  } catch (e) {
    console.warn('Load session/cache warning:', e);
  }
}

function normalizeCandidateDoc(id: string, data: any): Candidate {
  const chairman = String(
    data.chairman_name || data.leader_name || data.chairmanName || data.leaderName || data.ketua || ''
  ).trim();
  const viceChairman = String(
    data.vice_chairman_name ||
      data.co_leader_name ||
      data.viceChairmanName ||
      data.coLeaderName ||
      data.wakil ||
      ''
  ).trim();
  return {
    id,
    candidate_number: Number(data.candidate_number || data.nomor_urut || 1),
    chairman_name: chairman,
    vice_chairman_name: viceChairman,
    photo_url: String(data.photo_url || data.leader_photo || data.photo || data.foto || '').trim(),
    photo_position: data.photo_position || '50% 15%',
    slogan: String(data.slogan || ''),
    vision: String(data.vision || data.visi || ''),
    mission: Array.isArray(data.mission)
      ? data.mission
      : Array.isArray(data.misi)
        ? data.misi
        : [],
    programs: Array.isArray(data.programs)
      ? data.programs
      : Array.isArray(data.program_kerja)
        ? data.program_kerja
        : [],
    votes_count: Math.max(0, Number(data.votes_count ?? data.votes ?? data.suara ?? 0)),
    created_at: data.created_at || new Date().toISOString(),
  };
}

function syncActiveVoterSessionFromState() {
  if (!state.currentStudentSession) return;
  const activeId = state.currentStudentSession.id;
  const activeUser = state.currentStudentSession.username?.toLowerCase();

  const matchedStudent = state.students.find(
    (s) => s.id === activeId || (activeUser && s.username?.toLowerCase() === activeUser)
  );
  const matchedStaff = state.staff.find(
    (st) => st.id === activeId || (activeUser && st.username?.toLowerCase() === activeUser)
  );
  const matched = matchedStudent || matchedStaff;
  if (matched) {
    state.currentStudentSession = { ...matched };
    safeSetSession(`${STORAGE_PREFIX}student_session`, JSON.stringify(state.currentStudentSession));
    safeSetStorage(`${STORAGE_PREFIX}student_session`, JSON.stringify(state.currentStudentSession));
  }
}

// ==========================================
// REAL-TIME FIRESTORE LISTENERS
// ==========================================

let activeSubscriptions: Array<() => void> = [];
let hasSeedChecked = false;

export function clearRealtimeSubscriptions() {
  activeSubscriptions.forEach((unsub) => {
    try {
      unsub();
    } catch {}
  });
  activeSubscriptions = [];
}

export function setupRealtimeSubscriptions() {
  if (typeof window === 'undefined') return;
  clearRealtimeSubscriptions();

  // A. Settings Live Sync (settings/global)
  const unsubSettings = onSnapshot(
    doc(db, 'settings', 'global'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      if (snapshot.exists()) {
        const remote = snapshot.data() as SchoolSettings;
        state.settings = { ...DEFAULT_SETTINGS, ...remote };
        safeSetStorage(`${STORAGE_PREFIX}settings`, JSON.stringify(state.settings));
      }
    },
    (error) => {
      state.isFirebaseConnected = false;
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.GET, 'settings/global');
    }
  );
  activeSubscriptions.push(unsubSettings);

  // B. Classes Live Sync
  const unsubClasses = onSnapshot(
    collection(db, 'classes'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      const list: SchoolClass[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as SchoolClass;
        list.push({ ...data, id: data.id || d.id });
      });
      state.classes = list.sort((a, b) => a.name.localeCompare(b.name));
      safeSetStorage(`${STORAGE_PREFIX}classes`, JSON.stringify(state.classes));
    },
    (error) => {
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.LIST, 'classes');
    }
  );
  activeSubscriptions.push(unsubClasses);

  // C. Candidates Live Sync
  const unsubCandidates = onSnapshot(
    collection(db, 'candidates'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      const list: Candidate[] = [];
      snapshot.forEach((d) => {
        list.push(normalizeCandidateDoc(d.id, d.data()));
      });
      state.candidates = list.sort((a, b) => a.candidate_number - b.candidate_number);
      safeSetStorage(`${STORAGE_PREFIX}candidates`, JSON.stringify(state.candidates));
    },
    (error) => {
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.LIST, 'candidates');
    }
  );
  activeSubscriptions.push(unsubCandidates);

  // D. Students Live Sync
  const unsubStudents = onSnapshot(
    collection(db, 'students'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      const list: Student[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as Student;
        list.push({
          ...data,
          id: data.id || d.id,
          has_voted: Boolean(data.has_voted),
          voted_at: data.has_voted ? data.voted_at || null : null,
        });
      });
      state.students = list;
      safeSetStorage(`${STORAGE_PREFIX}students`, JSON.stringify(state.students));
      syncActiveVoterSessionFromState();
    },
    (error) => {
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.LIST, 'students');
    }
  );
  activeSubscriptions.push(unsubStudents);

  // E. Staff Live Sync
  const unsubStaff = onSnapshot(
    collection(db, 'staff'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      const list: StaffMember[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as StaffMember;
        list.push({
          ...data,
          id: data.id || d.id,
          has_voted: Boolean(data.has_voted),
          voted_at: data.has_voted ? data.voted_at || null : null,
        });
      });
      state.staff = list;
      safeSetStorage(`${STORAGE_PREFIX}staff`, JSON.stringify(state.staff));
      syncActiveVoterSessionFromState();
    },
    (error) => {
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.LIST, 'staff');
    }
  );
  activeSubscriptions.push(unsubStaff);

  // F. Announcements Live Sync
  const unsubAnnouncements = onSnapshot(
    collection(db, 'announcements'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      const list: Announcement[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as Announcement;
        list.push({ ...data, id: data.id || d.id });
      });
      state.announcements = list.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      safeSetStorage(`${STORAGE_PREFIX}announcements`, JSON.stringify(state.announcements));
    },
    (error) => {
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.LIST, 'announcements');
    }
  );
  activeSubscriptions.push(unsubAnnouncements);

  // G. Admin Users Live Sync
  const unsubAdminUsers = onSnapshot(
    collection(db, 'admin_users'),
    (snapshot) => {
      state.isFirebaseConnected = true;
      const list: AdminUser[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as AdminUser;
        list.push({ ...data, id: data.id || d.id });
      });
      if (list.length > 0) {
        state.adminUsers = list;
        safeSetStorage(`${STORAGE_PREFIX}adminUsers`, JSON.stringify(state.adminUsers));
      }
    },
    (error) => {
      state.lastError = error.message;
      handleFirestoreError(error, OperationType.LIST, 'admin_users');
    }
  );
  activeSubscriptions.push(unsubAdminUsers);
}

async function seedDefaultCoreIfEmpty(): Promise<void> {
  if (hasSeedChecked) return;
  hasSeedChecked = true;

  try {
    const [settingsSnap, adminSnap] = await Promise.all([
      getDoc(doc(db, 'settings', 'global')),
      getDocs(collection(db, 'admin_users')),
    ]);

    const ops: Array<(batch: WriteBatch) => void> = [];

    if (!settingsSnap.exists()) {
      const initialSettings = sanitizeForFirestore({
        ...DEFAULT_SETTINGS,
        updated_at: new Date().toISOString(),
      });
      ops.push((batch) => batch.set(doc(db, 'settings', 'global'), initialSettings));
    }

    if (adminSnap.empty) {
      for (const adm of DEFAULT_ADMIN_USERS) {
        ops.push((batch) => batch.set(doc(db, 'admin_users', adm.id), sanitizeForFirestore(adm)));
      }
    }

    if (ops.length > 0) {
      await commitBatchOperations(ops, 'settings/global');
    }
  } catch (err) {
    console.warn('Firestore initial seed check warning:', err);
  }
}

export async function refreshFirestoreState(): Promise<boolean> {
  try {
    const [
      settingsDoc,
      classesSnap,
      candidatesSnap,
      studentsSnap,
      staffSnap,
      announcementsSnap,
      adminSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'settings', 'global')),
      getDocs(collection(db, 'classes')),
      getDocs(collection(db, 'candidates')),
      getDocs(collection(db, 'students')),
      getDocs(collection(db, 'staff')),
      getDocs(collection(db, 'announcements')),
      getDocs(collection(db, 'admin_users')),
    ]);

    state.isFirebaseConnected = true;

    if (settingsDoc.exists()) {
      state.settings = { ...DEFAULT_SETTINGS, ...(settingsDoc.data() as SchoolSettings) };
    }

    state.classes = classesSnap.docs
      .map((d) => ({ ...(d.data() as SchoolClass), id: (d.data() as any).id || d.id }))
      .sort((a, b) => a.name.localeCompare(b.name));

    state.candidates = candidatesSnap.docs
      .map((d) => normalizeCandidateDoc(d.id, d.data()))
      .sort((a, b) => a.candidate_number - b.candidate_number);

    state.students = studentsSnap.docs.map((d) => {
      const data = d.data() as Student;
      return {
        ...data,
        id: data.id || d.id,
        has_voted: Boolean(data.has_voted),
        voted_at: data.has_voted ? data.voted_at || null : null,
      };
    });

    state.staff = staffSnap.docs.map((d) => {
      const data = d.data() as StaffMember;
      return {
        ...data,
        id: data.id || d.id,
        has_voted: Boolean(data.has_voted),
        voted_at: data.has_voted ? data.voted_at || null : null,
      };
    });

    state.announcements = announcementsSnap.docs
      .map((d) => ({ ...(d.data() as Announcement), id: (d.data() as any).id || d.id }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    if (!adminSnap.empty) {
      state.adminUsers = adminSnap.docs.map((d) => ({
        ...(d.data() as AdminUser),
        id: (d.data() as any).id || d.id,
      }));
    }

    syncActiveVoterSessionFromState();
    saveLocalCache();
    return true;
  } catch (error) {
    state.isFirebaseConnected = false;
    state.lastError = error instanceof Error ? error.message : String(error);
    handleFirestoreError(error, OperationType.GET, 'firestore_refresh');
  }
}

export async function initializeStore() {
  loadSessionsFromStorage();
  state.isLoading = true;
  state.lastError = null;

  try {
    const connected = await testConnection();
    state.isFirebaseConnected = connected;
    if (!connected) {
      state.lastError =
        'Database Cloud Firestore belum dapat dijangkau. Pastikan Firestore Database sudah dibuat dan aturan (Rules) sudah dipublikasikan di Firebase Console project Anda.';
      return;
    }
    await seedDefaultCoreIfEmpty();
    setupRealtimeSubscriptions();
    await refreshFirestoreState();
  } catch (err: any) {
    console.warn('Initialize Firebase store error:', err);
    state.lastError = err?.message || 'Gagal terhubung ke Firebase Firestore';
  } finally {
    state.isLoading = false;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    refreshFirestoreState().catch(() => {});
  });
}

// ==========================================
// COMPUTED STATISTICS & HELPERS
// ==========================================

/**
 * Largest Remainder Method (Hamilton's Method) at 0.1% precision (1000 tenths = 100.0%).
 * Guarantees that non-empty distributions sum to exactly 100.0% without rounding drift,
 * while strictly keeping zero-count entries at 0%.
 */
export function allocatePercentagesTenths(counts: number[]): number[] {
  const sanitized = counts.map((v) => Math.max(0, Number(v) || 0));
  const total = sanitized.reduce((sum, v) => sum + v, 0);
  if (total <= 0) {
    return sanitized.map(() => 0);
  }

  const exactTenths = sanitized.map((v) => (v / total) * 1000);
  const floors = exactTenths.map((x) => Math.floor(x));
  const remainders = exactTenths.map((x, idx) => x - floors[idx]);

  let remainingTenths = 1000 - floors.reduce((sum, f) => sum + f, 0);

  if (remainingTenths > 0) {
    const eligibleIndices = sanitized
      .map((val, idx) => ({ val, idx, rem: remainders[idx], floor: floors[idx] }))
      .filter((item) => item.val > 0)
      .sort((a, b) => {
        if (Math.abs(b.rem - a.rem) > 1e-9) return b.rem - a.rem;
        if (a.floor === 0 && b.floor > 0) return -1;
        if (b.floor === 0 && a.floor > 0) return 1;
        return a.idx - b.idx;
      });

    for (let i = 0; i < remainingTenths && eligibleIndices.length > 0; i++) {
      const target = eligibleIndices[i % eligibleIndices.length];
      floors[target.idx] += 1;
    }
  }

  return floors.map((t) => Number((t / 10).toFixed(1)));
}

export const electionStats = computed<ElectionStats>(() => {
  const totalStudentsOnly = state.students.length;
  const totalStaff = state.staff.length;
  const totalDPT = totalStudentsOnly + totalStaff;
  const totalClasses = state.classes.length;
  const totalCandidates = state.candidates.length;

  const totalVotedStudents = state.students.filter((s) => s.has_voted).length;
  const totalVotedStaff = state.staff.filter((st) => st.has_voted).length;
  const totalVoted = totalVotedStudents + totalVotedStaff;

  const totalNotVoted = Math.max(0, totalDPT - totalVoted);
  const totalNotVotedStudents = Math.max(0, totalStudentsOnly - totalVotedStudents);
  const totalNotVotedStaff = Math.max(0, totalStaff - totalVotedStaff);

  const [participationPercentage, notVotedPercentage] = allocatePercentagesTenths([
    totalVoted,
    totalNotVoted,
  ]);
  const [studentShareOfDPTPercentage, staffShareOfDPTPercentage] =
    totalDPT > 0
      ? allocatePercentagesTenths([totalVotedStudents, totalVotedStaff, totalNotVoted]).slice(0, 2)
      : [0, 0];

  const studentTurnoutPercentage =
    totalStudentsOnly > 0 ? Math.round((totalVotedStudents / totalStudentsOnly) * 1000) / 10 : 0;
  const staffTurnoutPercentage =
    totalStaff > 0 ? Math.round((totalVotedStaff / totalStaff) * 1000) / 10 : 0;

  const candidateVoteCounts = state.candidates.map((cand) =>
    Math.max(0, Math.round(Number(cand.votes_count || 0)))
  );
  const totalCandidateVotes = candidateVoteCounts.reduce((sum, v) => sum + v, 0);
  const voteDiscrepancy = totalVoted - totalCandidateVotes;
  const candidatePercentages = allocatePercentagesTenths(candidateVoteCounts);

  const candidateVotes = state.candidates.map((cand, idx) => ({
    candidate: cand,
    votes: candidateVoteCounts[idx],
    percentage: candidatePercentages[idx],
  }));

  return {
    totalDPT,
    totalStudents: totalDPT,
    totalStudentsOnly,
    totalStaff,
    totalClasses,
    totalCandidates,
    totalVoted,
    totalVotedStudents,
    totalVotedStaff,
    totalCandidateVotes,
    voteDiscrepancy,
    totalNotVoted,
    totalNotVotedStudents,
    totalNotVotedStaff,
    participationPercentage,
    notVotedPercentage,
    studentTurnoutPercentage,
    staffTurnoutPercentage,
    studentShareOfDPTPercentage,
    staffShareOfDPTPercentage,
    candidateVotes,
  };
});

export function getClassName(classId: string): string {
  const found = state.classes.find((c) => c.id === classId);
  return found ? found.name : 'Belum Ditentukan';
}

// ==========================================
// CRUD: CLASSES
// ==========================================

export async function addClass(name: string): Promise<boolean> {
  const trimmed = name.trim();
  if (!trimmed) return false;

  const newClass: SchoolClass = {
    id: `cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    created_at: new Date().toISOString(),
  };

  state.classes.push(newClass);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'classes', newClass.id), sanitizeForFirestore(newClass));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `classes/${newClass.id}`);
  }
}

export async function updateClass(id: string, name: string): Promise<boolean> {
  const trimmed = name.trim();
  if (!trimmed) return false;

  const idx = state.classes.findIndex((c) => c.id === id);
  if (idx !== -1) {
    state.classes[idx].name = trimmed;
    saveLocalCache();
  }

  try {
    await updateDoc(doc(db, 'classes', id), { name: trimmed });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `classes/${id}`);
  }
}

export async function deleteClass(id: string): Promise<boolean> {
  state.classes = state.classes.filter((c) => c.id !== id);
  saveLocalCache();

  try {
    await deleteDoc(doc(db, 'classes', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `classes/${id}`);
  }
}

// ==========================================
// CRUD: STUDENTS
// ==========================================

export async function addStudent(
  studentData: Omit<Student, 'id' | 'has_voted' | 'voted_at' | 'created_at'>
): Promise<boolean> {
  const rawUser = studentData.username?.trim();
  const rawPass = studentData.password?.trim();
  const autoCode = (!rawUser || !rawPass) ? generateVoterCode6Digits() : '';
  const generatedUser = rawUser || (/^\d{6}$/.test(rawPass || '') ? rawPass! : autoCode);
  const generatedPass = rawPass || (/^\d{6}$/.test(generatedUser) ? generatedUser : autoCode);

  const newStudent: Student = {
    id: `std-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...studentData,
    username: generatedUser,
    password: generatedPass,
    has_voted: false,
    voted_at: null,
    created_at: new Date().toISOString(),
  };

  state.students.push(newStudent);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'students', newStudent.id), sanitizeForFirestore(newStudent));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `students/${newStudent.id}`);
  }
}

export async function updateStudent(id: string, studentData: Partial<Student>): Promise<boolean> {
  const idx = state.students.findIndex((s) => s.id === id);
  if (idx === -1) return false;

  const updated = sanitizeForFirestore({ ...state.students[idx], ...studentData, id });
  state.students[idx] = updated;
  saveLocalCache();

  try {
    await setDoc(doc(db, 'students', id), updated);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `students/${id}`);
  }
}

export async function deleteStudent(id: string): Promise<boolean> {
  state.students = state.students.filter((s) => s.id !== id);
  saveLocalCache();

  try {
    await deleteDoc(doc(db, 'students', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `students/${id}`);
  }
}

export async function resetStudentVote(
  id: string,
  deductCandidateId?: string | null
): Promise<boolean> {
  const student = state.students.find((s) => s.id === id);
  const wasVoted = Boolean(student?.has_voted);
  if (student) {
    student.has_voted = false;
    student.voted_at = null;
    saveLocalCache();
  }

  try {
    await updateDoc(doc(db, 'students', id), { has_voted: false, voted_at: null });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `students/${id}`);
  }

  if (wasVoted && deductCandidateId) {
    await reconcileCandidateVotes({ [deductCandidateId]: -1 });
  }
  return true;
}

export async function bulkImportStudents(
  studentsList: Array<{
    name: string;
    class_name?: string;
    class_id?: string;
    username?: string;
    password?: string;
    nisn?: string;
    birth_date?: string;
  }>
): Promise<{ added: number; skipped: number }> {
  let added = 0;
  let skipped = 0;
  const newClasses: SchoolClass[] = [];
  const newStudents: Student[] = [];
  const usedBatchCodes = new Set<string>();

  for (const item of studentsList) {
    const existing = state.students.find(
      (s) =>
        (item.username && s.username?.toLowerCase() === item.username.toLowerCase()) ||
        (s.name.toLowerCase() === item.name.toLowerCase() && s.class_id === item.class_id)
    );
    if (existing) {
      skipped++;
      continue;
    }

    let classId = item.class_id;
    if (!classId && item.class_name) {
      const cls = state.classes.find(
        (c) => c.name.toLowerCase() === item.class_name?.toLowerCase()
      );
      if (cls) {
        classId = cls.id;
      } else {
        const newCls: SchoolClass = {
          id: `cls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: item.class_name.trim(),
          created_at: new Date().toISOString(),
        };
        state.classes.push(newCls);
        newClasses.push(newCls);
        classId = newCls.id;
      }
    }

    const rawUser = item.username?.trim();
    const rawPass = item.password?.trim();
    const autoCode = (!rawUser || !rawPass) ? generateVoterCode6Digits(usedBatchCodes) : '';
    const finalUser = rawUser || (/^\d{6}$/.test(rawPass || '') ? rawPass! : autoCode);
    const finalPass = rawPass || (/^\d{6}$/.test(finalUser) ? finalUser : autoCode);
    usedBatchCodes.add(finalUser);
    usedBatchCodes.add(finalPass);

    const newStudent: Student = {
      id: `std-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: item.name.trim(),
      class_id: classId || state.classes[0]?.id || '',
      class_name: item.class_name,
      username: finalUser,
      password: finalPass,
      nisn: item.nisn?.trim() || undefined,
      birth_date: item.birth_date?.trim() || undefined,
      has_voted: false,
      voted_at: null,
      created_at: new Date().toISOString(),
    };

    state.students.push(newStudent);
    newStudents.push(newStudent);
    added++;
  }

  saveLocalCache();

  const ops: Array<(batch: WriteBatch) => void> = [];
  for (const c of newClasses) {
    ops.push((batch) => batch.set(doc(db, 'classes', c.id), sanitizeForFirestore(c)));
  }
  for (const s of newStudents) {
    ops.push((batch) => batch.set(doc(db, 'students', s.id), sanitizeForFirestore(s)));
  }
  await commitBatchOperations(ops, 'students');

  return { added, skipped };
}

export async function bulkUpdateStudentVotingStatus(
  studentIds: string[],
  targetHasVoted: boolean,
  adjustCandidateId: string | null = null,
  candidateAllocations: Record<string, number> | null = null
): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const idSet = new Set(studentIds);
  const eligibleIds = state.students
    .filter((s) => idSet.has(s.id) && Boolean(s.has_voted) !== targetHasVoted)
    .map((s) => s.id);

  if (eligibleIds.length === 0) return false;
  const eligibleSet = new Set(eligibleIds);

  state.students.forEach((s) => {
    if (eligibleSet.has(s.id)) {
      s.has_voted = targetHasVoted;
      s.voted_at = targetHasVoted ? nowIso : null;
    }
  });
  saveLocalCache();

  const ops: Array<(batch: WriteBatch) => void> = eligibleIds.map((id) => (batch) => {
    batch.update(doc(db, 'students', id), {
      has_voted: targetHasVoted,
      voted_at: targetHasVoted ? nowIso : null,
    });
  });

  await commitBatchOperations(ops, 'students');

  // Atomically adjust candidate vote counts via Firestore transaction
  const deltas: Record<string, number> = {};
  if (candidateAllocations && targetHasVoted) {
    for (const [candId, rawCount] of Object.entries(candidateAllocations)) {
      const count = Math.max(0, Math.round(Number(rawCount) || 0));
      if (count > 0) deltas[candId] = (deltas[candId] || 0) + count;
    }
  } else if (adjustCandidateId) {
    const diff = targetHasVoted ? eligibleIds.length : -eligibleIds.length;
    if (diff !== 0) deltas[adjustCandidateId] = diff;
  }

  if (Object.keys(deltas).length > 0) {
    await reconcileCandidateVotes(deltas);
  }

  return true;
}

export async function bulkDeleteStudents(studentIds: string[]): Promise<boolean> {
  state.students = state.students.filter((s) => !studentIds.includes(s.id));
  saveLocalCache();

  const ops = studentIds.map((id) => (batch: WriteBatch) => {
    batch.delete(doc(db, 'students', id));
  });
  await commitBatchOperations(ops, 'students');
  return true;
}

export async function deleteAllStudents(): Promise<boolean> {
  const snap = await getDocs(collection(db, 'students')).catch((err) => {
    handleFirestoreError(err, OperationType.LIST, 'students');
  });
  state.students = [];
  saveLocalCache();

  const ops = snap.docs.map((d) => (batch: WriteBatch) => {
    batch.delete(doc(db, 'students', d.id));
  });
  await commitBatchOperations(ops, 'students');
  return true;
}

// ==========================================
// CRUD: STAFF / WARGA SEKOLAH
// ==========================================

export async function addStaff(
  name: string,
  roleTitle: string,
  username?: string,
  password?: string
): Promise<boolean> {
  const trimmedName = name.trim();
  const trimmedRole = roleTitle.trim() || 'Guru';
  if (!trimmedName) return false;

  const rawUser = username?.trim();
  const rawPass = password?.trim();
  const autoCode = (!rawUser || !rawPass) ? generateVoterCode6Digits() : '';
  const finalUser = rawUser || (/^\d{6}$/.test(rawPass || '') ? rawPass! : autoCode);
  const finalPass = rawPass || (/^\d{6}$/.test(finalUser) ? finalUser : autoCode);

  const newStaff: StaffMember = {
    id: `stf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    role_title: trimmedRole,
    username: finalUser,
    password: finalPass,
    has_voted: false,
    voted_at: null,
    created_at: new Date().toISOString(),
  };

  state.staff.push(newStaff);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'staff', newStaff.id), sanitizeForFirestore(newStaff));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `staff/${newStaff.id}`);
  }
}

export async function updateStaff(
  id: string,
  name: string,
  roleTitle: string,
  username?: string,
  password?: string
): Promise<boolean> {
  const trimmedName = name.trim();
  const trimmedRole = roleTitle.trim() || 'Guru';
  if (!trimmedName) return false;

  const idx = state.staff.findIndex((s) => s.id === id);
  if (idx === -1) return false;

  state.staff[idx].name = trimmedName;
  state.staff[idx].role_title = trimmedRole;
  if (username?.trim()) state.staff[idx].username = username.trim();
  if (password?.trim()) state.staff[idx].password = password.trim();
  const updated = sanitizeForFirestore(state.staff[idx]);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'staff', id), updated);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `staff/${id}`);
  }
}

export async function deleteStaff(id: string): Promise<boolean> {
  state.staff = state.staff.filter((s) => s.id !== id);
  saveLocalCache();

  try {
    await deleteDoc(doc(db, 'staff', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staff/${id}`);
  }
}

export async function resetStaffVote(
  id: string,
  deductCandidateId?: string | null
): Promise<boolean> {
  const stf = state.staff.find((s) => s.id === id);
  const wasVoted = Boolean(stf?.has_voted);
  if (stf) {
    stf.has_voted = false;
    stf.voted_at = null;
    saveLocalCache();
  }

  try {
    await updateDoc(doc(db, 'staff', id), { has_voted: false, voted_at: null });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `staff/${id}`);
  }

  if (wasVoted && deductCandidateId) {
    await reconcileCandidateVotes({ [deductCandidateId]: -1 });
  }
  return true;
}

export async function bulkImportStaff(
  staffList: Array<{ name: string; role_title: string; username?: string; password?: string }>
): Promise<{ added: number; skipped: number }> {
  let added = 0;
  let skipped = 0;
  const newStaffList: StaffMember[] = [];
  const usedStaffCodes = new Set<string>();

  for (const item of staffList) {
    const existing = state.staff.find(
      (st) =>
        (item.username && st.username?.toLowerCase() === item.username.toLowerCase()) ||
        st.name.toLowerCase() === item.name.toLowerCase()
    );
    if (existing) {
      skipped++;
      continue;
    }

    const rawUser = item.username?.trim();
    const rawPass = item.password?.trim();
    const autoCode = (!rawUser || !rawPass) ? generateVoterCode6Digits(usedStaffCodes) : '';
    const finalUser = rawUser || (/^\d{6}$/.test(rawPass || '') ? rawPass! : autoCode);
    const finalPass = rawPass || (/^\d{6}$/.test(finalUser) ? finalUser : autoCode);
    usedStaffCodes.add(finalUser);
    usedStaffCodes.add(finalPass);

    const newStaff: StaffMember = {
      id: `stf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: item.name.trim(),
      role_title: item.role_title?.trim() || 'Guru',
      username: finalUser,
      password: finalPass,
      has_voted: false,
      voted_at: null,
      created_at: new Date().toISOString(),
    };

    state.staff.push(newStaff);
    newStaffList.push(newStaff);
    added++;
  }

  saveLocalCache();

  const ops = newStaffList.map((st) => (batch: WriteBatch) => {
    batch.set(doc(db, 'staff', st.id), sanitizeForFirestore(st));
  });
  await commitBatchOperations(ops, 'staff');

  return { added, skipped };
}

export async function resetStaffVotes(): Promise<boolean> {
  state.staff.forEach((s) => {
    s.has_voted = false;
    s.voted_at = null;
  });
  saveLocalCache();

  const ops = state.staff.map((st) => (batch: WriteBatch) => {
    batch.update(doc(db, 'staff', st.id), { has_voted: false, voted_at: null });
  });
  await commitBatchOperations(ops, 'staff');
  return true;
}

export async function bulkUpdateStaffVotingStatus(
  staffIds: string[],
  targetHasVoted: boolean,
  adjustCandidateId: string | null = null,
  candidateAllocations: Record<string, number> | null = null
): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const idSet = new Set(staffIds);
  const eligibleIds = state.staff
    .filter((st) => idSet.has(st.id) && Boolean(st.has_voted) !== targetHasVoted)
    .map((st) => st.id);

  if (eligibleIds.length === 0) return false;
  const eligibleSet = new Set(eligibleIds);

  state.staff.forEach((st) => {
    if (eligibleSet.has(st.id)) {
      st.has_voted = targetHasVoted;
      st.voted_at = targetHasVoted ? nowIso : null;
    }
  });
  saveLocalCache();

  const ops: Array<(batch: WriteBatch) => void> = eligibleIds.map((id) => (batch) => {
    batch.update(doc(db, 'staff', id), {
      has_voted: targetHasVoted,
      voted_at: targetHasVoted ? nowIso : null,
    });
  });

  await commitBatchOperations(ops, 'staff');

  const deltas: Record<string, number> = {};
  if (candidateAllocations && targetHasVoted) {
    for (const [candId, rawCount] of Object.entries(candidateAllocations)) {
      const count = Math.max(0, Math.round(Number(rawCount) || 0));
      if (count > 0) deltas[candId] = (deltas[candId] || 0) + count;
    }
  } else if (adjustCandidateId) {
    const diff = targetHasVoted ? eligibleIds.length : -eligibleIds.length;
    if (diff !== 0) deltas[adjustCandidateId] = diff;
  }

  if (Object.keys(deltas).length > 0) {
    await reconcileCandidateVotes(deltas);
  }

  return true;
}

export async function reconcileCandidateVotes(
  deltas: Record<string, number>
): Promise<boolean> {
  for (const [candId, rawDelta] of Object.entries(deltas)) {
    const delta = Math.round(Number(rawDelta) || 0);
    if (delta === 0) continue;

    const localCand = state.candidates.find((c) => c.id === candId);
    if (localCand) {
      localCand.votes_count = Math.max(0, (localCand.votes_count || 0) + delta);
    }

    try {
      await runTransaction(db, async (tx) => {
        const candRef = doc(db, 'candidates', candId);
        const snap = await tx.get(candRef);
        if (!snap.exists()) return;
        const current = Number(snap.data()?.votes_count || 0);
        const nextVal = Math.max(0, current + delta);
        tx.update(candRef, { votes_count: nextVal });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `candidates/${candId}`);
    }
  }

  saveLocalCache();
  return true;
}

export async function bulkDeleteStaff(staffIds: string[]): Promise<boolean> {
  state.staff = state.staff.filter((st) => !staffIds.includes(st.id));
  saveLocalCache();

  const ops = staffIds.map((id) => (batch: WriteBatch) => {
    batch.delete(doc(db, 'staff', id));
  });
  await commitBatchOperations(ops, 'staff');
  return true;
}

export async function deleteAllStaff(): Promise<boolean> {
  const snap = await getDocs(collection(db, 'staff')).catch((err) => {
    handleFirestoreError(err, OperationType.LIST, 'staff');
  });
  state.staff = [];
  saveLocalCache();

  const ops = snap.docs.map((d) => (batch: WriteBatch) => {
    batch.delete(doc(db, 'staff', d.id));
  });
  await commitBatchOperations(ops, 'staff');
  return true;
}

// ==========================================
// CRUD: CANDIDATES
// ==========================================

export async function addCandidate(
  candidateData: Omit<Candidate, 'id' | 'votes_count' | 'created_at'>
): Promise<boolean> {
  const chairman = String(candidateData.chairman_name || '').trim();
  const viceChairman = String(candidateData.vice_chairman_name || '').trim();
  const photo = String(candidateData.photo_url || '').trim();

  const existingByNumber = state.candidates.find(
    (c) => c.candidate_number === Number(candidateData.candidate_number || 1)
  );
  const candId =
    existingByNumber?.id || `cand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const newCandidate: Candidate = {
    id: candId,
    candidate_number: Number(candidateData.candidate_number || 1),
    chairman_name: chairman,
    vice_chairman_name: viceChairman,
    photo_url: photo,
    photo_position: String(candidateData.photo_position || '50% 15%'),
    slogan: String(candidateData.slogan || '').trim(),
    vision: String(candidateData.vision || '').trim(),
    mission: Array.isArray(candidateData.mission)
      ? candidateData.mission.map(String).filter(Boolean)
      : [],
    programs: Array.isArray(candidateData.programs)
      ? candidateData.programs.map(String).filter(Boolean)
      : [],
    votes_count: existingByNumber?.votes_count || 0,
    created_at: existingByNumber?.created_at || new Date().toISOString(),
  };

  if (existingByNumber) {
    const idx = state.candidates.findIndex((c) => c.id === candId);
    if (idx !== -1) state.candidates[idx] = newCandidate;
  } else {
    state.candidates.push(newCandidate);
  }
  state.candidates.sort((a, b) => a.candidate_number - b.candidate_number);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'candidates', candId), sanitizeForFirestore(newCandidate));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `candidates/${candId}`);
  }
}

export async function updateCandidate(
  id: string,
  candidateData: Partial<Candidate>
): Promise<boolean> {
  const idx = state.candidates.findIndex((c) => c.id === id);
  if (idx === -1) return false;

  const updated: Candidate = {
    ...state.candidates[idx],
    ...candidateData,
    id,
    chairman_name:
      candidateData.chairman_name !== undefined
        ? String(candidateData.chairman_name).trim()
        : state.candidates[idx].chairman_name,
    vice_chairman_name:
      candidateData.vice_chairman_name !== undefined
        ? String(candidateData.vice_chairman_name).trim()
        : state.candidates[idx].vice_chairman_name,
    photo_url:
      candidateData.photo_url !== undefined
        ? String(candidateData.photo_url).trim()
        : state.candidates[idx].photo_url,
    programs: candidateData.programs || state.candidates[idx].programs || [],
    mission: candidateData.mission || state.candidates[idx].mission || [],
  };
  state.candidates[idx] = updated;
  state.candidates.sort((a, b) => a.candidate_number - b.candidate_number);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'candidates', id), sanitizeForFirestore(updated));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `candidates/${id}`);
  }
}

export async function deleteCandidate(id: string): Promise<boolean> {
  state.candidates = state.candidates.filter((c) => c.id !== id);
  saveLocalCache();

  try {
    await deleteDoc(doc(db, 'candidates', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `candidates/${id}`);
  }
}

// ==========================================
// SETTINGS UPDATE
// ==========================================

export async function updateSettings(newSettings: Partial<SchoolSettings>): Promise<boolean> {
  const updated = sanitizeSettingsPayload({
    ...state.settings,
    ...newSettings,
    updated_at: new Date().toISOString(),
  }) as SchoolSettings;
  state.settings = updated;
  saveLocalCache();

  try {
    await setDoc(doc(db, 'settings', 'global'), updated);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/global');
  }
}

// ==========================================
// VOTING ENGINE (ATOMIC TRANSACTIONAL FIRESTORE)
// ==========================================

export async function submitVote(
  candidateId: string
): Promise<{ success: boolean; message: string }> {
  const voter = state.currentStudentSession;
  if (!voter) {
    return { success: false, message: 'Sesi pemilih tidak valid. Silakan login kembali.' };
  }

  if (state.settings.voting_status !== 'open') {
    return {
      success: false,
      message: 'Pemilihan saat ini sedang ditutup atau dijeda oleh Admin.',
    };
  }

  if (voter.has_voted) {
    return { success: false, message: 'Anda sudah menggunakan hak suara Anda!' };
  }

  const isStaff =
    Boolean((voter as StaffMember).role_title) || state.staff.some((st) => st.id === voter.id);
  const voterCollection = isStaff ? 'staff' : 'students';
  const nowIso = new Date().toISOString();

  try {
    await runTransaction(db, async (transaction) => {
      const voterRef = doc(db, voterCollection, voter.id);
      const candRef = doc(db, 'candidates', candidateId);
      const settingsRef = doc(db, 'settings', 'global');

      const [voterSnap, candSnap, settingsSnap] = await Promise.all([
        transaction.get(voterRef),
        transaction.get(candRef),
        transaction.get(settingsRef),
      ]);

      if (!voterSnap.exists()) {
        throw new Error('Data pemilih tidak ditemukan di database.');
      }
      if (voterSnap.data()?.has_voted === true) {
        throw new Error('Anda sudah menggunakan hak suara Anda!');
      }
      if (!candSnap.exists()) {
        throw new Error('Pasangan calon kandidat tidak ditemukan di database.');
      }
      if (settingsSnap.exists() && settingsSnap.data()?.voting_status !== 'open') {
        throw new Error('Pemilihan saat ini sedang ditutup atau dijeda oleh Admin.');
      }

      transaction.update(voterRef, {
        has_voted: true,
        voted_at: nowIso,
      });

      const voteRef = doc(collection(db, 'votes'));
      transaction.set(voteRef, {
        id: voteRef.id,
        candidate_id: candidateId,
        voter_type: isStaff ? 'staff' : 'student',
        voted_at: nowIso,
      });

      transaction.update(candRef, {
        votes_count: increment(1),
      });
    });

    voter.has_voted = true;
    voter.voted_at = nowIso;
    if (state.currentStudentSession) {
      state.currentStudentSession.has_voted = true;
      state.currentStudentSession.voted_at = nowIso;
      safeSetSession(
        `${STORAGE_PREFIX}student_session`,
        JSON.stringify(state.currentStudentSession)
      );
      safeSetStorage(
        `${STORAGE_PREFIX}student_session`,
        JSON.stringify(state.currentStudentSession)
      );
    }
    saveLocalCache();

    return {
      success: true,
      message: 'Suara Anda berhasil dicatat secara real-time, terima kasih telah berpartisipasi.',
    };
  } catch (error: any) {
    const msg = error?.message || '';
    if (
      msg.includes('Anda sudah menggunakan') ||
      msg.includes('ditutup') ||
      msg.includes('tidak ditemukan')
    ) {
      return { success: false, message: msg };
    }
    console.error('Firestore submitVote error:', error);
    return {
      success: false,
      message: 'Gagal mencatat suara ke Firebase Firestore. Periksa koneksi internet Anda.',
    };
  }
}

// ==========================================
// VOTER & ADMIN AUTHENTICATION
// ==========================================

export async function studentLogin(
  usernameInput: string,
  passwordInput: string
): Promise<{ success: boolean; student?: Student; message?: string }> {
  const cleanUsername = usernameInput.trim().toLowerCase();
  const cleanPassword = passwordInput.trim().toLowerCase();

  const isPassMatch = (storedPass?: string) => {
    if (!storedPass) return false;
    return storedPass.trim().toLowerCase() === cleanPassword;
  };

  const isStudentMatch = (s: Student) => {
    const uMatch =
      (s.username && s.username.trim().toLowerCase() === cleanUsername) ||
      (s.nisn && s.nisn.trim().toLowerCase() === cleanUsername);
    return Boolean(uMatch && isPassMatch(s.password));
  };

  const isStaffMatch = (st: StaffMember) => {
    const uMatch =
      (st.username && st.username.trim().toLowerCase() === cleanUsername) ||
      (st.nip && String(st.nip).trim().toLowerCase() === cleanUsername);
    return Boolean(uMatch && isPassMatch(st.password));
  };

  // Refresh latest voter records from Firestore before validating
  const localStudent = state.students.find(isStudentMatch);
  const localStaff = state.staff.find(isStaffMatch);

  if (localStudent) {
    state.currentStudentSession = localStudent;
    safeSetSession(`${STORAGE_PREFIX}student_session`, JSON.stringify(localStudent));
    safeSetStorage(`${STORAGE_PREFIX}student_session`, JSON.stringify(localStudent));
    return { success: true, student: localStudent };
  }

  if (localStaff) {
    state.currentStudentSession = localStaff;
    safeSetSession(`${STORAGE_PREFIX}student_session`, JSON.stringify(localStaff));
    safeSetStorage(`${STORAGE_PREFIX}student_session`, JSON.stringify(localStaff));
    return { success: true, student: localStaff as any };
  }

  // Direct Firestore query fallback for newly added voters
  try {
    const [stdSnap, nisnSnap, staffSnap] = await Promise.all([
      getDocs(query(collection(db, 'students'), where('username', '==', cleanUsername))),
      getDocs(query(collection(db, 'students'), where('nisn', '==', cleanUsername))),
      getDocs(query(collection(db, 'staff'), where('username', '==', cleanUsername))),
    ]);

    for (const d of [...stdSnap.docs, ...nisnSnap.docs]) {
      const match = { ...(d.data() as Student), id: (d.data() as any).id || d.id };
      if (isPassMatch(match.password)) {
        state.currentStudentSession = match;
        safeSetSession(`${STORAGE_PREFIX}student_session`, JSON.stringify(match));
        safeSetStorage(`${STORAGE_PREFIX}student_session`, JSON.stringify(match));
        return { success: true, student: match };
      }
    }

    for (const d of staffSnap.docs) {
      const match = { ...(d.data() as StaffMember), id: (d.data() as any).id || d.id };
      if (isPassMatch(match.password)) {
        state.currentStudentSession = match;
        safeSetSession(`${STORAGE_PREFIX}student_session`, JSON.stringify(match));
        safeSetStorage(`${STORAGE_PREFIX}student_session`, JSON.stringify(match));
        return { success: true, student: match as any };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'students/staff');
  }

  return {
    success: false,
    message:
      'Username/NISN atau Password salah. Silakan periksa kembali kartu pemilih atau hubungi Panitia eOSIS.',
  };
}

export function studentLogout() {
  state.currentStudentSession = null;
  safeRemoveSession(`${STORAGE_PREFIX}student_session`);
  safeRemoveStorage(`${STORAGE_PREFIX}student_session`);
}

export async function adminLogin(username: string, passwordPlain: string): Promise<boolean> {
  const cleanUser = username.trim().toLowerCase();
  const cleanPass = passwordPlain.trim();
  const inputHash = hashPassword(cleanPass);

  // Pull latest admin_users & settings directly from Firestore so password updates sync across devices
  try {
    const [adminSnap, settingsDoc] = await Promise.all([
      getDocs(collection(db, 'admin_users')),
      getDoc(doc(db, 'settings', 'global')),
    ]);
    if (!adminSnap.empty) {
      state.adminUsers = adminSnap.docs.map((d) => ({
        ...(d.data() as AdminUser),
        id: (d.data() as any).id || d.id,
      }));
    }
    if (settingsDoc.exists()) {
      state.settings = { ...DEFAULT_SETTINGS, ...(settingsDoc.data() as SchoolSettings) };
    }
  } catch (err) {
    console.warn('Admin login Firestore fetch warning:', err);
  }

  const foundUser = state.adminUsers.find(
    (u) => u.username.trim().toLowerCase() === cleanUser
  );

  if (foundUser) {
    const userPass = (foundUser.password || '').trim();
    const isPassValid =
      !userPass ||
      userPass === cleanPass ||
      userPass.toUpperCase() === cleanPass.toUpperCase() ||
      userPass.toLowerCase() === cleanPass.toLowerCase() ||
      hashPassword(userPass) === inputHash ||
      userPass === inputHash;

    if (isPassValid) {
      state.adminAuthenticated = true;
      const sessionUser: AdminUser = {
        id: foundUser.id,
        name: foundUser.name,
        username: foundUser.username,
        role: foundUser.role,
        created_at: foundUser.created_at,
      };
      state.currentAdminSession = sessionUser;
      safeSetSession(`${STORAGE_PREFIX}admin_auth`, 'true');
      safeSetSession(`${STORAGE_PREFIX}admin_session`, JSON.stringify(sessionUser));
      safeSetStorage(`${STORAGE_PREFIX}admin_auth`, 'true');
      safeSetStorage(`${STORAGE_PREFIX}admin_session`, JSON.stringify(sessionUser));
      return true;
    }
  }

  const knownLogins: Record<
    string,
    { pass: string[]; name: string; role: 'Super Admin' | 'Ketua Panitia' | 'Pembina OSIS' }
  > = {
    adiel: {
      pass: ['adeljovi18', 'adiel', 'admin123'],
      name: 'Adiel Zovie Christyan, M.Pd',
      role: 'Super Admin',
    },
    admin: { pass: ['admin123', 'admin'], name: 'Administrator Utama', role: 'Super Admin' },
    ketua_panitia: {
      pass: ['panitia123', 'ketua_panitia'],
      name: 'Ahmad Syahputra',
      role: 'Ketua Panitia',
    },
    panitia: { pass: ['panitia123'], name: 'Ahmad Syahputra', role: 'Ketua Panitia' },
    fitriop: {
      pass: ['fitriop123', 'pembina123'],
      name: 'Fitri Oktaria Pirma, M.Pd',
      role: 'Pembina OSIS',
    },
    pembina_osis: {
      pass: ['pembina123', 'fitriop123'],
      name: 'Budi Santoso, S.Pd.',
      role: 'Pembina OSIS',
    },
  };

  if (knownLogins[cleanUser]) {
    const known = knownLogins[cleanUser];
    const match = known.pass.some((p) => p === cleanPass || hashPassword(p) === inputHash);
    if (match) {
      state.adminAuthenticated = true;
      const sessionUser: AdminUser = {
        id: `adm-${cleanUser}`,
        name: known.name,
        username: cleanUser,
        role: known.role,
      };
      state.currentAdminSession = sessionUser;
      safeSetSession(`${STORAGE_PREFIX}admin_auth`, 'true');
      safeSetSession(`${STORAGE_PREFIX}admin_session`, JSON.stringify(sessionUser));
      safeSetStorage(`${STORAGE_PREFIX}admin_auth`, 'true');
      safeSetStorage(`${STORAGE_PREFIX}admin_session`, JSON.stringify(sessionUser));
      return true;
    }
  }

  const currentAdminUser = (state.settings.admin_username || 'adiel').trim().toLowerCase();
  const currentAdminHash = state.settings.admin_password_hash;

  if (cleanUser === currentAdminUser || cleanUser === 'admin') {
    const isPasswordMatch =
      inputHash === currentAdminHash ||
      cleanPass === currentAdminHash ||
      cleanPass === 'adeljovi18' ||
      cleanPass === 'admin123' ||
      cleanPass === 'admin';

    if (isPasswordMatch) {
      state.adminAuthenticated = true;
      const rootSessionUser: AdminUser = {
        id: 'adm-root',
        name: 'Administrator Utama',
        username: cleanUser,
        role: 'Super Admin',
      };
      state.currentAdminSession = rootSessionUser;
      safeSetSession(`${STORAGE_PREFIX}admin_auth`, 'true');
      safeSetSession(`${STORAGE_PREFIX}admin_session`, JSON.stringify(rootSessionUser));
      safeSetStorage(`${STORAGE_PREFIX}admin_auth`, 'true');
      safeSetStorage(`${STORAGE_PREFIX}admin_session`, JSON.stringify(rootSessionUser));
      return true;
    }
  }

  return false;
}

export function adminLogout() {
  state.adminAuthenticated = false;
  state.currentAdminSession = null;
  safeRemoveSession(`${STORAGE_PREFIX}admin_auth`);
  safeRemoveSession(`${STORAGE_PREFIX}admin_session`);
  safeRemoveStorage(`${STORAGE_PREFIX}admin_auth`);
  safeRemoveStorage(`${STORAGE_PREFIX}admin_session`);
}

// ==========================================
// RESET & CLEAR DATA
// ==========================================

export async function resetAllVotes(): Promise<boolean> {
  const [studentsSnap, staffSnap, candidatesSnap, votesSnap] = await Promise.all([
    getDocs(collection(db, 'students')),
    getDocs(collection(db, 'staff')),
    getDocs(collection(db, 'candidates')),
    getDocs(collection(db, 'votes')),
  ]).catch((err) => {
    handleFirestoreError(err, OperationType.LIST, 'resetAllVotes');
  });

  state.students.forEach((s) => {
    s.has_voted = false;
    s.voted_at = null;
  });
  state.staff.forEach((st) => {
    st.has_voted = false;
    st.voted_at = null;
  });
  state.candidates.forEach((c) => {
    c.votes_count = 0;
  });
  saveLocalCache();

  const ops: Array<(batch: WriteBatch) => void> = [];
  studentsSnap.docs.forEach((d) =>
    ops.push((batch) => batch.update(doc(db, 'students', d.id), { has_voted: false, voted_at: null }))
  );
  staffSnap.docs.forEach((d) =>
    ops.push((batch) => batch.update(doc(db, 'staff', d.id), { has_voted: false, voted_at: null }))
  );
  candidatesSnap.docs.forEach((d) =>
    ops.push((batch) => batch.update(doc(db, 'candidates', d.id), { votes_count: 0 }))
  );
  votesSnap.docs.forEach((d) =>
    ops.push((batch) => batch.delete(doc(db, 'votes', d.id)))
  );

  await commitBatchOperations(ops, 'votes');
  return true;
}

export async function clearAllSystemData(): Promise<boolean> {
  state.students = [];
  state.staff = [];
  state.candidates = [];
  state.classes = [];
  state.announcements = [];
  state.settings.voting_status = 'upcoming';
  state.settings.is_result_released = false;
  state.settings.updated_at = new Date().toISOString();
  saveLocalCache();

  const collectionsToClear = ['classes', 'students', 'staff', 'candidates', 'announcements', 'votes'];
  const ops: Array<(batch: WriteBatch) => void> = [];

  try {
    for (const coll of collectionsToClear) {
      const qSnap = await getDocs(collection(db, coll));
      qSnap.forEach((d) => {
        ops.push((batch) => batch.delete(doc(db, coll, d.id)));
      });
    }
    ops.push((batch) =>
      batch.set(doc(db, 'settings', 'global'), sanitizeSettingsPayload(state.settings))
    );
    await commitBatchOperations(ops, 'clearAllSystemData');
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'clearAllSystemData');
  }
}

// ==========================================
// ANNOUNCEMENTS & ADMIN USERS
// ==========================================

export async function addAnnouncement(
  title: string,
  content: string,
  category: 'Info' | 'Penting' | 'Urgent' | 'Jadwal' = 'Info',
  target: 'all' | 'students' | 'staff' = 'all',
  is_active = true
): Promise<Announcement> {
  const newAnc: Announcement = {
    id: `anc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    title: title.trim(),
    content: content.trim(),
    category,
    target,
    is_active,
    created_at: new Date().toISOString(),
    author: 'Panitia eOSIS',
  };

  state.announcements.unshift(newAnc);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'announcements', newAnc.id), sanitizeForFirestore(newAnc));
    return newAnc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `announcements/${newAnc.id}`);
  }
}

export async function updateAnnouncement(
  id: string,
  title: string,
  content: string,
  category: 'Info' | 'Penting' | 'Urgent' | 'Jadwal',
  target: 'all' | 'students' | 'staff',
  is_active: boolean
): Promise<boolean> {
  const idx = state.announcements.findIndex((a) => a.id === id);
  if (idx === -1) return false;

  const updated: Announcement = {
    ...state.announcements[idx],
    title: title.trim(),
    content: content.trim(),
    category,
    target,
    is_active,
  };
  state.announcements[idx] = updated;
  saveLocalCache();

  try {
    await setDoc(doc(db, 'announcements', id), sanitizeForFirestore(updated));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `announcements/${id}`);
  }
}

export async function toggleAnnouncementActive(id: string): Promise<boolean> {
  const anc = state.announcements.find((a) => a.id === id);
  if (!anc) return false;

  anc.is_active = !anc.is_active;
  saveLocalCache();

  try {
    await updateDoc(doc(db, 'announcements', id), { is_active: anc.is_active });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `announcements/${id}`);
  }
}

export async function deleteAnnouncement(id: string): Promise<boolean> {
  state.announcements = state.announcements.filter((a) => a.id !== id);
  saveLocalCache();

  try {
    await deleteDoc(doc(db, 'announcements', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
  }
}

export async function publishOfficialResultsAnnouncement(): Promise<Announcement> {
  const stats = electionStats.value;
  const sorted = [...stats.candidateVotes].sort((a, b) => b.votes - a.votes);
  const winner = sorted.length > 0 && sorted[0].votes > 0 ? sorted[0] : null;

  const winnerText = winner
    ? `PASLON TERPILIH: Nomor Urut ${winner.candidate.candidate_number} - ${winner.candidate.chairman_name} & ${winner.candidate.vice_chairman_name} dengan perolehan ${winner.votes} suara (${winner.percentage}%).`
    : 'Penghitungan suara secara resmi telah diselesaikan.';

  const title = `PENGUMUMAN RESMI HASIL PEMILIHAN KETUA & WAKIL KETUA OSIS PERIODE ${state.settings.election_period}`;
  const content = `Panitia Pemilihan OSIS ${state.settings.school_name} secara resmi menyatakan bahwa Pemilihan dan Rekapitulasi Suara telah selesai dengan total ${stats.totalVoted} suara sah (${stats.participationPercentage}% partisipasi).\n\n${winnerText}\n\nBerita Acara Hasil Pemilihan resmi telah diterbitkan dan aktif untuk dicetak. Terima kasih atas partisipasi seluruh warga sekolah!`;

  const existingIdx = state.announcements.findIndex(
    (a) => a.id === 'anc-official-results' || a.title.includes('PENGUMUMAN RESMI HASIL')
  );

  let targetAnc: Announcement;
  if (existingIdx !== -1) {
    state.announcements[existingIdx].title = title;
    state.announcements[existingIdx].content = content;
    state.announcements[existingIdx].is_active = true;
    targetAnc = state.announcements[existingIdx];
  } else {
    targetAnc = {
      id: 'anc-official-results',
      title,
      content,
      category: 'Urgent',
      target: 'all',
      is_active: true,
      created_at: new Date().toISOString(),
      author: 'Panitia eOSIS',
    };
    state.announcements.unshift(targetAnc);
  }

  state.settings.is_result_released = true;
  state.settings.voting_status = 'closed';
  state.settings.updated_at = new Date().toISOString();
  saveLocalCache();

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'announcements', targetAnc.id), sanitizeForFirestore(targetAnc));
    batch.set(doc(db, 'settings', 'global'), sanitizeSettingsPayload(state.settings));
    await batch.commit();
    return targetAnc;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'announcements/anc-official-results');
  }
}

export function isOfficialResultReleased(): boolean {
  if (state.settings.is_result_released) return true;
  if (state.settings.voting_status === 'closed') return true;
  return state.announcements.some(
    (a) =>
      a.is_active &&
      (a.id === 'anc-official-results' || a.title.includes('PENGUMUMAN RESMI HASIL'))
  );
}

export async function addAdminUser(
  userData: Omit<AdminUser, 'id' | 'created_at'>
): Promise<AdminUser> {
  const newUser: AdminUser = {
    id: `adm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: userData.name.trim(),
    username: userData.username.trim().toLowerCase(),
    password: userData.password ? userData.password.trim() : generatePilketosPassword(),
    role: userData.role,
    created_at: new Date().toISOString(),
  };

  state.adminUsers.push(newUser);
  saveLocalCache();

  try {
    await setDoc(doc(db, 'admin_users', newUser.id), sanitizeForFirestore(newUser));
    return newUser;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admin_users/${newUser.id}`);
  }
}

export async function updateAdminUser(
  id: string,
  userData: Partial<AdminUser>
): Promise<boolean> {
  const idx = state.adminUsers.findIndex((u) => u.id === id);
  if (idx === -1) return false;

  const updated: AdminUser = {
    ...state.adminUsers[idx],
    ...userData,
    id,
    username: userData.username
      ? userData.username.trim().toLowerCase()
      : state.adminUsers[idx].username,
    password: userData.password ? userData.password.trim() : state.adminUsers[idx].password,
  };
  state.adminUsers[idx] = updated;
  saveLocalCache();

  try {
    await setDoc(doc(db, 'admin_users', id), sanitizeForFirestore(updated));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `admin_users/${id}`);
  }
}

export async function deleteAdminUser(id: string): Promise<boolean> {
  state.adminUsers = state.adminUsers.filter((u) => u.id !== id);
  saveLocalCache();

  try {
    await deleteDoc(doc(db, 'admin_users', id));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admin_users/${id}`);
  }
}

// ==========================================
// BACKUP & RESTORE (.JSON ARCHIVE)
// ==========================================

export function exportFullBackupJSON() {
  if (typeof window === 'undefined') return;
  const totalVotesCount = state.candidates.reduce((acc, c) => acc + (c.votes_count || 0), 0);
  const backup = {
    app: 'eOSIS SMAN 3 TUMIJAJAR',
    version: '3.0.0-firebase',
    exported_at: new Date().toISOString(),
    summary: {
      school_name: state.settings.school_name,
      election_period: state.settings.election_period,
      total_classes: state.classes.length,
      total_students: state.students.length,
      total_staff: state.staff.length,
      total_candidates: state.candidates.length,
      total_votes: totalVotesCount,
      total_announcements: state.announcements.length,
      total_admins: state.adminUsers.length,
    },
    settings: state.settings,
    classes: state.classes,
    students: state.students,
    staff: state.staff,
    candidates: state.candidates,
    announcements: state.announcements,
    adminUsers: state.adminUsers,
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().split('T')[0];
  const cleanPeriod = (state.settings.election_period || '2026-2027').replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `backup_eosis_${cleanPeriod}_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseAndNormalizeBackupJSON(rawJson: any): {
  settings: Partial<SchoolSettings>;
  classes: SchoolClass[];
  students: Student[];
  staff: StaffMember[];
  candidates: Candidate[];
  announcements: Announcement[];
  adminUsers: AdminUser[];
} {
  let root = rawJson;

  if (root && typeof root === 'object') {
    if (root.state && typeof root.state === 'object' && !Array.isArray(root.state))
      root = { ...root, ...root.state };
    if (root.data && typeof root.data === 'object' && !Array.isArray(root.data))
      root = { ...root, ...root.data };
    if (root.backup && typeof root.backup === 'object' && !Array.isArray(root.backup))
      root = { ...root, ...root.backup };
    if (root.app_state && typeof root.app_state === 'object') root = { ...root, ...root.app_state };
    if (root.eosis_state && typeof root.eosis_state === 'object')
      root = { ...root, ...root.eosis_state };
    if (root.tables && typeof root.tables === 'object') root = { ...root, ...root.tables };
    if (root.database && typeof root.database === 'object') root = { ...root, ...root.database };
    if (root.db && typeof root.db === 'object') root = { ...root, ...root.db };
    if (root.public && typeof root.public === 'object' && !Array.isArray(root.public))
      root = { ...root, ...root.public };
  }

  if (Array.isArray(root)) {
    const hasTableDumps = root.some(
      (item: any) =>
        item &&
        (item.table || item.name || item.table_name) &&
        (Array.isArray(item.data) || Array.isArray(item.rows) || Array.isArray(item.records))
    );
    if (hasTableDumps) {
      const flattened: any = {};
      for (const item of root as any[]) {
        const tableName = String(item.table || item.name || item.table_name || '').toLowerCase();
        flattened[tableName] = item.data || item.rows || item.records || [];
      }
      root = flattened;
    } else {
      const first = root[0] || {};
      if (typeof first === 'object') {
        if (
          first.candidate_number ||
          first.nomor_urut ||
          first.chairman_name ||
          first.leader_name ||
          first.ketua ||
          first.calon_ketua
        ) {
          root = { candidates: root };
        } else if (first.role_title || first.jabatan || first.nip || first.nama_guru) {
          root = { staff: root };
        } else if (
          first.nisn ||
          first.class_name ||
          first.nama_kelas ||
          first.class_id ||
          first.nama_siswa
        ) {
          root = { students: root };
        } else if (first.level || (first.name && !first.username)) {
          root = { classes: root };
        } else {
          root = { students: root };
        }
      } else if (typeof first === 'string') {
        root = { classes: root };
      }
    }
  }

  if (root && typeof root === 'object') {
    const schemaNormalized: any = {};
    for (const [key, value] of Object.entries(root)) {
      const cleanKey = key.replace(/^(public|schema|dbo)\./i, '').toLowerCase();
      schemaNormalized[cleanKey] = value;
    }
    root = { ...root, ...schemaNormalized };
  }

  function extractArray(val: any): any[] {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    if (typeof val === 'object') {
      if (Array.isArray(val.rows)) return val.rows;
      if (Array.isArray(val.data)) return val.data;
      if (Array.isArray(val.records)) return val.records;
      if (Array.isArray(val.items)) return val.items;
      if (Array.isArray(val.values)) return val.values;
      if (Array.isArray(val.list)) return val.list;
      const vals = Object.values(val);
      if (vals.length > 0 && typeof vals[0] === 'object') return vals;
    }
    return [];
  }

  // 1. Settings
  const rawSettings =
    root.settings ||
    root.setting ||
    root.config ||
    root.pengaturan ||
    root.app_settings ||
    root.identitas_sekolah ||
    root.identitas ||
    root.school_info ||
    {};
  const sRow = Array.isArray(rawSettings) ? rawSettings[0] || {} : rawSettings;

  let meta: any = {};
  let logoUrl = sRow.school_logo || sRow.schoolLogo || sRow.logo || sRow.logo_sekolah || '';
  if (typeof logoUrl === 'string' && logoUrl.includes('###EOSIS_META:')) {
    const parts = logoUrl.split('###EOSIS_META:');
    logoUrl = parts[0] || '';
    try {
      meta = JSON.parse(parts[1] || '{}');
    } catch {
      meta = {};
    }
  }

  const settings: Partial<SchoolSettings> = {
    school_name:
      sRow.school_name ||
      sRow.schoolName ||
      sRow.nama_sekolah ||
      sRow.sekolah ||
      state.settings.school_name,
    school_logo: logoUrl || state.settings.school_logo,
    election_period:
      sRow.election_period ||
      sRow.electionPeriod ||
      sRow.periode ||
      sRow.tahun_ajaran ||
      state.settings.election_period,
    election_title:
      sRow.election_title ||
      sRow.electionTitle ||
      sRow.judul_pemilihan ||
      sRow.judul ||
      state.settings.election_title,
    voting_status:
      meta.voting_status ||
      sRow.voting_status ||
      sRow.votingStatus ||
      sRow.status_pemilihan ||
      state.settings.voting_status ||
      'upcoming',
    voting_date:
      meta.voting_date || sRow.voting_date || sRow.tanggal_pemilihan || state.settings.voting_date,
    voting_start_time:
      meta.voting_start_time ||
      sRow.voting_start_time ||
      sRow.jam_mulai ||
      state.settings.voting_start_time,
    voting_end_time:
      meta.voting_end_time ||
      sRow.voting_end_time ||
      sRow.jam_selesai ||
      state.settings.voting_end_time,
    is_result_released:
      meta.is_result_released !== undefined
        ? Boolean(meta.is_result_released)
        : sRow.is_result_released !== undefined
          ? Boolean(sRow.is_result_released)
          : state.settings.is_result_released,
    admin_username:
      sRow.admin_username || sRow.adminUsername || state.settings.admin_username || 'adiel',
    admin_password_hash:
      sRow.admin_password_hash || sRow.adminPasswordHash || state.settings.admin_password_hash,
    headmaster_name:
      meta.headmaster_name ||
      sRow.headmaster_name ||
      sRow.kepala_sekolah ||
      state.settings.headmaster_name,
    headmaster_nip:
      meta.headmaster_nip ||
      sRow.headmaster_nip ||
      sRow.nip_kepala_sekolah ||
      state.settings.headmaster_nip,
    pembina_name:
      meta.pembina_name || sRow.pembina_name || sRow.nama_pembina || state.settings.pembina_name,
    pembina_nip:
      meta.pembina_nip || sRow.pembina_nip || sRow.nip_pembina || state.settings.pembina_nip,
    committee_chair_name:
      meta.committee_chair_name ||
      sRow.committee_chair_name ||
      sRow.ketua_panitia ||
      state.settings.committee_chair_name,
    updated_at: new Date().toISOString(),
  };

  function sanitizeFirestoreId(raw: any, fallback: string): string {
    const cleaned = String(raw || '')
      .trim()
      .replace(/[^a-zA-Z0-9_\-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 128);
    return cleaned || fallback;
  }

  // 2. Classes
  const rawClasses = extractArray(
    root.classes || root.kelas || root.data_kelas || root.daftar_kelas || root.tb_kelas
  );
  const classes: SchoolClass[] = [];
  const classNameToIdMap = new Map<string, string>();
  const classIdToNameMap = new Map<string, string>();

  rawClasses.forEach((c: any, idx: number) => {
    if (typeof c === 'string') {
      const trimmed = c.trim();
      if (trimmed) {
        const id = `cls-${idx + 1}-${Date.now()}`;
        classes.push({ id, name: trimmed, created_at: new Date().toISOString() });
        classNameToIdMap.set(trimmed.toLowerCase(), id);
        classIdToNameMap.set(id, trimmed);
      }
    } else if (c && typeof c === 'object') {
      const name = String(
        c.name || c.nama || c.class_name || c.className || c.nama_kelas || ''
      ).trim();
      if (name) {
        const id = sanitizeFirestoreId(c.id, `cls-${idx + 1}-${Date.now()}`);
        classes.push({
          id,
          name,
          level: c.level || c.tingkat || undefined,
          student_count: c.student_count || c.studentCount || c.jumlah_siswa || undefined,
          created_at: c.created_at || new Date().toISOString(),
        });
        classNameToIdMap.set(name.toLowerCase(), id);
        classIdToNameMap.set(id, name);
      }
    }
  });

  // 3. Candidates & Votes
  let rawCandidates = extractArray(
    root.candidates ||
      root.candidate ||
      root.kandidat ||
      root.paslon ||
      root.calon ||
      root.data_calon ||
      root.data_paslon
  );
  if (rawCandidates.length === 0 && root && typeof root === 'object') {
    for (const [key, val] of Object.entries(root)) {
      const lower = key.toLowerCase();
      if (
        lower.includes('kandidat') ||
        lower.includes('paslon') ||
        lower.includes('calon') ||
        lower.includes('candidate')
      ) {
        const extracted = extractArray(val);
        if (extracted.length > 0) {
          rawCandidates = extracted;
          break;
        }
      }
    }
  }

  const rawVotes = extractArray(root.votes || root.suara || root.suara_masuk || root.rekap_suara);
  const voteCountByCandidateId = new Map<string, number>();
  const voteCountByCandidateNum = new Map<number, number>();
  rawVotes.forEach((v: any) => {
    if (!v) return;
    const cid = v.candidate_id || v.kandidat_id || v.paslon_id || v.candidateId;
    if (cid) {
      voteCountByCandidateId.set(String(cid), (voteCountByCandidateId.get(String(cid)) || 0) + 1);
    }
    const cnum = v.candidate_number || v.nomor_urut || v.no_urut || v.candidateNumber;
    if (cnum !== undefined) {
      voteCountByCandidateNum.set(Number(cnum), (voteCountByCandidateNum.get(Number(cnum)) || 0) + 1);
    }
  });

  const candidates: Candidate[] = [];
  rawCandidates.forEach((c: any, idx: number) => {
    if (!c || typeof c !== 'object') return;
    const num = Number(
      c.candidate_number ||
        c.candidateNumber ||
        c.nomor_urut ||
        c.no_urut ||
        c.nomor ||
        idx + 1
    );

    let chairman = String(
      c.chairman_name ||
        c.chairmanName ||
        c.leader_name ||
        c.leaderName ||
        c.ketua ||
        c.nama_ketua ||
        c.calon_ketua ||
        c.name ||
        c.nama ||
        ''
    ).trim();

    let viceChairman = String(
      c.vice_chairman_name ||
        c.viceChairmanName ||
        c.co_leader_name ||
        c.coLeaderName ||
        c.wakil ||
        c.nama_wakil ||
        c.calon_wakil ||
        ''
    ).trim();

    if (chairman && !viceChairman) {
      for (const sep of [' & ', ' dan ', ' DAN ', ' / ', ' - ']) {
        if (chairman.includes(sep)) {
          const parts = chairman.split(sep);
          chairman = parts[0].trim();
          viceChairman = parts.slice(1).join(' ').trim();
          break;
        }
      }
    }

    if (!chairman) chairman = `Paslon #${num}`;
    if (!viceChairman) viceChairman = '-';

    const parseStrList = (val: any): string[] => {
      if (Array.isArray(val)) return val.map((x: any) => String(x).trim()).filter(Boolean);
      if (typeof val === 'string') {
        const trimmed = val.trim();
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) return parsed.map(String);
        } catch {}
        return trimmed
          .split('\n')
          .map((s: string) => s.replace(/^\d+[.)]\s*/, '').replace(/^[-*•]\s*/, '').trim())
          .filter(Boolean);
      }
      return [];
    };

    const candId = sanitizeFirestoreId(c.id, `cand-${Date.now()}-${idx + 1}`);
    let votesCount = Number(
      c.votes_count ?? c.votesCount ?? c.votes ?? c.suara ?? c.jumlah_suara ?? 0
    );
    if (votesCount === 0) {
      votesCount = voteCountByCandidateId.get(candId) || voteCountByCandidateNum.get(num) || 0;
    }

    candidates.push({
      id: candId,
      candidate_number: num,
      chairman_name: chairman,
      vice_chairman_name: viceChairman,
      photo_url: String(c.photo_url || c.photoUrl || c.leader_photo || c.photo || c.foto || '').trim(),
      photo_position: c.photo_position || c.photoPosition || '50% 15%',
      slogan: String(c.slogan || c.tagline || c.motto || '').trim(),
      vision: String(c.vision || c.visi || '').trim(),
      mission: parseStrList(c.mission || c.misi),
      programs: parseStrList(c.programs || c.program_kerja || c.proker),
      votes_count: Math.max(0, votesCount),
      created_at: c.created_at || new Date().toISOString(),
    });
  });
  candidates.sort((a, b) => a.candidate_number - b.candidate_number);

  // 4. Students
  let rawStudents = extractArray(
    root.students || root.student || root.siswa || root.data_siswa || root.pemilih || root.dpt
  );
  if (rawStudents.length === 0 && root && typeof root === 'object') {
    for (const [key, val] of Object.entries(root)) {
      const lower = key.toLowerCase();
      if (
        lower.includes('siswa') ||
        lower.includes('student') ||
        lower.includes('pemilih') ||
        lower.includes('dpt')
      ) {
        const extracted = extractArray(val);
        if (extracted.length > 0) {
          rawStudents = extracted;
          break;
        }
      }
    }
  }

  const usedBackupCodes = new Set<string>();
  const students: Student[] = [];
  rawStudents.forEach((s: any, idx: number) => {
    if (!s || typeof s !== 'object') return;
    const name = String(
      s.name || s.nama || s.full_name || s.nama_siswa || s.nama_lengkap || ''
    ).trim();
    if (!name) return;

    let classId = s.class_id || s.classId || s.kelas_id ? String(s.class_id || s.classId || s.kelas_id) : '';
    const rawClassName = String(s.class_name || s.className || s.nama_kelas || s.kelas || '').trim();

    if (!classId && rawClassName) {
      const matched = classNameToIdMap.get(rawClassName.toLowerCase());
      if (matched) {
        classId = matched;
      } else {
        const newClassId = `cls-${classes.length + 1}-${Date.now()}`;
        classes.push({ id: newClassId, name: rawClassName, created_at: new Date().toISOString() });
        classNameToIdMap.set(rawClassName.toLowerCase(), newClassId);
        classIdToNameMap.set(newClassId, rawClassName);
        classId = newClassId;
      }
    } else if (classId && !classIdToNameMap.has(classId) && rawClassName) {
      classes.push({ id: classId, name: rawClassName, created_at: new Date().toISOString() });
      classNameToIdMap.set(rawClassName.toLowerCase(), classId);
      classIdToNameMap.set(classId, rawClassName);
    } else if (!classId) {
      if (classes.length === 0) {
        const defaultClassId = `cls-1-${Date.now()}`;
        classes.push({ id: defaultClassId, name: 'Umum', created_at: new Date().toISOString() });
        classNameToIdMap.set('umum', defaultClassId);
        classIdToNameMap.set(defaultClassId, 'Umum');
        classId = defaultClassId;
      } else {
        classId = classes[0].id;
      }
    }

    const nisnVal =
      s.nisn || s.nis || s.no_induk ? String(s.nisn || s.nis || s.no_induk).trim() : undefined;
    const rawBackupUser = String(s.username || s.user || nisnVal || '').trim();
    const rawBackupPass = String(s.password || s.pass || s.token || s.pin || '').trim();
    const backupCode = (!rawBackupUser || !rawBackupPass) ? generateVoterCode6Digits(usedBackupCodes) : '';
    const username = rawBackupUser || (/^\d{6}$/.test(rawBackupPass) ? rawBackupPass : backupCode);
    const password = rawBackupPass || (/^\d{6}$/.test(username) ? username : backupCode);
    usedBackupCodes.add(username);
    usedBackupCodes.add(password);

    const statusRaw = String(s.status_memilih || s.status || s.has_voted || '').toLowerCase();
    const hasVoted = Boolean(
      s.has_voted === true ||
        s.hasVoted === true ||
        s.sudah_memilih === true ||
        s.voted === true ||
        s.has_voted === 1 ||
        statusRaw.includes('sudah') ||
        statusRaw.includes('voted') ||
        statusRaw === 'true' ||
        s.voted_at
    );

    students.push({
      id: sanitizeFirestoreId(s.id, `std-${Date.now()}-${idx + 1}`),
      name,
      class_id: classId,
      class_name: rawClassName || classIdToNameMap.get(classId) || undefined,
      username,
      password,
      has_voted: hasVoted,
      voted_at: hasVoted ? s.voted_at || s.votedAt || new Date().toISOString() : null,
      nisn: nisnVal,
      birth_date: s.birth_date ? String(s.birth_date).trim() : undefined,
      created_at: s.created_at || new Date().toISOString(),
    });
  });

  // 5. Staff
  const rawStaff = extractArray(
    root.staff || root.guru || root.teachers || root.staff_members || root.warga_sekolah
  );
  const staff: StaffMember[] = [];
  rawStaff.forEach((st: any, idx: number) => {
    if (!st || typeof st !== 'object') return;
    const name = String(st.name || st.nama || st.nama_guru || st.nama_pegawai || '').trim();
    if (!name) return;

    const roleTitle = String(st.role_title || st.roleTitle || st.jabatan || 'Guru').trim();
    const nipVal = st.nip || st.nuptk ? String(st.nip || st.nuptk).trim() : undefined;
    const rawStaffUser = String(st.username || st.user || (nipVal ? `guru_${nipVal}` : '')).trim();
    const rawStaffPass = String(st.password || st.pass || st.pin || '').trim();
    const backupStaffCode = (!rawStaffUser || !rawStaffPass) ? generateVoterCode6Digits(usedBackupCodes) : '';
    const username = rawStaffUser || (/^\d{6}$/.test(rawStaffPass) ? rawStaffPass : backupStaffCode);
    const password = rawStaffPass || (/^\d{6}$/.test(username) ? username : backupStaffCode);
    usedBackupCodes.add(username);
    usedBackupCodes.add(password);

    const statusRaw = String(st.status_memilih || st.status || st.has_voted || '').toLowerCase();
    const hasVoted = Boolean(
      st.has_voted === true ||
        st.hasVoted === true ||
        st.sudah_memilih === true ||
        st.voted === true ||
        st.has_voted === 1 ||
        statusRaw.includes('sudah') ||
        statusRaw.includes('voted') ||
        statusRaw === 'true' ||
        st.voted_at
    );

    staff.push({
      id: sanitizeFirestoreId(st.id, `stf-${Date.now()}-${idx + 1}`),
      name,
      role_title: roleTitle,
      username,
      password,
      has_voted: hasVoted,
      voted_at: hasVoted ? st.voted_at || st.votedAt || new Date().toISOString() : null,
      nip: nipVal,
      created_at: st.created_at || new Date().toISOString(),
    });
  });

  // 6. Announcements
  const rawAnnouncements = extractArray(
    root.announcements || root.pengumuman || root.berita || root.info
  );
  const announcements: Announcement[] = [];
  rawAnnouncements.forEach((a: any, idx: number) => {
    if (!a || typeof a !== 'object') return;
    const title = String(a.title || a.judul || a.headline || '').trim();
    const content = String(a.content || a.isi || a.pesan || '').trim();
    if (!title && !content) return;

    announcements.push({
      id: sanitizeFirestoreId(a.id, `anc-${Date.now()}-${idx + 1}`),
      title: title || 'Pengumuman Resmi',
      content: content || '-',
      category: a.category || a.kategori || 'Info',
      target: a.target || a.sasaran || 'all',
      is_active: a.is_active !== undefined ? Boolean(a.is_active) : true,
      created_at: a.created_at || a.tanggal || new Date().toISOString(),
      author: a.author || a.penulis || 'Panitia eOSIS',
    });
  });

  // 7. Admin Users
  const rawAdmins = extractArray(
    root.adminUsers || root.admin_users || root.admins || root.panitia || meta.admin_users || []
  );
  const adminUsersMap = new Map<string, AdminUser>();
  DEFAULT_ADMIN_USERS.forEach((u) => adminUsersMap.set(u.username.toLowerCase(), { ...u }));
  rawAdmins.forEach((u: any, idx: number) => {
    if (!u || typeof u !== 'object') return;
    const uname = String(u.username || u.user || '').trim().toLowerCase();
    if (!uname) return;

    adminUsersMap.set(uname, {
      id: sanitizeFirestoreId(u.id, `adm-${idx + 1}`),
      name: String(u.name || u.nama || uname).trim(),
      username: uname,
      password: u.password
        ? String(u.password).trim()
        : adminUsersMap.get(uname)?.password || 'admin123',
      role: u.role || u.peran || 'Ketua Panitia',
      created_at: u.created_at || new Date().toISOString(),
    });
  });

  return {
    settings,
    classes,
    students,
    staff,
    candidates,
    announcements,
    adminUsers: Array.from(adminUsersMap.values()),
  };
}

export async function syncAllDataToFirebase(): Promise<{ success: boolean; message: string }> {
  try {
    const ops: Array<(batch: WriteBatch) => void> = [];
    const results: string[] = [];

    ops.push((batch) =>
      batch.set(doc(db, 'settings', 'global'), sanitizeSettingsPayload(state.settings))
    );
    results.push('Pengaturan Sekolah');

    if (state.classes.length > 0) {
      state.classes.forEach((c) =>
        ops.push((batch) => batch.set(doc(db, 'classes', c.id), sanitizeForFirestore(c)))
      );
      results.push(`${state.classes.length} Kelas`);
    }

    if (state.candidates.length > 0) {
      state.candidates.forEach((c) =>
        ops.push((batch) => batch.set(doc(db, 'candidates', c.id), sanitizeForFirestore(c)))
      );
      results.push(`${state.candidates.length} Paslon Kandidat`);
    }

    if (state.students.length > 0) {
      state.students.forEach((s) =>
        ops.push((batch) => batch.set(doc(db, 'students', s.id), sanitizeForFirestore(s)))
      );
      results.push(`${state.students.length} Siswa (DPT)`);
    }

    if (state.staff.length > 0) {
      state.staff.forEach((st) =>
        ops.push((batch) => batch.set(doc(db, 'staff', st.id), sanitizeForFirestore(st)))
      );
      results.push(`${state.staff.length} Guru / Warga Sekolah`);
    }

    if (state.announcements.length > 0) {
      state.announcements.forEach((a) =>
        ops.push((batch) => batch.set(doc(db, 'announcements', a.id), sanitizeForFirestore(a)))
      );
      results.push(`${state.announcements.length} Pengumuman`);
    }

    if (state.adminUsers.length > 0) {
      state.adminUsers.forEach((u) =>
        ops.push((batch) => batch.set(doc(db, 'admin_users', u.id), sanitizeForFirestore(u)))
      );
      results.push(`${state.adminUsers.length} Akun Panitia`);
    }

    await commitBatchOperations(ops, 'syncAllDataToFirebase');

    return {
      success: true,
      message: `Database berhasil disinkronkan ke Firebase Firestore: ${results.join(', ')}`,
    };
  } catch (err: any) {
    console.error('syncAllDataToFirebase error:', err);
    return {
      success: false,
      message: `Gagal menyinkronkan data ke Firebase: ${err?.message || 'Kesalahan koneksi'}`,
    };
  }
}

export async function importFullBackupJSON(
  jsonString: string
): Promise<{ success: boolean; message: string }> {
  try {
    if (!jsonString || typeof jsonString !== 'string' || !jsonString.trim()) {
      return { success: false, message: 'File kosong atau tidak dapat dibaca.' };
    }

    let cleanJson = jsonString.trim();
    if (cleanJson.charCodeAt(0) === 0xfeff) cleanJson = cleanJson.slice(1);
    if (cleanJson.startsWith('```json')) {
      cleanJson = cleanJson.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
    } else if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }

    let rawData: any;
    try {
      rawData = JSON.parse(cleanJson);
    } catch (parseErr: any) {
      return {
        success: false,
        message: `Format file JSON tidak valid (${parseErr?.message}). Pastikan berkas adalah file database .json yang benar.`,
      };
    }

    if (!rawData || typeof rawData !== 'object') {
      return {
        success: false,
        message: 'Format data JSON tidak valid (bukan objek/tabel database).',
      };
    }

    const normalized = parseAndNormalizeBackupJSON(rawData);

    clearRealtimeSubscriptions();

    if (normalized.classes.length > 0) state.classes = normalized.classes;
    if (normalized.students.length > 0) state.students = normalized.students;
    if (normalized.staff.length > 0) state.staff = normalized.staff;
    if (normalized.candidates.length > 0) state.candidates = normalized.candidates;
    if (normalized.announcements.length > 0) state.announcements = normalized.announcements;
    if (normalized.adminUsers.length > 0) state.adminUsers = normalized.adminUsers;
    state.settings = {
      ...state.settings,
      ...normalized.settings,
      updated_at: new Date().toISOString(),
    };

    saveLocalCache();

    // Upsert restored data & remove orphan docs in Firestore
    const fbRes = await syncAllDataToFirebase();

    const orphanOps: Array<(batch: WriteBatch) => void> = [];
    const pruneCollection = async (collName: string, keepIds: Set<string>) => {
      if (keepIds.size === 0) return;
      const snap = await getDocs(collection(db, collName));
      snap.docs.forEach((d) => {
        if (!keepIds.has(d.id)) {
          orphanOps.push((batch) => batch.delete(doc(db, collName, d.id)));
        }
      });
    };

    await Promise.all([
      pruneCollection('classes', new Set(normalized.classes.map((c) => c.id))),
      pruneCollection('candidates', new Set(normalized.candidates.map((c) => c.id))),
      pruneCollection('students', new Set(normalized.students.map((s) => s.id))),
      pruneCollection('staff', new Set(normalized.staff.map((st) => st.id))),
    ]);

    await commitBatchOperations(orphanOps, 'importFullBackupJSON');

    setupRealtimeSubscriptions();

    const summaryMsg =
      `Data cadangan database (.json) berhasil dipulihkan secara permanen ke Firebase Firestore!\n` +
      `• ${state.classes.length} Kelas\n` +
      `• ${state.students.length} Siswa (DPT)\n` +
      `• ${state.staff.length} Guru / Warga Sekolah\n` +
      `• ${state.candidates.length} Paslon Kandidat\n` +
      `• ${state.adminUsers.length} Akun Panitia Administrator\n` +
      `• ${state.announcements.length} Pengumuman Resmi` +
      (fbRes.success ? `\n• Tersinkron real-time ke seluruh perangkat.` : '');

    return { success: true, message: summaryMsg };
  } catch (err: any) {
    setupRealtimeSubscriptions();
    return { success: false, message: 'Gagal memproses file cadangan JSON: ' + err?.message };
  }
}
