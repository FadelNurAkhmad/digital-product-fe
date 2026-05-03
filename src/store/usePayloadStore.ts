import { create } from 'zustand';

interface PayloadStore {
  payload: any | null;
  setPayload: (data: any) => void;
}

export const usePayloadStore = create<PayloadStore>((set) => ({
  payload: null,
  setPayload: (data) => set({ payload: data }),
}));
