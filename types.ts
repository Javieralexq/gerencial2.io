
export type ComplianceLevel = 'Excelente' | 'Muy bueno' | 'Bueno' | 'Regular' | 'Pare';

export type RatingValue = 2 | 1 | 0; // Cumple, Cumple Parcialmente, No cumple

export interface InspectionItem {
  id: number;
  category: string;
  criterion: string;
  rating: RatingValue | null;
}

export interface ActionPlanRow {
  itemId: number;
  observation: string;
  cause: string;
  severity: number; // Changed from enum to number for levels 1-6
  plan: string;
  responsible: string;
  targetDate: string;
  executedDate: string;
}

export interface InspectionData {
  objective: string;
  inspector: string;
  area: string;
  workersCount: string;
  supervisor: string;
  date: string;
  time: string;
  periodicity: string;
  type: 'PLANEADA' | 'INOPINADA' | 'OTRO';
  items: InspectionItem[];
  actionPlan: ActionPlanRow[];
  registratorName: string;
  registratorRole: string;
  registratorDate: string;
}
