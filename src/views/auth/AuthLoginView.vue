<template>
  <div class="flex min-h-[calc(100vh-56px)] items-center justify-center bg-slate-50 px-4 dark:bg-slate-900">
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h1 class="mb-1 text-center text-2xl font-semibold text-soficom-red dark:text-soficom-red-light">
        Connexion Soficom
      </h1>
      <p class="mb-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
        Authentification centralisée (SSO) - environnement interne
      </p>

      <form class="space-y-4" @submit.prevent="onSubmit">
        <div>
          <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Email professionnel</label>
          <input
            v-model="email"
            type="email"
            required
            class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] text-slate-900 outline-none focus:border-soficom-red focus:bg-white focus:ring-1 focus:ring-soficom-red dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
          />
        </div>
        <div>
          <label class="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-200">Mot de passe</label>
          <input
            v-model="password"
            type="password"
            required
            class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[14px] text-slate-900 outline-none focus:border-soficom-red focus:bg-white focus:ring-1 focus:ring-soficom-red dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
          />
        </div>
        <button type="submit" class="btn-primary w-full" :disabled="auth.loading">
          <span v-if="auth.loading">Connexion...</span>
          <span v-else>Se connecter</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const email = ref('');
const password = ref('');
const auth = useAuthStore();
const router = useRouter();

const onSubmit = async () => {
  await auth.login(email.value, password.value);
  router.push('/tickets');
};
</script>


