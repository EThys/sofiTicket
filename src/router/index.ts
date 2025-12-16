import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import AuthLoginView from '@/views/auth/AuthLoginView.vue';
import TicketsListView from '@/views/tickets/TicketsListView.vue';
import TicketFormView from '@/views/tickets/TicketFormView.vue';
import AdminUsersView from '@/views/admin/AdminUsersView.vue';
import DashboardsMainView from '@/views/dashboards/DashboardsMainView.vue';
import TechnicianTicketsView from '@/views/technician/TechnicianTicketsView.vue';
import TechnicianHistoryView from '@/views/technician/TechnicianHistoryView.vue';
import { useAuthStore } from '@/stores/auth.store';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/tickets'
  },
  {
    path: '/auth/login',
    name: 'login',
    component: AuthLoginView
  },
  {
    path: '/tickets',
    name: 'tickets',
    component: TicketsListView
  },
  {
    path: '/tickets/nouveau',
    name: 'ticket-create',
    component: TicketFormView
  },
  {
    path: '/tickets/:id',
    name: 'ticket-detail',
    component: TicketFormView,
    props: true
  },
  {
    path: '/technicien/mes-tickets',
    name: 'technician-tickets',
    component: TechnicianTicketsView,
    meta: { requiresRole: ['TECHNICIEN', 'ADMIN'] }
  },
  {
    path: '/technicien/historique',
    name: 'technician-history',
    component: TechnicianHistoryView,
    meta: { requiresRole: ['TECHNICIEN', 'ADMIN'] }
  },
  {
    path: '/admin/utilisateurs',
    name: 'admin-users',
    component: AdminUsersView,
    meta: { requiresRole: ['ADMIN', 'SUPERVISEUR'] }
  },
  {
    path: '/dashboards',
    name: 'dashboards',
    component: DashboardsMainView,
    meta: { requiresRole: ['ADMIN', 'SUPERVISEUR'] }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  const publicRoutes = ['login'];
  const auth = useAuthStore();

  if (!auth.isAuthenticated && !publicRoutes.includes(to.name as string)) {
    return { name: 'login' };
  }

  if (auth.isAuthenticated && to.name === 'login') {
    return { name: 'tickets' };
  }

  const requiredRoles = (to.meta?.requiresRole ?? []) as string[];
  if (requiredRoles.length > 0 && auth.user && !requiredRoles.includes(auth.user.role)) {
    // accès refusé : on renvoie vers la liste de tickets
    return { name: 'tickets' };
  }

  return true;
});

export default router;


