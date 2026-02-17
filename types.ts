
export type Association = 'RSM' | 'Ravenna' | 'Pesaro' | 'Ancona' | 'Bologna' | 'Imola' | 'Altra Associazione' | 'Associazione Principale';

export interface Cronometrista {
  id: string;
  nome: string;
  associazione: Association;
  serviziSvolti: number;
  qualifiche: Role[];
  isEsterno?: boolean;
}

export interface TeamAssignment {
  dscId?: string;
  specialistaIds: string[];
  corsiaIds: string[]; 
  riservaId?: string;
}

export interface Giornata {
  id: string;
  data: string;
  ritrovoOre: string;
  inizioMattina?: string;
  inizioPomeriggio?: string;
  team: TeamAssignment;
  disponibiliIds: string[]; // Nuova proprietà per gestire la disponibilità
}

export interface Manifestazione {
  id: string;
  nome: string;
  luogo: string;
  giornate: Giornata[];
}

export enum Role {
  DSC = 'DSC',
  SPECIALISTA = 'Specialista',
  CORSIA = 'Corsia'
}
