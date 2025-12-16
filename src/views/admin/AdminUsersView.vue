<template>
  <div class="mx-auto max-w-7xl px-4 py-6">
    <h1 class="mb-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
      Utilisateurs, agences & rôles
    </h1>
    <p class="mb-4 text-[13px] text-slate-500 dark:text-slate-400">
      Créez des agences, gérez les agents et assignez des rôles et équipes techniques.
    </p>

    <div class="mb-4 inline-flex rounded-full border border-slate-200 bg-white p-1 text-[13px] dark:border-slate-700 dark:bg-slate-900">
      <button
        v-for="tabOption in tabs"
        :key="tabOption.id"
        type="button"
        class="rounded-full px-3 py-1"
        :class="tab === tabOption.id ? 'bg-soficom-red text-white' : 'text-slate-600 dark:text-slate-300'"
        @click="tab = tabOption.id"
      >
        {{ tabOption.label }}
      </button>
    </div>

    <!-- Agences -->
    <section v-if="tab === 'agences'" class="grid gap-4 md:grid-cols-[2fr,1.2fr]">
      <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Liste des agences</h2>
        <table class="w-full table-auto text-left text-[13px]">
          <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
            <tr>
              <th class="py-2">Nom</th>
              <th class="py-2">Code</th>
              <th class="py-2">Parent</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ag in org.agencies" :key="ag.id" class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200">
              <td class="py-1.5">{{ ag.nom }}</td>
              <td class="py-1.5">{{ ag.code }}</td>
              <td class="py-1.5">
                {{ org.agencies.find((a) => a.id === ag.parentId)?.nom ?? '—' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Nouvelle agence</h2>
        <form class="space-y-3" @submit.prevent="onCreateAgency">
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Nom</label>
            <input
              v-model="newAgencyName"
              required
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Code</label>
            <input
              v-model="newAgencyCode"
              required
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] uppercase tracking-wide dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Parent (optionnel)</label>
            <select
              v-model="newAgencyParentId"
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
            >
              <option :value="null">Aucun</option>
              <option v-for="ag in org.agencies" :key="ag.id" :value="ag.id">
                {{ ag.nom }}
              </option>
            </select>
          </div>
          <button type="submit" class="btn-primary w-full">
            Ajouter l'agence
          </button>
        </form>
      </div>
    </section>

    <!-- Utilisateurs -->
    <section v-else class="grid gap-4 md:grid-cols-[2fr,1.4fr]">
      <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Agents</h2>
        <table class="w-full table-auto text-left text-[13px]">
          <thead class="border-b border-slate-200 text-slate-500 dark:border-slate-700">
            <tr>
              <th class="py-2">Nom</th>
              <th class="py-2">Rôle</th>
              <th class="py-2">Agence</th>
              <th class="py-2">État</th>
              <th class="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="user in org.users"
              :key="user.id"
              class="border-b border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            >
              <td class="py-1.5">
                <div class="font-medium">{{ user.nomComplet }}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">{{ user.email }}</div>
              </td>
              <td class="py-1.5">
                <select
                  v-model="user.role"
                  class="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[12px] dark:border-slate-700 dark:bg-slate-800"
                  @change="onChangeRole(user.id, user.role)"
                >
                  <option value="DEMANDEUR">Demandeur</option>
                  <option value="TECHNICIEN">Technicien</option>
                  <option value="SUPERVISEUR">Superviseur</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </td>
              <td class="py-1.5">
                {{ org.agencies.find((a) => a.id === user.agenceId)?.nom ?? '—' }}
              </td>
              <td class="py-1.5">
                <span
                  class="rounded-full px-2 py-0.5 text-[11px]"
                  :class="user.actif ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'"
                >
                  {{ user.actif ? 'Actif' : 'Inactif' }}
                </span>
              </td>
              <td class="py-1.5 text-right">
                <button
                  type="button"
                  class="text-[12px] text-soficom-red underline"
                  @click="org.toggleUserActive(user.id)"
                >
                  {{ user.actif ? 'Désactiver' : 'Activer' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="rounded-xl border bg-white p-4 text-[13px] dark:border-slate-700 dark:bg-slate-900">
        <h2 class="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Nouvel agent</h2>
        <form class="space-y-3" @submit.prevent="onCreateUser">
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Nom complet</label>
            <input
              v-model="newUserName"
              required
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Email</label>
            <input
              v-model="newUserEmail"
              type="email"
              required
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Agence</label>
            <select
              v-model="newUserAgencyId"
              required
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">Sélectionner...</option>
              <option v-for="ag in org.agencies" :key="ag.id" :value="ag.id">
                {{ ag.nom }}
              </option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-[12px] text-slate-600 dark:text-slate-300">Rôle</label>
            <select
              v-model="newUserRole"
              required
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="DEMANDEUR">Demandeur</option>
              <option value="TECHNICIEN">Technicien</option>
              <option value="SUPERVISEUR">Superviseur</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <button type="submit" class="btn-primary w-full">
            Créer l'agent
          </button>
        </form>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useOrgStore } from '@/stores/org.store';
import type { UserRole } from '@/types/domain';

const org = useOrgStore();

const tabs = [
  { id: 'agences', label: 'Agences' },
  { id: 'users', label: 'Agents' }
] as const;

const tab = ref<(typeof tabs)[number]['id']>('agences');

const newAgencyName = ref('');
const newAgencyCode = ref('');
const newAgencyParentId = ref<string | null>(null);

const newUserName = ref('');
const newUserEmail = ref('');
const newUserAgencyId = ref('');
const newUserRole = ref<UserRole>('DEMANDEUR');

const onCreateAgency = () => {
  org.addAgency({
    nom: newAgencyName.value,
    code: newAgencyCode.value,
    parentId: newAgencyParentId.value || null
  });
  newAgencyName.value = '';
  newAgencyCode.value = '';
  newAgencyParentId.value = null;
};

const onCreateUser = () => {
  if (!newUserAgencyId.value) return;
  org.addUser({
    nomComplet: newUserName.value,
    email: newUserEmail.value,
    role: newUserRole.value,
    agenceId: newUserAgencyId.value
  });
  newUserName.value = '';
  newUserEmail.value = '';
  newUserAgencyId.value = '';
  newUserRole.value = 'DEMANDEUR';
};

const onChangeRole = (userId: string, role: UserRole) => {
  org.setUserRole(userId, role);
};
</script>


