import { STORAGE_KEYS } from '../config/storageKeys';

/** Minifases entre capítulos: obrigatórias na primeira vez; depois de vencidas, dá para pular. */
export type MinigameId = 'crossing' | 'skull-race';

/** Só o que o jogo usa do `localStorage` (os testes passam um de mentira). */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStore(): KeyValueStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function readCleared(store: KeyValueStore | null): MinigameId[] {
  if (!store) return [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(STORAGE_KEYS.MINIGAMES_CLEARED) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is MinigameId => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function isMinigameCleared(id: MinigameId, store: KeyValueStore | null = defaultStore()): boolean {
  return readCleared(store).includes(id);
}

export function markMinigameCleared(id: MinigameId, store: KeyValueStore | null = defaultStore()): void {
  if (!store) return;
  const cleared = readCleared(store);
  if (cleared.includes(id)) return;
  try {
    store.setItem(STORAGE_KEYS.MINIGAMES_CLEARED, JSON.stringify([...cleared, id]));
  } catch {
    // Sem espaço ou modo privado: só não lembra (a minifase continua jogável)
  }
}
