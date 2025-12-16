import { defineStore } from 'pinia';
import type {
  Ticket,
  TicketComment,
  TicketPriorityLevel,
  TicketStatus,
  BusinessImpact
} from '@/types/domain';

interface TicketsState {
  tickets: Ticket[];
  comments: TicketComment[];
  loading: boolean;
  /** mémorise le dernier démarrage de travail par ticket pour le chrono */
  runningStartTimes: Record<string, number | undefined>;
}

export const useTicketsStore = defineStore('tickets', {
  state: (): TicketsState => ({
    tickets: [],
    comments: [],
    loading: false,
    runningStartTimes: {}
  }),
  getters: {
    byStatus: (state) => {
      return (status: TicketStatus) =>
        state.tickets.filter((t) => t.statut === status);
    }
  },
  actions: {
    async fetchTickets() {
      this.loading = true;
      try {
        // TODO: appel API
        this.tickets = [];
      } finally {
        this.loading = false;
      }
    },
    createDraft(): Ticket {
      const now = new Date().toISOString();
      const draft: Ticket = {
        id: `draft-${Date.now()}`,
        titre: '',
        agenceId: '',
        typeProblemeId: '',
        priorite: 3 as TicketPriorityLevel,
        impactMetier: 'MOYEN',
        statut: 'NOUVEAU',
        demandeurId: '',
        dateCreation: now,
        dateDerniereMiseAJour: now,
        enBrouillon: true
      };
      this.tickets.push(draft);
      return draft;
    },
    saveTicket(payload: {
      titre: string;
      description?: string;
      agenceId: string;
      typeProblemeId: string;
      priorite: TicketPriorityLevel;
      impactMetier: BusinessImpact;
      demandeurId: string;
      technicienAssigneId?: string | null;
    }): Ticket {
      const now = new Date().toISOString();
      const ticket: Ticket = {
        id: `T-${Date.now()}`,
        statut: 'NOUVEAU',
        dateCreation: now,
        dateDerniereMiseAJour: now,
        equipeAssigneeId: null,
        dateAssignationTechnicien: null,
        dateDernierDebutTravail: null,
        tempsPasseSecondes: 0,
        enPause: false,
        enBrouillon: false,
        ...payload
      };
      // calcul de la date de résolution prévue selon la priorité (SLA)
      const heures =
        ticket.priorite === 1 ? 2 : ticket.priorite === 2 ? 4 : ticket.priorite === 3 ? 8 : 24;
      const deadline = new Date(now);
      deadline.setHours(deadline.getHours() + heures);
      ticket.dateResolutionPrevue = deadline.toISOString();

      this.tickets.unshift(ticket);
      return ticket;
    },
    assignTechnicien(ticketId: string, technicienId: string) {
      const ticket = this.tickets.find((t) => t.id === ticketId);
      if (ticket) {
        ticket.technicienAssigneId = technicienId;
        ticket.statut = 'ASSIGNE';
        const nowIso = new Date().toISOString();
        // ne pas écraser la première date d'assignation si elle existe déjà
        if (!ticket.dateAssignationTechnicien) {
          ticket.dateAssignationTechnicien = nowIso;
        }
        ticket.dateDerniereMiseAJour = nowIso;
      }
    },
    addComment(payload: {
      ticketId: string;
      auteurId: string;
      contenu: string;
      interne: boolean;
    }) {
      const comment: TicketComment = {
        id: `C-${Date.now()}`,
        creeLe: new Date().toISOString(),
        ...payload
      };
      this.comments.push(comment);
    },
    startWork(ticketId: string) {
      const ticket = this.tickets.find((t) => t.id === ticketId);
      if (!ticket) return;
      ticket.statut = 'EN_COURS';
      ticket.enPause = false;
      const nowIso = new Date().toISOString();
      ticket.dateDerniereMiseAJour = nowIso;
      ticket.dateDernierDebutTravail = nowIso;
      if (!ticket.tempsPasseSecondes) {
        ticket.tempsPasseSecondes = 0;
      }
      this.runningStartTimes[ticketId] = Date.now();
    },
    pauseWork(ticketId: string) {
      const ticket = this.tickets.find((t) => t.id === ticketId);
      if (!ticket) return;
      const start = this.runningStartTimes[ticketId];
      if (start) {
        const diffSec = Math.floor((Date.now() - start) / 1000);
        ticket.tempsPasseSecondes = (ticket.tempsPasseSecondes ?? 0) + diffSec;
      }
      ticket.enPause = true;
      ticket.statut = 'EN_ATTENTE';
      ticket.dateDerniereMiseAJour = new Date().toISOString();
      delete this.runningStartTimes[ticketId];
    },
    markResolved(ticketId: string) {
      const ticket = this.tickets.find((t) => t.id === ticketId);
      if (!ticket) return;
      const start = this.runningStartTimes[ticketId];
      if (start) {
        const diffSec = Math.floor((Date.now() - start) / 1000);
        ticket.tempsPasseSecondes = (ticket.tempsPasseSecondes ?? 0) + diffSec;
        delete this.runningStartTimes[ticketId];
      }
      ticket.statut = 'RESOLU';
      ticket.enPause = false;
      const nowIso = new Date().toISOString();
      ticket.dateDerniereMiseAJour = nowIso;
      ticket.dateResolutionEffective = nowIso;
    }
  }
});


