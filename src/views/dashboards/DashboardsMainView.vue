<template>
  <div class="mx-auto max-w-7xl px-4 py-6">
    <h1 class="mb-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
      Vue d'ensemble des tickets
    </h1>
    <p class="mb-4 text-[13px] text-slate-500 dark:text-slate-400">
      Supervision globale : tickets nouveaux, en cours, en pause, résolus et respect des SLA.
    </p>

    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <p class="text-[12px] font-medium text-slate-500 dark:text-slate-400">Nouveaux</p>
        <p class="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50">
          {{ stats.nouveaux }}
        </p>
      </div>
      <div class="rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <p class="text-[12px] font-medium text-slate-500 dark:text-slate-400">En cours</p>
        <p class="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-300">
          {{ stats.enCours }}
        </p>
      </div>
      <div class="rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <p class="text-[12px] font-medium text-slate-500 dark:text-slate-400">En pause</p>
        <p class="mt-2 text-2xl font-bold text-orange-600 dark:text-orange-300">
          {{ stats.enPause }}
        </p>
      </div>
      <div class="rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <p class="text-[12px] font-medium text-slate-500 dark:text-slate-400">Résolus</p>
        <p class="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-300">
          {{ stats.resolus }}
        </p>
      </div>
    </div>

    <div class="mt-6 grid gap-4 lg:grid-cols-[2fr,1.5fr]">
      <section class="rounded-xl border bg-white p-4 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div class="mb-3 flex items-center justify-between gap-3">
          <h2 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Tickets en pause
          </h2>
          <div class="flex items-center gap-2 text-[12px]">
            <label class="text-slate-500 dark:text-slate-400">Filtrer par technicien</label>
            <select
              v-model="selectedTechnicianId"
              class="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[12px] dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Tous</option>
              <option v-for="tech in technicians" :key="tech.id" :value="tech.id">
                {{ tech.nomComplet }}
              </option>
            </select>
          </div>
        </div>
        <table class="w-full table-auto text-left text-[13px]">
          <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
            <tr>
              <th class="py-2">Titre</th>
              <th class="py-2">Technicien</th>
              <th class="py-2">Agence</th>
              <th class="py-2">Pris le</th>
              <th class="py-2">Démarré le</th>
              <th class="py-2">Temps passé</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="t in pausedTickets"
              :key="t.id"
              class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              <td class="py-1.5">
                {{ t.titre || '(Sans titre)' }}
              </td>
              <td class="py-1.5">
                {{
                  t.technicienAssigneId
                    ? org.users.find((u) => u.id === t.technicienAssigneId)?.nomComplet ?? '—'
                    : 'Non assigné'
                }}
              </td>
              <td class="py-1.5">
                {{ org.agencies.find((a) => a.id === t.agenceId)?.nom ?? '—' }}
              </td>
              <td class="py-1.5 text-[12px]">
                <span v-if="t.dateAssignationTechnicien">
                  {{ formatFullDate(t.dateAssignationTechnicien) }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="py-1.5 text-[12px]">
                <span v-if="t.dateDernierDebutTravail">
                  {{ formatFullDate(t.dateDernierDebutTravail) }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="py-1.5 font-mono text-[12px]">
                {{ formatElapsed(t.tempsPasseSecondes ?? 0) }}
              </td>
            </tr>
            <tr v-if="!pausedTickets.length">
              <td colspan="3" class="py-4 text-center text-[13px] text-slate-500">
                Aucun ticket en pause.
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="rounded-xl border bg-white p-4 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div class="mb-3 flex items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Historique complet (tous rôles)
          </h2>
          <div class="flex gap-2">
            <select
              v-model="historyFilterType"
              class="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Tous</option>
              <option value="interne">Interne</option>
              <option value="public">Public</option>
            </select>
            <select
              v-model="historySortOrder"
              class="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="desc">Plus récent</option>
              <option value="asc">Plus ancien</option>
            </select>
          </div>
        </div>
        <p class="mb-3 text-[11px] text-slate-500 dark:text-slate-400">
          {{ filteredHistory.length }} commentaire(s) • Auteur, ticket, date et contenu détaillés.
        </p>
        <div class="space-y-2 max-h-96 overflow-y-auto">
          <div
            v-for="c in filteredHistory"
            :key="c.id"
            class="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-[12px] dark:border-slate-700 dark:bg-slate-800"
          >
            <div class="mb-1.5 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span
                  class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  :class="c.interne ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'"
                >
                  {{ c.interne ? 'Interne' : 'Public' }}
                </span>
                <span class="font-medium text-slate-700 dark:text-slate-200">
                  {{ getAuthorName(c.auteurId) }}
                </span>
              </div>
              <span class="text-[11px] text-slate-500">
                {{ formatFullDate(c.creeLe) }}
              </span>
            </div>
            <p class="mb-1.5 whitespace-pre-wrap text-[12px] leading-relaxed">
              {{ c.contenu }}
            </p>
            <div class="flex items-center justify-between gap-2 text-[11px]">
              <RouterLink
                :to="`/tickets/${c.ticketId}`"
                class="font-medium text-soficom-red hover:underline dark:text-soficom-red-light"
              >
                Ticket: {{ getTicketTitle(c.ticketId) }}
              </RouterLink>
              <span class="text-slate-400">
                {{ getTicketStatus(c.ticketId) }}
              </span>
            </div>
          </div>
          <p v-if="!filteredHistory.length" class="py-4 text-center text-[13px] text-slate-500">
            Aucun commentaire trouvé.
          </p>
        </div>
      </section>
    </div>

    <!-- Tickets en cours et résolus -->
    <div class="mt-6 grid gap-4 lg:grid-cols-[2fr,1.5fr]">
      <section class="rounded-xl border bg-white p-4 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          Tickets en cours & résolus
        </h2>
        <table class="w-full table-auto text-left text-[13px]">
          <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
            <tr>
              <th class="py-2">Titre</th>
              <th class="py-2">Technicien</th>
              <th class="py-2">Statut</th>
              <th class="py-2">Pris le</th>
              <th class="py-2">Démarré le</th>
              <th class="py-2">Temps passé</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="t in inProgressAndResolved"
              :key="t.id"
              class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              <td class="py-1.5">
                {{ t.titre || '(Sans titre)' }}
              </td>
              <td class="py-1.5">
                {{
                  t.technicienAssigneId
                    ? org.users.find((u) => u.id === t.technicienAssigneId)?.nomComplet ?? '—'
                    : 'Non assigné'
                }}
              </td>
              <td class="py-1.5">
                {{ t.statut }}
              </td>
              <td class="py-1.5 text-[12px]">
                <span v-if="t.dateAssignationTechnicien">
                  {{ formatFullDate(t.dateAssignationTechnicien) }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="py-1.5 text-[12px]">
                <span v-if="t.dateDernierDebutTravail">
                  {{ formatFullDate(t.dateDernierDebutTravail) }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="py-1.5 font-mono text-[12px]">
                {{ formatElapsed(t.tempsPasseSecondes ?? 0) }}
              </td>
            </tr>
            <tr v-if="!inProgressAndResolved.length">
              <td colspan="6" class="py-4 text-center text-[13px] text-slate-500">
                Aucun ticket en cours ou résolu pour ce filtre.
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="rounded-xl border bg-white p-4 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          Statistiques par technicien
        </h2>
        <table class="w-full table-auto text-left text-[13px]">
          <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
            <tr>
              <th class="py-2">Technicien</th>
              <th class="py-2">Tickets résolus</th>
              <th class="py-2">Temps total</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="stat in perTechnicianStats"
              :key="stat.id"
              class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              <td class="py-1.5">
                {{ stat.name }}
              </td>
              <td class="py-1.5">
                {{ stat.resolvedCount }}
              </td>
              <td class="py-1.5 font-mono text-[12px]">
                {{ formatElapsed(stat.totalSeconds) }}
              </td>
            </tr>
            <tr v-if="!perTechnicianStats.length">
              <td colspan="3" class="py-4 text-center text-[13px] text-slate-500">
                Aucune statistique disponible.
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useTicketsStore } from '@/stores/tickets.store';
import { useOrgStore } from '@/stores/org.store';

const ticketsStore = useTicketsStore();
const org = useOrgStore();

const historyFilterType = ref('');
const historySortOrder = ref<'asc' | 'desc'>('desc');
const selectedTechnicianId = ref('');

const technicians = computed(() =>
  org.users.filter((u) => u.role === 'TECHNICIEN' && u.actif)
);

const filteredTickets = computed(() => {
  if (!selectedTechnicianId.value) return ticketsStore.tickets;
  return ticketsStore.tickets.filter((t) => t.technicienAssigneId === selectedTechnicianId.value);
});

const stats = computed(() => {
  const all = filteredTickets.value;
  return {
    nouveaux: all.filter((t) => t.statut === 'NOUVEAU').length,
    enCours: all.filter((t) => t.statut === 'EN_COURS').length,
    enPause: all.filter((t) => t.enPause).length,
    resolus: all.filter((t) => t.statut === 'RESOLU').length
  };
});

const pausedTickets = computed(() => filteredTickets.value.filter((t) => t.enPause));

const inProgressAndResolved = computed(() =>
  filteredTickets.value.filter((t) => t.statut === 'EN_COURS' || t.statut === 'RESOLU')
);

const filteredHistory = computed(() => {
  let result = [...ticketsStore.comments];
  
  if (historyFilterType.value === 'interne') {
    result = result.filter((c) => c.interne);
  } else if (historyFilterType.value === 'public') {
    result = result.filter((c) => !c.interne);
  }
  
  result.sort((a, b) => {
    const timeA = new Date(a.creeLe).getTime();
    const timeB = new Date(b.creeLe).getTime();
    return historySortOrder.value === 'desc' ? timeB - timeA : timeA - timeB;
  });
  
  return result;
});

const formatElapsed = (total: number) => {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const formatFullDate = (iso: string) => {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const getAuthorName = (userId: string) => {
  return org.users.find((u) => u.id === userId)?.nomComplet ?? userId;
};

const getTicketTitle = (ticketId: string) => {
  return ticketsStore.tickets.find((t) => t.id === ticketId)?.titre ?? ticketId;
};

const getTicketStatus = (ticketId: string) => {
  const ticket = ticketsStore.tickets.find((t) => t.id === ticketId);
  return ticket ? ticket.statut : '—';
};

const perTechnicianStats = computed(() => {
  const map = new Map<
    string,
    {
      name: string;
      resolvedCount: number;
      totalSeconds: number;
    }
  >();

  ticketsStore.tickets.forEach((t) => {
    if (!t.technicienAssigneId || t.statut !== 'RESOLU') return;
    const tech = org.users.find((u) => u.id === t.technicienAssigneId);
    const id = t.technicienAssigneId;
    const name = tech?.nomComplet ?? id;
    if (!map.has(id)) {
      map.set(id, {
        name,
        resolvedCount: 0,
        totalSeconds: 0
      });
    }
    const entry = map.get(id)!;
    entry.resolvedCount += 1;
    entry.totalSeconds += t.tempsPasseSecondes ?? 0;
  });

  return Array.from(map.values());
});
</script>


