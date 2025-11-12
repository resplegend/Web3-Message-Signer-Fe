"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SignatureHistoryEntry = {
  id: string;
  message: string;
  signature: string;
  timestamp: string;
  verification: {
    isValid: boolean;
    signer: string | null;
    originalMessage: string;
    reason?: string;
  };
};

type SignatureHistoryState = {
  entries: SignatureHistoryEntry[];
  addEntry: (entry: SignatureHistoryEntry) => void;
  clear: () => void;
};

export const useSignatureHistory = create<SignatureHistoryState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (entry) =>
        set((state) => ({
          entries: [entry, ...state.entries].slice(0, 50),
        })),
      clear: () => set({ entries: [] }),
    }),
    {
      name: "signature-history",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

