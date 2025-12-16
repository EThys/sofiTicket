<template>
  <div class="mx-auto max-w-5xl px-4 py-6">
    <h1 class="mb-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
      {{ isEdit ? 'Détail du ticket' : 'Nouveau ticket' }}
    </h1>
    <p class="mb-4 text-[13px] text-slate-500 dark:text-slate-400">
      Formulaire de création/saisie avec mode brouillon, assignation d'agent et historique des commentaires.
    </p>

    <form class="grid gap-4 md:grid-cols-2" @submit.prevent="onSubmit">
      <div class="md:col-span-2">
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Titre *</label>
        <input
          v-model="titre"
          required
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] text-slate-900 outline-none focus:border-soficom-red focus:bg-white focus:ring-1 focus:ring-soficom-red dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
        />
      </div>

      <div class="md:col-span-2">
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Description détaillée</label>
        <textarea
          v-model="description"
          rows="4"
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] text-slate-900 outline-none focus:border-soficom-red focus:bg-white focus:ring-1 focus:ring-soficom-red dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
        ></textarea>
      </div>

      <div>
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Agence</label>
        <select
          v-model="agenceId"
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">Sélectionner...</option>
          <option v-for="ag in org.agencies" :key="ag.id" :value="ag.id">
            {{ ag.nom }}
          </option>
        </select>
      </div>

      <div>
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Type de problème</label>
        <select
          v-model="typeProbleme"
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">Sélectionner...</option>
          <option value="reseau">Réseau</option>
          <option value="logiciel">Logiciel</option>
          <option value="materiel">Matériel</option>
        </select>
      </div>

      <div>
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Priorité (auto-suggérée)</label>
        <select
          v-model="priorite"
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="1">Niveau 1 - Critique (&lt; 2h)</option>
          <option value="2">Niveau 2 - Élevée (&lt; 4h)</option>
          <option value="3">Niveau 3 - Moyenne (&lt; 8h)</option>
          <option value="4">Niveau 4 - Basse (&lt; 24h)</option>
        </select>
      </div>

      <div>
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Impact métier</label>
        <select
          v-model="impact"
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="FAIBLE">Faible</option>
          <option value="MOYEN">Moyen</option>
          <option value="CRITIQUE">Critique</option>
        </select>
      </div>

      <div>
        <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">
          Assigner à un technicien
        </label>
        <select
          v-model="technicienId"
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">Non assigné</option>
          <option
            v-for="tech in availableTechnicians"
            :key="tech.id"
            :value="tech.id"
          >
            {{ tech.nomComplet }} ({{ tech.email }})
          </option>
        </select>
      </div>

      <div class="md:col-span-2 flex items-center justify-between gap-3 pt-2">
        <button type="button" class="text-[13px] text-slate-500 underline" @click="onSaveDraft">
          Enregistrer en brouillon
        </button>
        <div class="flex gap-2">
          <button type="button" class="text-[13px] text-soficom-red underline" @click="onLoadTemplate">
            Charger un template
          </button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <span v-if="saving" class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            <span>{{ saving ? 'Enregistrement...' : 'Enregistrer le ticket' }}</span>
          </button>
        </div>
      </div>
    </form>

    <!-- Panneau chrono pour technicien -->
    <section
      v-if="auth.isTechnicien && currentTicketId && currentTicket"
      class="mt-6 grid gap-4 md:grid-cols-[2fr,1.5fr]"
    >
      <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Chronomètre</h2>
        <p class="mb-3 text-[12px] text-slate-500 dark:text-slate-400">
          Temps passé sur ce ticket (hors pauses). L'admin voit ces temps dans ses tableaux de bord.
        </p>
        <div class="flex items-end justify-between gap-4">
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400">Temps cumulé</p>
            <p class="text-3xl font-bold text-soficom-red dark:text-soficom-red-light">
              {{ formattedElapsed }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-500 dark:text-slate-400">SLA (prévu)</p>
            <p class="text-[13px] font-medium">
              <span v-if="currentTicket.dateResolutionPrevue">
                {{ formatDateTime(currentTicket.dateResolutionPrevue) }}
              </span>
              <span v-else>Non défini</span>
            </p>
          </div>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            v-if="!isRunning"
            type="button"
            class="btn-primary"
            @click="onStartWork"
          >
            {{ currentTicket.enPause || currentTicket.statut === 'ASSIGNE' ? 'Démarrer' : 'Reprendre' }}
          </button>
          <button
            v-else
            type="button"
            class="inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            @click="onPauseWork"
          >
            Mettre en pause
          </button>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-md border border-emerald-500 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 dark:border-emerald-400 dark:text-emerald-300 dark:hover:bg-emerald-900/30"
            @click="onMarkResolved"
          >
            Marquer résolu
          </button>
        </div>
      </div>

      <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Informations SLA</h2>
        <p class="mb-2 text-[12px] text-slate-500 dark:text-slate-400">
          Priorité N{{ priorite }} • Impact {{ impact }}
        </p>
        <ul class="space-y-1 text-[12px] text-slate-600 dark:text-slate-300">
          <li>N1 : Critique → résolution &lt; 2h</li>
          <li>N2 : Élevée → résolution &lt; 4h</li>
          <li>N3 : Moyenne → résolution &lt; 8h</li>
          <li>N4 : Basse → résolution &lt; 24h</li>
        </ul>
      </div>
    </section>

    <!-- Historique des commentaires -->
    <section class="mt-6 rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
      <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
        Historique & commentaires
      </h2>
      <p class="mb-3 text-[12px] text-slate-500 dark:text-slate-400">
        Ajoutez des commentaires internes (équipe technique) ou publics (visibles par le demandeur).
      </p>
      <div class="space-y-2 max-h-56 overflow-y-auto">
        <div
          v-for="c in ticketComments"
          :key="c.id"
          class="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-[12px] dark:border-slate-700 dark:bg-slate-800"
        >
          <div class="mb-1 flex items-center justify-between">
            <span class="font-medium">{{ c.interne ? 'Interne' : 'Public' }}</span>
            <span class="text-[11px] text-slate-500">{{ new Date(c.creeLe).toLocaleString() }}</span>
          </div>
          <p class="whitespace-pre-wrap text-[12px]">
            {{ c.contenu }}
          </p>
        </div>
        <p v-if="!ticketComments.length" class="text-[12px] text-slate-500">
          Aucun commentaire pour l'instant.
        </p>
      </div>

      <form class="mt-4 space-y-2" @submit.prevent="onAddComment">
        <textarea
          v-model="newComment"
          rows="2"
          placeholder="Ajouter un commentaire..."
          class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] dark:border-slate-700 dark:bg-slate-800"
        ></textarea>
        <div class="flex items-center justify-between gap-2">
          <label class="flex items-center gap-2 text-[12px] text-slate-600 dark:text-slate-300">
            <input v-model="commentInterne" type="checkbox" class="h-3 w-3" />
            Commentaire interne
          </label>
          <button type="submit" class="btn-primary">
            Ajouter
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTicketsStore } from '@/stores/tickets.store';
import { useOrgStore } from '@/stores/org.store';
import { useAuthStore } from '@/stores/auth.store';

