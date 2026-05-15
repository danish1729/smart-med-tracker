export type Frequency = 'daily' | 'weekly' | 'as_needed';

export interface Dosage {
  amount: string; // e.g., "1", "200"
  unit: string; // e.g., "pill", "mg", "ml"
}

export interface Medication {
  id: string;
  name: string;
  dosage: Dosage;
  times: string[]; // Supports multiple doses per day
  time?: string; // DEPRECATED: fallback for older cached medications
  frequency: Frequency;
  takenHistory: string[]; // array of identifiers e.g. YYYY-MM-DD_HH:mm
  createdAt: string;
}
