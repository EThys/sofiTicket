import { defineStore } from 'pinia';
import type { UserProfile } from '@/types/domain';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
}

const DEMO_USERS: Array<UserProfile & { password: string }> = [
  {
    id: 'DEMANDEUR_1',
    nomComplet: 'Demandeur Soficom',
    email: 'demandeur@soficom.local',
    role: 'DEMANDEUR',
    agenceId: 'AG01',
    actif: true,
    password: 'demandeur123'
  },
  {
    id: 'TECH_1',
    nomComplet: 'Technicien Soficom',
    email: 'technicien@soficom.local',
    role: 'TECHNICIEN',
    agenceId: 'AG02',
    equipeTechnique: 'Réseau',
    specialites: ['LAN', 'WAN'],
    actif: true,
    password: 'tech123'
  },
  {
    id: 'ADMIN_1',
    nomComplet: 'Admin Soficom',
    email: 'admin@soficom.local',
    role: 'ADMIN',
    agenceId: 'AG01',
    actif: true,
    password: 'admin123'
  }
];

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    loading: false
  }),
  getters: {
    isAuthenticated: (state) => !!state.token && !!state.user,
    isAdmin: (state) => state.user?.role === 'ADMIN',
    isTechnicien: (state) => state.user?.role === 'TECHNICIEN',
    isDemandeur: (state) => state.user?.role === 'DEMANDEUR'
  },
  actions: {
    async login(email: string, password: string) {
      this.loading = true;
      try {
        const found = DEMO_USERS.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (!found) {
          throw new Error('Identifiants invalides pour cet environnement de démo.');
        }
        this.token = 'demo-token';
        // ne pas exposer le mot de passe dans user
        const { password: _pw, ...user } = found;
        this.user = user;
      } finally {
        this.loading = false;
      }
    },
    logout() {
      this.user = null;
      this.token = null;
    }
  }
});


