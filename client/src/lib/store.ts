import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, differenceInMinutes } from 'date-fns';

export interface TimeEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  startTime: string | null; // ISO string
  endTime: string | null; // ISO string
  breakStartTime: string | null; // ISO string
  breakEndTime: string | null; // ISO string
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'user';
}

interface AppState {
  currentUser: User | null;
  entries: TimeEntry[];
  isAuthenticated: boolean;
  
  // Actions
  login: (username: string) => void;
  logout: () => void;
  
  // Timecard Actions
  startWork: () => void;
  endWork: () => void;
  startBreak: () => void;
  endBreak: () => void;
  updateEntry: (entry: TimeEntry) => void; // Added this
  
  // Helpers
  getCurrentEntry: () => TimeEntry | undefined;
  getDailyStatus: () => 'working' | 'break' | 'off';
}

// Mock initial data
const MOCK_USER: User = { id: '1', name: 'Demo User', role: 'user' };

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      entries: [],
      isAuthenticated: false,

      login: (username) => {
        // Simple mock login
        set({ 
          currentUser: { id: '1', name: username, role: 'user' }, 
          isAuthenticated: true 
        });
      },

      logout: () => {
        set({ currentUser: null, isAuthenticated: false });
      },

      getDailyStatus: () => {
        const entry = get().getCurrentEntry();
        if (!entry) return 'off';
        if (entry.startTime && !entry.endTime) {
          if (entry.breakStartTime && !entry.breakEndTime) {
            return 'break';
          }
          return 'working';
        }
        return 'off';
      },

      getCurrentEntry: () => {
        const today = format(new Date(), 'yyyy-MM-dd');
        const { entries, currentUser } = get();
        return entries.find(e => e.date === today && e.userId === currentUser?.id);
      },

      startWork: () => {
        const today = format(new Date(), 'yyyy-MM-dd');
        const now = new Date().toISOString();
        const { entries, currentUser } = get();
        
        if (!currentUser) return;

        const existing = entries.find(e => e.date === today && e.userId === currentUser.id);
        if (existing) return; // Already started

        const newEntry: TimeEntry = {
          id: crypto.randomUUID(),
          userId: currentUser.id,
          date: today,
          startTime: now,
          endTime: null,
          breakStartTime: null,
          breakEndTime: null
        };

        set({ entries: [...entries, newEntry] });
      },

      endWork: () => {
        const { entries, getCurrentEntry } = get();
        const current = getCurrentEntry();
        if (!current) return;

        const updated = entries.map(e => 
          e.id === current.id ? { ...e, endTime: new Date().toISOString() } : e
        );
        
        set({ entries: updated });
      },

      startBreak: () => {
        const { entries, getCurrentEntry } = get();
        const current = getCurrentEntry();
        if (!current) return;

        const updated = entries.map(e => 
          e.id === current.id ? { ...e, breakStartTime: new Date().toISOString() } : e
        );
        
        set({ entries: updated });
      },

      endBreak: () => {
        const { entries, getCurrentEntry } = get();
        const current = getCurrentEntry();
        if (!current) return;

        const updated = entries.map(e => 
          e.id === current.id ? { ...e, breakEndTime: new Date().toISOString() } : e
        );
        
        set({ entries: updated });
      },

      updateEntry: (updatedEntry: TimeEntry) => {
        const { entries } = get();
        const newEntries = entries.map(e => 
          e.id === updatedEntry.id ? updatedEntry : e
        );
        set({ entries: newEntries });
      },
    }),
    {
      name: 'kintai-storage',
    }
  )
);
