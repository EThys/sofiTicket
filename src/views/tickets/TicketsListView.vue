<template>
  <div class="mx-auto max-w-7xl px-4 py-6">
    <div class="mb-4 flex items-center justify-between gap-3">
      <div>
        <h1 class="text-lg font-semibold text-slate-900 dark:text-slate-50">Tickets</h1>
        <p class="text-[13px] text-slate-500 dark:text-slate-400">
          Vue liste des tickets avec filtres de base et actions rapides.
        </p>
      </div>
      <RouterLink to="/tickets/nouveau" class="btn-primary">
        Nouveau ticket
      </RouterLink>
    </div>

    <section class="mb-4 rounded-xl border bg-white p-3 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div class="flex flex-wrap items-center gap-3">
        <div>
          <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Agence</label>
          <select
            v-model="filterAgencyId"
            class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Toutes</option>
            <option v-for="ag in org.agencies" :key="ag.id" :value="ag.id">
              {{ ag.nom }}
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Priorité</label>
          <select
            v-model="filterPriority"
            class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Toutes</option>
            <option value="1">Niveau 1</option>
            <option value="2">Niveau 2</option>
            <option value="3">Niveau 3</option>
            <option value="4">Niveau 4</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Statut</label>
          <select
            v-model="filterStatus"
            class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Tous</option>
            <option value="NOUVEAU">Nouveau</option>
            <option value="ASSIGNE">Assigné</option>
            <option value="EN_COURS">En cours</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="RESOLU">Résolu</option>
            <option value="FERME">Fermé</option>
          </select>
        </div>
        <div class="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-full border border-slate-200 px-3 py-1 text-[12px] text-slate-600 hover:border-soficom-red hover:text-soficom-red dark:border-slate-700 dark:text-slate-300 dark:hover:border-soficom-red-light dark:hover:text-soficom-red-light"
            @click="resetFilters"
          >
            Réinitialiser
          </button>
          <button
            v-if="auth.isTechnicien"
            type="button"
            class="rounded-full border border-soficom-red-light/60 bg-soficom-red-light/10 px-3 py-1 text-[12px] text-soficom-red-dark hover:bg-soficom-red-light/20 dark:border-soficom-red-light/60 dark:text-soficom-red-light"
            @click="showMyTickets"
          >
            Mes tickets
          </button>
        </div>
      </div>
    </section>

    <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
      <table class="w-full table-auto text-left text-[13px]">
        <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
          <tr>
            <th class="py-2">Titre</th>
            <th class="py-2">Agence</th>
            <th class="py-2">Priorité</th>
            <th class="py-2">Statut</th>
            <th class="py-2">Assigné à</th>
            <th class="py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="t in filteredTickets"
            :key="t.id"
            class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200"
          >
            <td class="py-1.5">
              <RouterLink
                :to="`/tickets/${t.id}`"
                class="font-medium text-soficom-red hover:underline dark:text-soficom-red-light"
              >
                {{ t.titre || '(Sans titre)' }}
              </RouterLink>
              <div class="text-[11px] text-slate-500">
                Créé le {{ new Date(t.dateCreation).toLocaleString() }}
              </div>
            </td>
            <td class="py-1.5">
              {{ org.agencies.find((a) => a.id === t.agenceId)?.nom ?? '—' }}
            </td>
            <td class="py-1.5">
              <span class="badge-status" :class="priorityClass(t.priorite)">
                N{{ t.priorite }}
              </span>
            </td>
            <td class="py-1.5">
              <span class="badge-status" :class="statusClass(t.statut)">
                {{ t.statut }}
              </span>
            </td>
            <td class="py-1.5">
              {{
                t.technicienAssigneId
                  ? org.users.find((u) => u.id === t.technicienAssigneId)?.nomComplet ?? '—'
                  : 'Non assigné'
              }}
            </td>
            <td class="py-1.5 text-right">
              <button
                v-if="auth.isTechnicien || auth.isAdmin"
                type="button"
                class="mr-2 text-[12px] text-soficom-red underline hover:text-soficom-red-dark"
                @click="onAssignToMe(t.id)"
              >
                Prendre
              </button>
              <RouterLink
                :to="`/tickets/${t.id}`"
                class="text-[12px] text-slate-600 underline dark:text-slate-300"
              >
                Ouvrir
              </RouterLink>
            </td>
          </tr>
          <tr v-if="!filteredTickets.length">
            <td colspan="6" class="py-4 text-center text-[13px] text-slate-500">
              Aucun ticket pour le moment.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { computed, ref } from 'vue';
import { useTicketsStore } from '@/stores/tickets.store';
import { useOrgStore } from '@/stores/org.store';
import { useAuthStore } from '@/stores/auth.store';

const ticketsStore = useTicketsStore();
const org = useOrgStore();
const auth = useAuthStore();

const filterAgencyId = ref('');
const filterPriority = ref('');
const filterStatus = ref('');

const filteredTickets = computed(() =>
  ticketsStore.tickets.filter((t) => {
    if (filterAgencyId.value && t.agenceId !== filterAgencyId.value) return false;
    if (filterPriority.value && String(t.priorite) !== filterPriority.value) return false;
    if (filterStatus.value && t.statut !== filterStatus.value) return false;
    return true;
  })
);

const resetFilters = () => {
  filterAgencyId.value = '';
  filterPriority.value = '';
  filterStatus.value = '';
};

const onAssignToMe = (ticketId: string) => {
  if (!auth.user) return;
  // Permettre à tous les techniciens et admins de prendre n'importe quel ticket
  ticketsStore.assignTechnicien(ticketId, auth.user.id);
};

const priorityClass = (p: number) => {
  switch (p) {
    case 1:
      return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300';
    case 2:
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300';
    case 3:
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300';
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  }
};

const statusClass = (status: string) => {
  switch (status) {
    case 'NOUVEAU':
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    case 'ASSIGNE':
      return 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300';
    case 'EN_COURS':
      return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300';
    case 'EN_ATTENTE':
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300';
    case 'RESOLU':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300';
    case 'FERME':
      return 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100';
    default:
      return '';
  }
};
</script>


