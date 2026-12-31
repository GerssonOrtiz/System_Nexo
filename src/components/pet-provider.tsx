'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { PetId } from '@/components/pet-sprites';

interface PetContextValue {
  enabled: boolean;
  petId: PetId;
  setEnabled: (enabled: boolean) => void;
  toggleEnabled: () => void;
  setPetId: (id: PetId) => void;
}

const STORAGE_KEY = 'nexo-pet-prefs';

const PetContext = createContext<PetContextValue | null>(null);

export function PetProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabledState] = useState(false);
  const [petId, setPetIdState] = useState<PetId>('fox');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { enabled?: boolean; petId?: PetId };
        if (typeof parsed.enabled === 'boolean') setEnabledState(parsed.enabled);
        if (parsed.petId && ['cat', 'dog', 'fox', 'duck'].includes(parsed.petId)) {
          setPetIdState(parsed.petId);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persist = useCallback((nextEnabled: boolean, nextPetId: PetId) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ enabled: nextEnabled, petId: nextPetId })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setEnabled = useCallback(
    (next: boolean) => {
      setEnabledState(next);
      persist(next, petId);
    },
    [petId, persist]
  );

  const toggleEnabled = useCallback(() => {
    setEnabledState((prev) => {
      const next = !prev;
      persist(next, petId);
      return next;
    });
  }, [petId, persist]);

  const setPetId = useCallback(
    (id: PetId) => {
      setPetIdState(id);
      setEnabledState(true);
      persist(true, id);
    },
    [persist]
  );

  return (
    <PetContext.Provider value={{ enabled, petId, setEnabled, toggleEnabled, setPetId }}>
      {children}
    </PetContext.Provider>
  );
}

export function usePet() {
  const ctx = useContext(PetContext);
  if (!ctx) {
    throw new Error('usePet must be used inside PetProvider');
  }
  return ctx;
}
