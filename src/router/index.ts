import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { state } from '../services/store';

// Eagerly / statically imported views for rock-solid stability and zero fetch errors
import StudentLoginView from '../views/student/StudentLoginView.vue';
import StudentDashboardView from '../views/student/StudentDashboardView.vue';
import StudentVotingBoothView from '../views/student/StudentVotingBoothView.vue';
import PublicQuickCountView from '../views/PublicQuickCountView.vue';

import AdminLoginView from '../views/AdminLoginView.vue';
import AdminLayout from '../views/admin/AdminLayout.vue';
import DashboardView from '../views/admin/DashboardView.vue';
import ClassesView from '../views/admin/ClassesView.vue';
import StudentsView from '../views/admin/StudentsView.vue';
import StaffView from '../views/admin/StaffView.vue';
import CandidatesView from '../views/admin/CandidatesView.vue';
import QuickCountView from '../views/admin/QuickCountView.vue';
import SettingsView from '../views/admin/SettingsView.vue';
import AnnouncementsView from '../views/admin/AnnouncementsView.vue';
import PrintCardsView from '../views/admin/PrintCardsView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const routes: RouteRecordRaw[] = [
  // Student Portal
  {
    path: '/',
    name: 'StudentLogin',
    component: StudentLoginView,
    meta: { title: 'Login Pemilih' },
  },
  {
    path: '/live-quick-count',
    name: 'PublicLiveQuickCount',
    component: PublicQuickCountView,
    meta: { title: 'Live Quick Count Real-time' },
  },
  {
    path: '/quick-count',
    name: 'PublicQuickCountAlias',
    component: PublicQuickCountView,
    meta: { title: 'Live Quick Count Real-time' },
  },
  {
    path: '/siswa/dashboard',
    name: 'StudentDashboard',
    component: StudentDashboardView,
    meta: { requiresStudent: true, title: 'Dashboard Pemilih' },
  },
  {
    path: '/siswa/bilik-suara',
    name: 'StudentVotingBooth',
    component: StudentVotingBoothView,
    meta: { requiresStudent: true, requiresNotVoted: true, title: 'Bilik Suara OSIS' },
  },

  // Admin Portal
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLoginView,
    meta: { title: 'Login Admin eOSIS' },
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: '/admin/beranda',
      },
      {
        path: 'beranda',
        name: 'AdminDashboard',
        component: DashboardView,
        meta: { title: 'Beranda Admin' },
      },
      {
        path: 'kelas',
        name: 'AdminClasses',
        component: ClassesView,
        meta: { title: 'Kelola Kelas' },
      },
      {
        path: 'siswa',
        name: 'AdminStudents',
        component: StudentsView,
        meta: { title: 'Kelola Data Siswa' },
      },
      {
        path: 'guru-staf',
        name: 'AdminStaff',
        component: StaffView,
        meta: { title: 'Kelola Guru / Warga Sekolah' },
      },
      {
        path: 'kandidat',
        name: 'AdminCandidates',
        component: CandidatesView,
        meta: { title: 'Kelola Calon Kandidat' },
      },
      {
        path: 'perolehan-suara',
        name: 'AdminQuickCount',
        component: QuickCountView,
        meta: { title: 'Perolehan Suara & Grafik' },
      },
      {
        path: 'pengumuman',
        name: 'AdminAnnouncements',
        component: AnnouncementsView,
        meta: { title: 'Kelola Pengumuman' },
      },
      {
        path: 'pengaturan',
        name: 'AdminSettings',
        component: SettingsView,
        meta: { title: 'Pengaturan eOSIS' },
      },
    ],
  },

  // Dedicated Print Voter Cards Page (Direct Tab View)
  {
    path: '/admin/cetak-kartu',
    name: 'PrintVoterCards',
    component: PrintCardsView,
    meta: { requiresAdmin: true, title: 'Cetak Kartu Login Pemilih' },
  },

  // Fallback 404
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView,
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

// Error Handler to capture and resolve dynamic chunk loading or route failures
router.onError((error, to) => {
  console.warn('[VueRouter Error Handler Caught]:', error);
  if (error?.message && /Failed to fetch dynamically imported module|Importing a module script failed/i.test(error.message)) {
    if (to?.fullPath) {
      window.location.href = to.fullPath;
    }
  }
});

// Navigation Guards
router.beforeEach((to, _from) => {
  // Update document title
  const appTitle = state.settings.election_title || 'eOSIS';
  document.title = to.meta.title ? `${to.meta.title} - ${appTitle}` : appTitle;

  // Check Admin Guard
  if (to.matched.some(record => record.meta.requiresAdmin)) {
    if (!state.adminAuthenticated) {
      return { name: 'AdminLogin', query: { redirect: to.fullPath } };
    }
  }

  // Check Student Guard
  if (to.matched.some(record => record.meta.requiresStudent)) {
    if (!state.currentStudentSession) {
      return { name: 'StudentLogin' };
    }

    // Check if student already voted when trying to open voting booth
    if (to.meta.requiresNotVoted && state.currentStudentSession.has_voted) {
      return { name: 'StudentDashboard' };
    }
  }

  return true;
});

