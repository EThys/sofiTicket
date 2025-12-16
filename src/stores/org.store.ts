import { defineStore } from 'pinia';
import type { Agency, UserProfile, UserRole } from '@/types/domain';

interface OrgState {
  agencies: Agency[];
  users: UserProfile[];
}

export const useOrgStore = defineStore('org', {
  state: (): OrgState => ({
    agencies: [
      { id: 'AG01', nom: 'Agence Centrale', code: 'CENTRAL', parentId: null },
      { id: 'AG02', nom: 'Agence Nord', code: 'NORD', parentId: 'AG01' }
    ],
    users: [
      {
        id: 'U1',
        nomComplet: 'Admin Soficom',
        email: 'admin@soficom.local',
        role: 'ADMIN',
        agenceId: 'AG01',
        actif: true
      },
      {
        id: 'U2',
        nomComplet: 'Technicien Réseau',
        email: 'tech.reseau@soficom.local',
        role: 'TECHNICIEN',
        agenceId: 'AG02',
        equipeTechnique: 'Réseau',
        specialites: ['WAN', 'LAN'],
        actif: true
      }
    ]
  }),
  getters: {
    techniciansByAgency: (state) => {
      return (agenceId: string) =>
        state.users.filter((u) => u.role === 'TECHNICIEN' && u.agenceId === agenceId && u.actif);
    }
  },
  actions: {
    addAgency(payload: Omit<Agency, 'id'>) {
      const id = `AG-${Date.now()}`;
      this.agencies.push({
        id,
        ...payload
      });
    },
    addUser(payload: Omit<UserProfile, 'id' | 'actif'>) {
      const id = `U-${Date.now()}`;
      this.users.push({
        id,
        actif: true,
        ...payload
      });
    },
    setUserRole(userId: string, role: UserRole) {
      const found = this.users.find((u) => u.id === userId);
      if (found) {
        found.role = role;
      }
    },
    toggleUserActive(userId: string) {
      const found = this.users.find((u) => u.id === userId);
      if (found) {
        found.actif = !found.actif;
      }
    }
  }
});


