import { create } from 'zustand';
import { api, type User, type TimeEntry } from './api';

interface AppState {
  currentUser: User | null;
  entries: TimeEntry[];
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, name: string, registrationCode: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  
  // Timecard Actions
  fetchEntries: () => Promise<void>;
  startWork: () => Promise<void>;
  endWork: () => Promise<void>;
  startBreak: () => Promise<void>;
  endBreak: () => Promise<void>;
  updateEntry: (entry: TimeEntry) => Promise<void>;
  
  // Helpers
  getCurrentEntry: () => TimeEntry | undefined;
  getDailyStatus: () => 'working' | 'break' | 'off' | 'done';
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  entries: [],
  isAuthenticated: false,
  isLoading: true,

  checkAuth: async () => {
    try {
      const { user } = await api.getCurrentUser();
      set({ currentUser: user, isAuthenticated: true, isLoading: false });
      await get().fetchEntries();
    } catch (error) {
      set({ currentUser: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (username: string, password: string) => {
    try {
      const { user } = await api.login(username, password);
      set({ currentUser: user, isAuthenticated: true });
      await get().fetchEntries();
    } catch (error) {
      throw error;
    }
  },

  register: async (username: string, password: string, name: string, registrationCode: string) => {
    try {
      const { user } = await api.register(username, password, name, registrationCode);
      set({ currentUser: user, isAuthenticated: true });
      await get().fetchEntries();
    } catch (error) {
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.logout();
      set({ currentUser: null, isAuthenticated: false, entries: [] });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  },

  fetchEntries: async () => {
    try {
      const entries = await api.getTimeEntries();
      set({ entries });
    } catch (error) {
      console.error('Failed to fetch entries:', error);
    }
  },

  getDailyStatus: () => {
    const entry = get().getCurrentEntry();
    if (!entry) return 'off';
    
    // If no start time, status is off
    if (!entry.startTime) return 'off';
    
    // If work has ended, status is done (completed for the day)
    if (entry.endTime) return 'done';
    
    // Check if currently on break
    if (entry.breakStartTime) {
      // On break if: no breakEndTime, OR breakStartTime is more recent than breakEndTime
      if (!entry.breakEndTime) {
        return 'break';
      }
      const breakStart = new Date(entry.breakStartTime).getTime();
      const breakEnd = new Date(entry.breakEndTime).getTime();
      if (breakStart > breakEnd) {
        return 'break';
      }
    }
    
    return 'working';
  },

  getCurrentEntry: () => {
    const today = new Date().toISOString().split('T')[0];
    const { entries } = get();
    return entries.find(e => e.date === today);
  },

  startWork: async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const now = new Date().toISOString();
      
      const existing = get().getCurrentEntry();
      
      // If there's an existing entry with endTime, clear it to restart work
      if (existing && existing.endTime) {
        const updated = await api.updateTimeEntry(existing.id, {
          endTime: null,
        });
        const entries = get().entries.map(e => 
          e.id === updated.id ? updated : e
        );
        set({ entries });
        return;
      }
      
      // If there's already an active entry (no endTime), don't create new one
      if (existing) return;

      const entry = await api.createTimeEntry({
        date: today,
        startTime: now,
      });

      set({ entries: [...get().entries, entry] });
    } catch (error) {
      console.error('Failed to start work:', error);
      throw error;
    }
  },

  endWork: async () => {
    try {
      const current = get().getCurrentEntry();
      if (!current) return;

      const updated = await api.updateTimeEntry(current.id, {
        endTime: new Date().toISOString(),
      });

      const entries = get().entries.map(e => 
        e.id === updated.id ? updated : e
      );
      set({ entries });
    } catch (error) {
      console.error('Failed to end work:', error);
      throw error;
    }
  },

  startBreak: async () => {
    try {
      const current = get().getCurrentEntry();
      if (!current) return;

      const updated = await api.updateTimeEntry(current.id, {
        breakStartTime: new Date().toISOString(),
      });

      const entries = get().entries.map(e => 
        e.id === updated.id ? updated : e
      );
      set({ entries });
    } catch (error) {
      console.error('Failed to start break:', error);
      throw error;
    }
  },

  endBreak: async () => {
    try {
      const current = get().getCurrentEntry();
      if (!current) return;

      const updated = await api.updateTimeEntry(current.id, {
        breakEndTime: new Date().toISOString(),
      });

      const entries = get().entries.map(e => 
        e.id === updated.id ? updated : e
      );
      set({ entries });
    } catch (error) {
      console.error('Failed to end break:', error);
      throw error;
    }
  },

  updateEntry: async (updatedEntry: TimeEntry) => {
    try {
      const updated = await api.updateTimeEntry(updatedEntry.id, updatedEntry);
      const entries = get().entries.map(e => 
        e.id === updated.id ? updated : e
      );
      set({ entries });
    } catch (error) {
      console.error('Failed to update entry:', error);
      throw error;
    }
  },
}));

export type { User, TimeEntry };
