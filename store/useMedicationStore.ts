import { Platform } from 'react-native';
import { create } from 'zustand';
import { persist, StateStorage, createJSONStorage } from 'zustand/middleware';
import { Medication } from '../types';

import AsyncStorage from '@react-native-async-storage/async-storage';

const zustandStorage: StateStorage = {
  setItem: async (name, value) => {
    await AsyncStorage.setItem(name, value);
  },
  getItem: async (name) => {
    const value = await AsyncStorage.getItem(name);
    return value ?? null;
  },
  removeItem: async (name) => {
    await AsyncStorage.removeItem(name);
  },
};

interface MedicationState {
  medications: Medication[];
  addMedication: (medication: Medication) => void;
  updateMedication: (id: string, updated: Partial<Medication>) => void;
  toggleDoseTaken: (id: string, dateIso: string) => void;
}

export const useMedicationStore = create<MedicationState>()(
  persist(
    (set) => ({
      medications: [],
      addMedication: (medication) => set((state) => ({ medications: [...state.medications, medication] })),
      removeMedication: (id: string) => set((state) => ({ medications: state.medications.filter((m) => m.id !== id) })),
      updateMedication: (id, updated) => set((state) => ({
        medications: state.medications.map((m) => m.id === id ? { ...m, ...updated } : m)
      })),
      toggleDoseTaken: (id, doseIdentifier) => set((state) => ({
        medications: state.medications.map((m) => {
          if (m.id === id) {
            const isTaken = m.takenHistory.includes(doseIdentifier);
            return {
              ...m,
              takenHistory: isTaken 
                ? m.takenHistory.filter(d => d !== doseIdentifier)
                : [...m.takenHistory, doseIdentifier]
            };
          }
          return m;
        })
      })),
    }),
    {
      name: 'medication-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