const ticketsStore = useTicketsStore();
const org = useOrgStore();
const auth = useAuthStore();

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => !!route.params.id);

const titre = ref('');
const description = ref('');
const agenceId = ref('');
const typeProbleme = ref('');
const priorite = ref('3');
const impact = ref<'FAIBLE' | 'MOYEN' | 'CRITIQUE'>('MOYEN');
const technicienId = ref('');

const currentTicketId = ref<string | null>(null);

const currentTicket = computed(() =>
  currentTicketId.value ? ticketsStore.tickets.find((t) => t.id === currentTicketId.value) ?? null : null
);

const isRunning = ref(false);
let timerHandle: number | null = null;
const elapsedDisplaySeconds = ref(0);

const newComment = ref('');
const commentInterne = ref(true);
const saving = ref(false);

const availableTechnicians = computed(() => {
  // Permettre l'assignation de techniciens de toutes les agences
  return org.users.filter((u) => u.role === 'TECHNICIEN' && u.actif);
});

const ticketComments = computed(() =>
  currentTicketId.value
    ? ticketsStore.comments.filter((c) => c.ticketId === currentTicketId.value)
    : []
);

const recomputeElapsed = () => {
  if (!currentTicket.value) {
    elapsedDisplaySeconds.value = 0;
    return;
  }
  const base = currentTicket.value.tempsPasseSecondes ?? 0;
  elapsedDisplaySeconds.value = base;
};

