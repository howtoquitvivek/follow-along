import type { StorageBackend } from './storageService';
import type { SkinProgressEntry } from '../types/skinProgress';

const SKIN_PROGRESS_KEY = 'follow_along.v1.skin_progress';

class BrowserSkinStorageBackend implements StorageBackend {
  private memoryFallback = new Map<string, string>();

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback
    }
    return this.memoryFallback.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback
    }
    this.memoryFallback.set(key, value);
  }

  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore
    }
    this.memoryFallback.delete(key);
  }
}

export class SkinProgressStorageService {
  private backend: StorageBackend;

  constructor(backend: StorageBackend = new BrowserSkinStorageBackend()) {
    this.backend = backend;
  }

  loadEntries(): SkinProgressEntry[] {
    const raw = this.backend.getItem(SKIN_PROGRESS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as SkinProgressEntry[]) : [];
    } catch {
      return [];
    }
  }

  saveEntries(entries: SkinProgressEntry[]): void {
    this.backend.setItem(SKIN_PROGRESS_KEY, JSON.stringify(entries));
  }

  clearEntries(): void {
    this.backend.removeItem(SKIN_PROGRESS_KEY);
  }
}

export const skinProgressStorageService = new SkinProgressStorageService();

export function sortSkinProgressEntries(
  entries: SkinProgressEntry[]
): SkinProgressEntry[] {
  return [...entries].sort((a, b) => {
    if (a.dateKey !== b.dateKey) {
      return a.dateKey < b.dateKey ? 1 : -1;
    }
    return a.createdAt < b.createdAt ? 1 : -1;
  });
}

export function upsertSkinProgressEntry(
  entries: SkinProgressEntry[],
  input: Omit<SkinProgressEntry, 'id' | 'createdAt' | 'updatedAt'> & {
    id?: string;
  },
  nowIso: string = new Date().toISOString()
): SkinProgressEntry[] {
  const id =
    input.id ??
    `skin_${input.dateKey}_${Math.random().toString(36).slice(2, 8)}`;
  const existing = entries.find((e) => e.id === id);

  const nextEntry: SkinProgressEntry = {
    id,
    dateKey: input.dateKey,
    acne: input.acne,
    darkSpots: input.darkSpots,
    irritation: input.irritation,
    dryness: input.dryness,
    notes: input.notes.trim(),
    photoId: input.photoId,
    driveFileId: input.driveFileId,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  const filtered = entries.filter((e) => e.id !== id);
  return sortSkinProgressEntries([nextEntry, ...filtered]);
}

export function removeSkinProgressEntry(
  entries: SkinProgressEntry[],
  id: string
): SkinProgressEntry[] {
  return entries.filter((e) => e.id !== id);
}
