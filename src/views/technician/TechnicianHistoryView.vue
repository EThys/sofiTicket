<template>
  <div class="space-y-4">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Historique de mes tickets
        </h1>
        <p class="text-[13px] text-slate-500 dark:text-slate-400">
          Commentaires et activités sur vos tickets assignés, triés par date.
        </p>
      </div>
    </header>

    <section class="rounded-xl border bg-white p-4 text-[13px] shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Filtres et tri
        </h2>
        <div class="flex flex-wrap gap-2">
          <select
            v-model="filterType"
            class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12px] dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Tous les commentaires</option>
            <option value="interne">Interne uniquement</option>
            <option value="public">Public uniquement</option>
          </select>
          <select
            v-model="sortOrder"
            class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12px] dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="desc">Plus récent d'abord</option>
            <option value="asc">Plus ancien d'abord</option>
          </select>
          <select
            v-model="filterTicket"
            class="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12px] dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">Tous les tickets</option>
            <option v-for="t in myTickets" :key="t.id" :value="t.id">
              {{ t.titre || t.id }}
            </option>
          </select>
        </div>
      </div>

      <p class="mb-3 text-[12px] text-slate-500 dark:text-slate-400">
        {{ filteredHistory.length }} commentaire(s) trouvé(s) sur {{ myTickets.length }} ticket(s) assigné(s).
      </p>

      <div class="space-y-3">
        <div
          v-for="group in groupedByDate"
          :key="group.date"
          class="rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-700 dark:bg-slate-800/50"
        >
          <h3 class="mb-2 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
            {{ group.dateLabel }}
          </h3>
          <div class="space-y-2">
            <div
              v-for="c in group.comments"
              :key="c.id"
              class="rounded-lg border border-slate-100 bg-white px-3 py-2.5 text-[12px] dark:border-slate-700 dark:bg-slate-900"
            >
              <div class="mb-1.5 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span
                    class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    :class="c.interne ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'"
                  >
                    {{ c.interne ? 'Interne' : 'Public' }}
                  </span>
                  <span class="text-[11px] text-slate-500">
                    {{ formatTime(c.creeLe) }}
                  </span>
                </div>
                <RouterLink
                  :to="`/tickets/${c.ticketId}`"
                  class="text-[11px] font-medium text-soficom-red hover:underline dark:text-soficom-red-light"
                >
                  {{ getTicketTitle(c.ticketId) }}
                </RouterLink>
              </div>
              <p class="whitespace-pre-wrap text-[12px] leading-relaxed text-slate-700 dark:text-slate-200">
                {{ c.contenu }}
              </p>
            </div>
          </div>
        </div>
        <p v-if="!filteredHistory.length" class="py-6 text-center text-[13px] text-slate-500">
          Aucun commentaire trouvé pour vos tickets.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useTicketsStore } from '@/stores/tickets.store';
import { useAuthStore } from '@/stores/auth.store';
import type { Ticket } from '@/types/domain';

const ticketsStore = useTicketsStore();
const auth = useAuthStore();

const filterType = ref('');
const sortOrder = ref<'asc' | 'desc'>('desc');
const filterTicket = ref('');

const myTickets = computed(() => {
  if (!auth.user) return [];
  return ticketsStore.tickets.filter((t) => t.technicienAssigneId === auth.user!.id);
});

const myTicketIds = computed(() => myTickets.value.map((t) => t.id));

const filteredHistory = computed(() => {
  let result = ticketsStore.comments.filter((c) => myTicketIds.value.includes(c.ticketId));
  
  if (filterType.value === 'interne') {
    result = result.filter((c) => c.interne);
  } else if (filterType.value === 'public') {
    result = result.filter((c) => !c.interne);
  }
  
  if (filterTicket.value) {
    result = result.filter((c) => c.ticketId === filterTicket.value);
  }
  
  result.sort((a, b) => {
    const timeA = new Date(a.creeLe).getTime();
    const timeB = new Date(b.creeLe).getTime();
    return sortOrder.value === 'desc' ? timeB - timeA : timeA - timeB;
  });
  
  return result;
});

const groupedByDate = computed(() => {
  const groups: Record<string, typeof filteredHistory.value> = {};
  
  filteredHistory.value.forEach((c) => {
    const date = new Date(c.creeLe);
    const dateKey = date.toISOString().split('T')[0];
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(c);
  });
  
  return Object.entries(groups)
    .sort((a, b) => {
      return sortOrder.value === 'desc' ? b[0].localeCompare(a[0]) : a[0].localeCompare(b[0]);
    })
    .map(([date, comments]) => ({
      date,
      dateLabel: formatDateLabel(date),
      comments: comments.sort((a, b) => {
        const timeA = new Date(a.creeLe).getTime();
        const timeB = new Date(b.creeLe).getTime();
        return sortOrder.value === 'desc' ? timeB - timeA : timeA - timeB;
      })
    }));
});

const formatDateLabel = (isoDate: string) => {
  const date = new Date(isoDate);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (date.toDateString() === today.toDateString()) {
    return `Aujourd'hui (${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })})`;
  } else if (date.toDateString() === yesterday.toDateString()) {
    return `Hier (${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })})`;
  } else {
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
};

const formatTime = (iso: string) => {
  return new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const getTicketTitle = (ticketId: string) => {
  return ticketsStore.tickets.find((t) => t.id === ticketId)?.titre ?? ticketId;
};
</script>

