<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
    <div class="flex min-h-screen">
      <!-- Sidebar -->
      <aside
        class="hidden w-64 flex-shrink-0 bg-soficom-red-dark px-4 py-4 text-slate-50 shadow-lg dark:bg-black md:flex md:flex-col"
      >
        <div class="mb-6 flex items-center gap-2 px-1">
          <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-soficom-red text-sm font-bold text-white shadow-sm">
            ST
          </div>
          <div>
            <p class="text-[14px] font-semibold text-soficom-red-white">
              Soficom Ticket
            </p>
            <p class="text-[11px] text-soficom-red-light/90">
              Portail interne IT
            </p>
          </div>
        </div>

        <nav class="flex-1 space-y-1 text-[13px]">
          <RouterLink
            to="/tickets"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-soficom-red-white/80 hover:bg-soficom-red-light/20 hover:text-soficom-red-white"
            :class="isRouteActive('tickets') ? 'bg-soficom-red-light/25 text-soficom-red-white' : ''"
          >
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-soficom-red-white/90"></span>
            <span>Tickets</span>
          </RouterLink>

          <RouterLink
            v-if="auth.isTechnicien || auth.isAdmin"
            to="/technicien/mes-tickets"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-soficom-red-white/80 hover:bg-soficom-red-light/20 hover:text-soficom-red-white"
            :class="isRouteActive('technician-tickets') ? 'bg-soficom-red-light/25 text-soficom-red-white' : ''"
          >
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-soficom-red-white/60"></span>
            <span>Espace technicien</span>
          </RouterLink>

          <RouterLink
            v-if="auth.isTechnicien || auth.isAdmin"
            to="/technicien/historique"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-soficom-red-white/80 hover:bg-soficom-red-light/20 hover:text-soficom-red-white"
            :class="isRouteActive('technician-history') ? 'bg-soficom-red-light/25 text-soficom-red-white' : ''"
          >
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-soficom-red-white/60"></span>
            <span>Mon historique</span>
          </RouterLink>

          <RouterLink
            v-if="auth.isAdmin"
            to="/admin/utilisateurs"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-soficom-red-white/80 hover:bg-soficom-red-light/20 hover:text-soficom-red-white"
            :class="isRouteActive('admin-users') ? 'bg-soficom-red-light/25 text-soficom-red-white' : ''"
          >
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-soficom-red-white/60"></span>
            <span>Administration</span>
          </RouterLink>

          <RouterLink
            v-if="auth.isAdmin"
            to="/dashboards"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-soficom-red-white/80 hover:bg-soficom-red-light/20 hover:text-soficom-red-white"
            :class="isRouteActive('dashboards') ? 'bg-soficom-red-light/25 text-soficom-red-white' : ''"
          >
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-soficom-red-white/60"></span>
            <span>Tableaux de bord</span>
          </RouterLink>
        </nav>

        <div class="mt-4 border-t border-soficom-red-light/40 pt-4 text-[12px]">
          <div class="mb-2 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="truncate text-[13px] font-medium text-soficom-red-white">
                {{ auth.user?.nomComplet ?? 'Non connecté' }}
              </p>
              <p class="truncate text-[11px] text-soficom-red-light/80">
                {{ auth.user?.email ?? '' }}
              </p>
            </div>
            <span
              v-if="auth.user"
              class="inline-flex items-center rounded-full bg-soficom-red-light/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-soficom-red-white"
            >
              {{ auth.user.role }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <button
              type="button"
              class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-soficom-red-light/60 text-[13px] text-soficom-red-white hover:bg-soficom-red-light/20"
              @click="onToggleTheme"
            >
              <span v-if="theme.mode === 'light'">🌙</span>
              <span v-else>☀️</span>
            </button>
            <button
              v-if="auth.isAuthenticated"
              type="button"
              class="text-[12px] text-soficom-red-light hover:text-soficom-red-white"
              @click="onLogout"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </aside>

      <!-- Main area -->
      <div class="flex min-h-screen flex-1 flex-col">
        <!-- Top bar (mobile + titre de page) -->
        <header class="flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 text-[13px] shadow-sm dark:border-slate-800 dark:bg-slate-900/90 md:px-6">
          <div class="flex items-center gap-2 md:hidden">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-soficom-red text-xs font-bold text-white">
              ST
            </div>
            <div>
              <p class="text-[13px] font-semibold text-soficom-red dark:text-soficom-red-light">
                Soficom Ticket
              </p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">
                Portail interne
              </p>
            </div>
          </div>
          <div class="hidden md:block">
            <p class="text-[12px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Espace {{ espaceCourant }}
            </p>
          </div>
          <div class="flex items-center gap-3 text-[12px]">
            <span v-if="auth.user" class="hidden text-slate-600 dark:text-slate-300 sm:inline">
              Connecté en tant que
              <span class="font-medium">{{ auth.user.nomComplet }}</span>
              ({{ auth.user.role }})
            </span>
            <button
              type="button"
              class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 text-[13px] text-slate-600 hover:border-soficom-red hover:text-soficom-red dark:border-slate-600 dark:text-slate-200 dark:hover:border-soficom-red-light dark:hover:text-soficom-red-light md:hidden"
              @click="onToggleTheme"
            >
              <span v-if="theme.mode === 'light'">🌙</span>
              <span v-else>☀️</span>
            </button>
          </div>
        </header>

        <main class="flex-1 bg-slate-50 p-3 dark:bg-slate-900 md:p-6">
          <div class="mx-auto max-w-7xl">
            <RouterView />
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import { computed, onMounted } from 'vue';
import { useThemeStore } from '@/stores/theme.store';
import { useAuthStore } from '@/stores/auth.store';

const theme = useThemeStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

onMounted(() => {
  theme.initFromSystem();
});

const onToggleTheme = () => {
  theme.toggle();
};

const onLogout = () => {
  auth.logout();
  router.push({ name: 'login' });
};

const isRouteActive = (name: string) => route.name === name;

const espaceCourant = computed(() => {
  if (route.name === 'tickets' || route.name === 'ticket-create' || route.name === 'ticket-detail') {
    if (auth.isTechnicien) return 'Technicien';
    if (auth.isAdmin) return 'Supervision des tickets';
    return 'Demandeur';
  }
  if (route.name === 'admin-users') return 'Administration';
  if (route.name === 'dashboards') return 'Tableaux de bord';
  if (route.name === 'login') return 'Authentification';
  return 'Application';
});
</script>