const formattedElapsed = computed(() => {
  const total = elapsedDisplaySeconds.value;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
});

const startLocalTimer = () => {
  if (timerHandle != null) return;
  timerHandle = window.setInterval(() => {
    if (!currentTicket.value) return;
    const base = currentTicket.value.tempsPasseSecondes ?? 0;
    const startMs = ticketsStore.runningStartTimes[currentTicket.value.id];
    if (startMs) {
      const diff = Math.floor((Date.now() - startMs) / 1000);
      elapsedDisplaySeconds.value = base + diff;
    } else {
      elapsedDisplaySeconds.value = base;
    }
  }, 1000);
};

const stopLocalTimer = () => {
  if (timerHandle != null) {
    window.clearInterval(timerHandle);
    timerHandle = null;
  }
};

const onSaveDraft = () => {
  const draft = ticketsStore.createDraft();
  draft.titre = titre.value || '(Brouillon)';
  draft.description = description.value;
  draft.agenceId = agenceId.value;
  draft.typeProblemeId = typeProbleme.value;
  draft.priorite = Number(priorite.value) as any;
  draft.impactMetier = impact.value;
  currentTicketId.value = draft.id;
  recomputeElapsed();
};

const onLoadTemplate = () => {
  titre.value = 'Panne réseau agence';
  description.value =
    "Perte de connectivité sur l'agence, impactant les postes utilisateurs et les systèmes métiers.";
  typeProbleme.value = 'reseau';
  impact.value = 'CRITIQUE';
  priorite.value = '1';
};

const onSubmit = async () => {
  if (!auth.user) return;
  saving.value = true;
  try {
    const saved = ticketsStore.saveTicket({
      titre: titre.value,
      description: description.value,
      agenceId: agenceId.value,
      typeProblemeId: typeProbleme.value,
      priorite: Number(priorite.value) as any,
      impactMetier: impact.value,
      demandeurId: auth.user.id,
      technicienAssigneId: technicienId.value || null
    });
    currentTicketId.value = saved.id;
    recomputeElapsed();
    // Redirection vers la liste des tickets après sauvegarde
    router.push({ name: 'tickets' });
  } finally {
    saving.value = false;
  }
};

const onAddComment = () => {
  if (!auth.user || !currentTicketId.value || !newComment.value.trim()) return;
  ticketsStore.addComment({
    ticketId: currentTicketId.value,
    auteurId: auth.user.id,
    contenu: newComment.value.trim(),
    interne: commentInterne.value
  });
  newComment.value = '';
};

const onStartWork = () => {
  if (!currentTicketId.value) return;
  ticketsStore.startWork(currentTicketId.value);
  isRunning.value = true;
  startLocalTimer();
};

const onPauseWork = () => {
  if (!currentTicketId.value) return;
  ticketsStore.pauseWork(currentTicketId.value);
  isRunning.value = false;
  stopLocalTimer();
  recomputeElapsed();
};

const onMarkResolved = () => {
  if (!currentTicketId.value || !auth.user || !currentTicket.value) return;
  
  // Vérifier si le ticket était assigné à quelqu'un d'autre au moment où le technicien l'a pris
  const wasAssignedToSomeoneElse = currentTicket.value.technicienAssigneId && 
    currentTicket.value.technicienAssigneId !== auth.user.id;
  
  if (wasAssignedToSomeoneElse && !currentTicket.value.raisonPriseNonAssigne) {
    // Demander la raison de prise du ticket non assigné
    const raison = prompt(
      'Ce ticket était assigné à un autre technicien. Veuillez indiquer la raison pour laquelle vous l\'avez pris :'
    );
    if (!raison || !raison.trim()) {
      alert('Vous devez fournir une raison pour prendre un ticket non assigné.');
      return;
    }
    // Enregistrer la raison dans le ticket
    currentTicket.value.raisonPriseNonAssigne = raison.trim();
  }
  
  ticketsStore.markResolved(currentTicketId.value);
  isRunning.value = false;
  stopLocalTimer();
  recomputeElapsed();
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

onMounted(() => {
  if (currentTicket.value && currentTicket.value.statut === 'EN_COURS') {
    isRunning.value = true;
    startLocalTimer();
  } else {
    recomputeElapsed();
  }
});

onBeforeUnmount(() => {
  stopLocalTimer();
});
</script>


