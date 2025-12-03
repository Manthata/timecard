export interface User {
  id: string;
  username: string;
  name: string;
  role: string;
}

export interface TimeEntry {
  id: string;
  userId: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  notes?: string | null;
}

export interface Break {
  id: string;
  timeEntryId: string;
  startTime: string;
  endTime: string | null;
}

class ApiClient {
  private baseUrl = '/api';

  async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async login(username: string, password: string): Promise<{ user: User }> {
    return this.request('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async register(username: string, password: string, name: string, registrationCode: string): Promise<{ user: User }> {
    return this.request('/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, name, role: 'user', registrationCode }),
    });
  }

  async logout(): Promise<void> {
    await this.request('/logout', { method: 'POST' });
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return this.request('/user');
  }

  // Time Entries
  async getTimeEntries(): Promise<TimeEntry[]> {
    return this.request('/time-entries');
  }

  async getTodayEntry(): Promise<TimeEntry | null> {
    return this.request('/time-entries/today');
  }

  async createTimeEntry(data: {
    date: string;
    startTime?: string | null;
    endTime?: string | null;
    breakStartTime?: string | null;
    breakEndTime?: string | null;
    notes?: string;
  }): Promise<TimeEntry> {
    return this.request('/time-entries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTimeEntry(id: string, data: Partial<TimeEntry>): Promise<TimeEntry> {
    return this.request(`/time-entries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Breaks
  async getBreaks(timeEntryId: string): Promise<Break[]> {
    return this.request(`/time-entries/${timeEntryId}/breaks`);
  }

  async getActiveBreak(timeEntryId: string): Promise<Break | null> {
    return this.request(`/time-entries/${timeEntryId}/active-break`);
  }

  async createBreak(timeEntryId: string, data: { startTime: string }): Promise<Break> {
    return this.request(`/time-entries/${timeEntryId}/breaks`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBreak(id: string, data: Partial<Break>): Promise<Break> {
    return this.request(`/breaks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient();
