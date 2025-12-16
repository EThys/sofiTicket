export type UserRole =
  | 'DEMANDEUR'
  | 'TECHNICIEN'
  | 'SUPERVISEUR'
  | 'ADMIN';

export type TicketPriorityLevel = 1 | 2 | 3 | 4;

export type TicketStatus =
  | 'NOUVEAU'
  | 'ASSIGNE'
  | 'EN_COURS'
  | 'EN_ATTENTE'
  | 'RESOLU'
  | 'FERME';

export type BusinessImpact = 'FAIBLE' | 'MOYEN' | 'CRITIQUE';

export interface Agency {
  id: string;
  nom: string;
  code: string;
  parentId?: string | null;
}

export interface UserProfile {
  id: string;
  nomComplet: string;
  email: string;
  role: UserRole;
  agenceId: string;
  equipeTechnique?: string | null;
  specialites?: string[];
  actif: boolean;
}

export interface TicketSla {
  niveau: TicketPriorityLevel;
  delaiResolutionHeures: number;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  auteurId: string;
  contenu: string;
  interne: boolean;
  creeLe: string;
}

export interface Ticket {
  id: string;
  titre: string;
  description?: string;
  agenceId: string;
  typeProblemeId: string;
  priorite: TicketPriorityLevel;
  impactMetier: BusinessImpact;
  statut: TicketStatus;
  demandeurId: string;
  technicienAssigneId?: string | null;
  equipeAssigneeId?: string | null;
  dateCreation: string;
  dateDerniereMiseAJour: string;
  /** date et heure à laquelle un technicien a été assigné pour la première fois */
  dateAssignationTechnicien?: string | null;
  /** date et heure du dernier démarrage de travail effectif par un technicien */
  dateDernierDebutTravail?: string | null;
  dateResolutionPrevue?: string | null;
  dateResolutionEffective?: string | null;
  /** temps passé effectif en secondes (hors pauses) */
  tempsPasseSecondes?: number;
  /** ticket en pause côté technicien */
  enPause?: boolean;
  enBrouillon?: boolean;
  /** raison de prise d'un ticket non assigné (si technicien a pris un ticket assigné à quelqu'un d'autre) */
  raisonPriseNonAssigne?: string | null;
}

export interface NotificationPreference {
  userId: string;
  inApp: boolean;
  email: boolean;
  whatsapp: boolean;
  smsCritique: boolean;
}


