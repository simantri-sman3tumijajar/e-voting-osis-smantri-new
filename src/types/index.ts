export interface AdminUser {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: 'Super Admin' | 'Ketua Panitia' | 'Anggota Panitia' | 'Saksi MPK' | 'Pembina OSIS';
  created_at?: string;
}

export interface SchoolSettings {
  id?: number | string;
  school_name: string;
  school_logo: string;
  election_period: string;
  election_title: string;
  voting_status: 'upcoming' | 'open' | 'closed' | 'paused';
  voting_date?: string; // e.g. '2026-09-28'
  voting_start_time?: string; // e.g. '07:30'
  voting_end_time?: string; // e.g. '14:00'
  is_result_released?: boolean; // whether official result announcement is active
  admin_username: string;
  admin_password_hash: string;
  headmaster_name?: string;
  headmaster_nip?: string;
  pembina_name?: string;
  pembina_nip?: string;
  committee_chair_name?: string;
  updated_at?: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  level?: string; // X, XI, XII, etc.
  created_at?: string;
  student_count?: number;
}

export interface Student {
  id: string;
  name: string;
  class_id: string;
  class_name?: string;
  username: string;
  password?: string;
  has_voted: boolean;
  voted_at: string | null;
  created_at?: string;
  nisn?: string;
  birth_date?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role_title: string; // 'Kepala Sekolah' | 'Guru' | 'Petugas Kebersihan' | string
  username: string;
  password?: string;
  has_voted: boolean;
  voted_at: string | null;
  created_at?: string;
  nip?: string;
}

export interface Candidate {
  id: string;
  candidate_number: number;
  chairman_name: string;
  vice_chairman_name: string;
  photo_url: string;
  photo_position?: string; // e.g. '50% 15%' for Auto Half Body (Top-Center)
  slogan: string;
  vision: string;
  mission: string[];
  programs?: string[]; // Program Kerja (ProKer)
  votes_count: number;
  created_at?: string;
}

export interface VoteRecord {
  id: string;
  candidate_id: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Info' | 'Penting' | 'Urgent' | 'Jadwal';
  target: 'all' | 'students' | 'staff';
  is_active: boolean;
  created_at: string;
  author?: string;
}

export interface ElectionStats {
  totalDPT: number; // Total DPT (Siswa + Guru & Warga Sekolah)
  totalStudents: number; // Total DPT alias for backward compatibility
  totalStudentsOnly: number; // Total Siswa DPT
  totalStaff: number; // Total Guru & Warga Sekolah DPT
  totalClasses: number;
  totalCandidates: number;
  totalVoted: number; // Total Pemilih Sudah Memilih (Siswa + Guru & Warga Sekolah)
  totalVotedStudents: number; // Suara Masuk Siswa
  totalVotedStaff: number; // Suara Masuk Guru & Warga Sekolah
  totalCandidateVotes: number; // Total Akumulasi Suara Seluruh Paslon
  voteDiscrepancy: number; // Selisih antara totalVoted dan totalCandidateVotes (0 jika sinkron)
  totalNotVoted: number; // Belum Menggunakan Hak Suara (Total)
  totalNotVotedStudents: number;
  totalNotVotedStaff: number;
  participationPercentage: number;
  notVotedPercentage: number;
  studentTurnoutPercentage: number;
  staffTurnoutPercentage: number;
  studentShareOfDPTPercentage: number;
  staffShareOfDPTPercentage: number;
  candidateVotes: {
    candidate: Candidate;
    votes: number;
    percentage: number;
  }[];
}
