import type { SprintProgressState } from '../types';

const STORAGE_KEY_V2 = 'ae-final-sprint-progress-v2';
const STORAGE_KEY_V1 = 'ae-final-sprint-progress-v1';
const IDB_NAME = 'ae-final-sprint-cache-db';
const IDB_VERSION = 1;
const IDB_STORE = 'progress';
const IDB_KEY = 'latest';

export function createEmptyProgress(): SprintProgressState {
  return {
    version: 2,
    checkedSlides: {},
    masteredTargets: {},
    selectedOptions: {},
    submittedQuestions: {},
    scratchNotes: {},
    openAnswers: {},
    answerOpen: true,
    lastView: 'outline',
    updatedAt: 0,
  };
}

export function normalizeProgress(raw: unknown): SprintProgressState {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== 'object') return base;
  const p = raw as Partial<SprintProgressState>;
  return {
    version: 2,
    checkedSlides: p.checkedSlides && typeof p.checkedSlides === 'object' ? { ...p.checkedSlides } : {},
    masteredTargets: p.masteredTargets && typeof p.masteredTargets === 'object' ? { ...p.masteredTargets } : {},
    selectedOptions: p.selectedOptions && typeof p.selectedOptions === 'object' ? { ...p.selectedOptions } : {},
    submittedQuestions: p.submittedQuestions && typeof p.submittedQuestions === 'object' ? { ...p.submittedQuestions } : {},
    scratchNotes: p.scratchNotes && typeof p.scratchNotes === 'object' ? { ...p.scratchNotes } : {},
    openAnswers: p.openAnswers && typeof p.openAnswers === 'object' ? { ...p.openAnswers } : {},
    answerOpen: typeof p.answerOpen === 'boolean' ? p.answerOpen : true,
    lastView: p.lastView === 'studio' ? 'studio' : 'outline',
    lastTargetId: typeof p.lastTargetId === 'string' && p.lastTargetId ? p.lastTargetId : undefined,
    lastSlideIndex: typeof p.lastSlideIndex === 'number' && Number.isFinite(p.lastSlideIndex) && p.lastSlideIndex >= 0
      ? Math.floor(p.lastSlideIndex)
      : undefined,
    lastQuestionId: typeof p.lastQuestionId === 'string' && p.lastQuestionId ? p.lastQuestionId : undefined,
    outlineScrollY: typeof p.outlineScrollY === 'number' && Number.isFinite(p.outlineScrollY) && p.outlineScrollY >= 0
      ? Math.floor(p.outlineScrollY)
      : undefined,
    studioScrollY: typeof p.studioScrollY === 'number' && Number.isFinite(p.studioScrollY) && p.studioScrollY >= 0
      ? Math.floor(p.studioScrollY)
      : undefined,
    updatedAt: typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt) ? p.updatedAt : 0,
  };
}

export function hasAnySavedProgress(p: SprintProgressState): boolean {
  return Boolean(
    p.lastTargetId ||
      Object.keys(p.checkedSlides).length > 0 ||
      Object.keys(p.masteredTargets).length > 0 ||
      Object.keys(p.selectedOptions).length > 0 ||
      Object.keys(p.submittedQuestions).length > 0 ||
      Object.keys(p.scratchNotes).some((k) => p.scratchNotes[k]?.trim().length > 0),
  );
}

/** Synchronous load from localStorage (migrating v1 if needed) for instant first paint. */
export function loadProgressSync(): SprintProgressState {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      return normalizeProgress(JSON.parse(rawV2));
    }
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = normalizeProgress(JSON.parse(rawV1));
      if (migrated.lastTargetId && migrated.updatedAt === 0) {
        migrated.updatedAt = Date.now();
      }
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    // ignore storage errors
  }
  return createEmptyProgress();
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadProgressFromIdb(): Promise<SprintProgressState | null> {
  const db = await openCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        db.close();
        if (req.result) {
          resolve(normalizeProgress(req.result));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

/** Write progress synchronously to localStorage and asynchronously mirror to IndexedDB. */
export function saveProgressDual(state: SprintProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
  } catch {
    // quota or privacy mode
  }
  void openCacheDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(state, IDB_KEY);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
    }
  });
}

export async function clearProgressDual(): Promise<void> {
  try {
    window.localStorage.removeItem(STORAGE_KEY_V2);
    window.localStorage.removeItem(STORAGE_KEY_V1);
  } catch {
    // ignore
  }
  const db = await openCacheDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export function exportProgressJson(state: SprintProgressState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `模电期末复习进度_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseImportedProgress(raw: string): SprintProgressState | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const normalized = normalizeProgress(parsed);
    normalized.updatedAt = Date.now();
    return normalized;
  } catch {
    return null;
  }
}

export function formatSavedTime(ts: number): string {
  if (!ts || ts <= 0) return '待记录';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return '刚刚已存';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())} 已存`;
}
