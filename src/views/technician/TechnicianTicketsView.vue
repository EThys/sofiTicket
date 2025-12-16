<template>
  <div class="space-y-4">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Espace technicien
        </h1>
        <p class="text-[13px] text-slate-500 dark:text-slate-400">
          Vue concentrée sur vos tickets assignés, avec chrono et actions rapides.
        </p>
      </div>
    </header>

    <section class="rounded-2xl bg-gradient-to-r from-soficom-red-dark to-soficom-red-light px-4 py-3 text-[13px] text-white shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-xs uppercase tracking-wide text-white/80">Synthèse</p>
          <p class="mt-1 text-sm font-semibold">
            {{ myTickets.length }} ticket(s) assigné(s)
          </p>
        </div>
        <div class="flex gap-4">
          <div class="text-right">
            <p class="text-[11px] text-white/75">En cours</p>
            <p class="text-lg font-bold">
              {{ countByStatus('EN_COURS') }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-[11px] text-white/75">En pause</p>
            <p class="text-lg font-bold">
              {{ countPaused }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="rounded-xl border bg-white p-4 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 class="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
        Mes tickets
      </h2>
      <table class="w-full table-auto text-left text-[13px]">
        <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
          <tr>
            <th class="py-2">Titre</th>
            <th class="py-2">Statut</th>
            <th class="py-2">Temps passé</th>
            <th class="py-2">SLA</th>
            <th class="py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="t in myTickets"
            :key="t.id"
            class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200"
          >
            <td class="py-2">
              <RouterLink
                :to="`/tickets/${t.id}`"
                class="font-medium text-soficom-red-white hover:underline dark:text-soficom-red-light"
              >
                {{ t.titre || '(Sans titre)' }}
              </RouterLink>
              <div class="text-[11px] text-slate-500">
                Créé le {{ new Date(t.dateCreation).toLocaleString() }}
              </div>
            </td>
            <td class="py-2">
              <span class="badge-status" :class="statusClass(t.statut, t.enPause)">
                {{ t.statut }}
              </span>
            </td>
            <td class="py-2">
              <span class="font-mono text-[12px]">
                {{ formatElapsed(t) }}
              </span>
            </td>
            <td class="py-2 text-[12px]">
              <span v-if="t.dateResolutionPrevue">
                {{ formatDateTime(t.dateResolutionPrevue) }}
              </span>
              <span v-else class="text-slate-400">—</span>
            </td>
            <td class="py-2 text-right">
              <div class="flex flex-wrap justify-end gap-2">
                <button
                  v-if="t.statut === 'ASSIGNE' || t.enPause"
                  type="button"
                  class="rounded-full bg-emerald-500 px-3 py-1 text-[12px] font-medium text-white hover:bg-emerald-600"
                  @click="start(t.id)"
                >
                  Démarrer
                </button>
                <button
                  v-else-if="t.statut === 'EN_COURS'"
                  type="button"
                  class="rounded-full border border-orange-400 px-3 py-1 text-[12px] font-medium text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/30"
                  @click="pause(t.id)"
                >
                  Pause
                </button>
                <button
                  type="button"
                  class="rounded-full border border-emerald-500 px-3 py-1 text-[12px] font-medium text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                  @click="resolve(t.id)"
                >
                  Terminer
                </button>
                <RouterLink
                  :to="`/tickets/${t.id}`"
                  class="rounded-full border border-slate-300 px-3 py-1 text-[12px] text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Ouvrir
                </RouterLink>
              </div>
            </td>
          </tr>
          <tr v-if="!myTickets.length">
            <td colspan="5" class="py-6 text-center text-[13px] text-slate-500">
              Aucun ticket ne vous est encore assigné.
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useTicketsStore } from '@/stores/tickets.store';
import { useAuthStore } from '@/stores/auth.store';
import type { Ticket } from '@/types/domain';

const ticketsStore = useTicketsStore();
const auth = useAuthStore();

const nowMs = ref(Date.now());
let timer: number | null = null;

const myTickets = computed(() => {
  if (!auth.user) return [];
  return ticketsStore.tickets.filter((t) => t.technicienAssigneId === auth.user!.id);
});

const countByStatus = (status: Ticket['statut']) =>
  myTickets.value.filter((t) => t.statut === status).length;

const countPaused = computed(() => myTickets.value.filter((t) => t.enPause).length);

const formatElapsed = (t: Ticket) => {
  const base = t.tempsPasseSecondes ?? 0;
  const start = ticketsStore.runningStartTimes[t.id];
  const extra = start ? Math.floor((nowMs.value - start) / 1000) : 0;
  const total = base + extra;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

const start = (id: string) => {
  ticketsStore.startWork(id);
};

const pause = (id: string) => {
  ticketsStore.pauseWork(id);
};

const resolve = (id: string) => {
  if (!auth.user) return;
  const ticket = ticketsStore.tickets.find((t) => t.id === id);
  if (!ticket) return;
  
  // Vérifier si le ticket était assigné à quelqu'un d'autre au moment où le technicien l'a pris
  const wasAssignedToSomeoneElse = ticket.technicienAssigneId && 
    ticket.technicienAssigneId !== auth.user.id;
  
  if (wasAssignedToSomeoneElse && !ticket.raisonPriseNonAssigne) {
    // Demander la raison de prise du ticket non assigné
    const raison = prompt(
      'Ce ticket était assigné à un autre technicien. Veuillez indiquer la raison pour laquelle vous l\'avez pris :'
    );
    if (!raison || !raison.trim()) {
      alert('Vous devez fournir une raison pour prendre un ticket non assigné.');
      return;
    }
    // Enregistrer la raison dans le ticket
    ticket.raisonPriseNonAssigne = raison.trim();
  }
  
  ticketsStore.markResolved(id);
};

const statusClass = (status: Ticket['statut'], enPause?: boolean) => {
  if (enPause) {
    return 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300';
  }
  switch (status) {
    case 'NOUVEAU':
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    case 'ASSIGNE':
      return 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300';
    case 'EN_COURS':
      return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300';
    case 'RESOLU':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300';
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  }
};

onMounted(() => {
  timer = window.setInterval(() => {
    nowMs.value = Date.now();
  }, 1000);
});

onBeforeUnmount(() => {
  if (timer != null) {
    window.clearInterval(timer);
    timer = null;
  }
});
</script>


