/**
 * MetaProgressManager.ts
 * Sistema central de meta-progressão permanente, economia de Almas Corrompidas,
 * árvore de bênçãos permanentes e salvamento persistente (localStorage).
 */

import { STORAGE_KEYS } from '../config/storageKeys';
import { improvesBestTime, type ChapterRecord } from './chapterProgress';

export type BlessingId = 'vitality' | 'might' | 'magnetism' | 'agility' | 'reroll' | 'revival';

export interface BlessingConfig {
  id: BlessingId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[]; // Custo por nível (índice 0 = nível 1)
  statBonusPerLevel: string;
}

export interface MetaSaveData {
  saveVersion: number;
  corruptedSouls: number;
  blessings: Record<BlessingId, number>;
  stats: {
    totalKills: number;
    totalRuns: number;
    highestEndlessTimeSec: number;
    bossesDefeated: number;
    totalSoulsCollected: number;
    storyDeathCount: number;
    bossDeaths: Record<string, number>;
    /** Maior sequência de abates já feita numa partida. */
    bestCombo: number;
  };
  /** Modo História: capítulos vencidos e melhor tempo de cada um (chave = número do capítulo). */
  chapters: Record<number, ChapterRecord>;
}

/**
 * Save antigo (versão 1) não sabia quais capítulos foram vencidos: o Capítulo 2 era livre.
 * Para ninguém perder o que já jogava, conta o 1 como vencido se já derrotou algum chefe ou
 * já morreu para o Azazel (só existe no Capítulo 2). Sem tempo (não havia registro).
 */
export function migrateChapterRecords(stats: { bossesDefeated: number; bossDeaths: Record<string, number> }): Record<number, ChapterRecord> {
  const reachedChapter2 = stats.bossesDefeated > 0 || (stats.bossDeaths.azazel ?? 0) > 0;
  return reachedChapter2 ? { 1: { completed: true, bestTimeSec: 0 } } : {};
}

/** Capítulo que, vencido, libera a esquiva (o núcleo de serafim da Shylph). */
export const DASH_UNLOCK_CHAPTER = 3;

export function isDashUnlockedBy(chapters: Readonly<Record<number, ChapterRecord>>): boolean {
  return chapters[DASH_UNLOCK_CHAPTER]?.completed === true;
}

/**
 * Esquiva na partida: liberada depois do Capítulo 3; no Modo de Teste sempre (ferramenta do
 * dono para testar tudo).
 */
export function isDashAllowed(mode: 'story' | 'endless' | 'sandbox', unlocked: boolean): boolean {
  return mode === 'sandbox' || unlocked;
}

/** Lê o mapa de capítulos de um save, descartando o que estiver estragado. */
export function sanitizeChapterRecords(raw: unknown): Record<number, ChapterRecord> {
  const out: Record<number, ChapterRecord> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(key);
    if (!Number.isInteger(n) || n < 1 || n > 99 || !value || typeof value !== 'object') continue;
    const v = value as { completed?: unknown; bestTimeSec?: unknown };
    const best = typeof v.bestTimeSec === 'number' && isFinite(v.bestTimeSec) && v.bestTimeSec > 0 ? Math.floor(v.bestTimeSec) : 0;
    out[n] = { completed: v.completed === true, bestTimeSec: best };
  }
  return out;
}

export const BLESSINGS_CATALOG: Record<BlessingId, BlessingConfig> = {
  vitality: {
    id: 'vitality',
    name: 'Vitalidade Abissal',
    description: 'Aumenta permanentemente a Vida Máxima da Nixy em +12 por nível.',
    maxLevel: 5,
    costs: [15, 60, 200, 650, 2000],
    statBonusPerLevel: '+12 HP Máximo'
  },
  might: {
    id: 'might',
    name: 'Fúria Sombria',
    description: 'Aumenta o Dano Global de todas as armas e habilidades em +5% por nível.',
    maxLevel: 5,
    costs: [20, 75, 250, 800, 2400],
    statBonusPerLevel: '+5% Dano Global'
  },
  magnetism: {
    id: 'magnetism',
    name: 'Atração Etérea',
    description: 'Aumenta o raio magnético de atração de gemas e almas em +15% por nível.',
    maxLevel: 5,
    costs: [15, 50, 160, 500, 1600],
    statBonusPerLevel: '+15% Raio de Coleta'
  },
  agility: {
    id: 'agility',
    name: 'Passo Fantasma',
    description: 'Aumenta a velocidade de movimento em +4% e a Estamina Máxima em +10 por nível.',
    maxLevel: 5,
    costs: [20, 65, 220, 700, 2100],
    statBonusPerLevel: '+4% Vel / +10 Estamina'
  },
  reroll: {
    id: 'reroll',
    name: 'Sorte do Destino',
    description: 'Concede cargas de Reroll para sortear novas opções de cartas ao subir de nível.',
    maxLevel: 3,
    costs: [50, 250, 800],
    statBonusPerLevel: '+1 Reroll por Partida'
  },
  revival: {
    id: 'revival',
    name: 'Pacto Demoníaco',
    description: 'Garante +1 Ressurreição com 50% de HP ao ser derrotada.',
    maxLevel: 1,
    costs: [1200],
    statBonusPerLevel: '+1 Vida Extra'
  }
};

export class MetaProgressManager {
  private static instance: MetaProgressManager;
  private readonly STORAGE_KEY = STORAGE_KEYS.META_SAVE;
  private readonly BACKUP_STORAGE_KEY = STORAGE_KEYS.META_SAVE_BACKUP;
  /** 2: capítulos vencidos e melhor tempo (`chapters`). */
  public static readonly CURRENT_SAVE_VERSION = 2;

  private data: MetaSaveData;
  /** Mortes da sequência de tentativas atual. Fica só na memória (não vai para o save). */
  private session: { deaths: number; bossDeaths: Record<string, number> } = { deaths: 0, bossDeaths: {} };
  public runSoulsCollected: number = 0;

  private constructor() {
    this.data = this.loadInitialData();

    // Garante que almas coletadas sejam bancadas mesmo se a janela for fechada ou recarregada
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.finalizeRunSouls();
      });
    }
  }

  public static getInstance(): MetaProgressManager {
    if (!MetaProgressManager.instance) {
      MetaProgressManager.instance = new MetaProgressManager();
    }
    return MetaProgressManager.instance;
  }

  // =========================================================================
  // GESTÃO DE ALMAS CORROMPIDAS
  // =========================================================================

  public getSouls(): number {
    return this.data.corruptedSouls;
  }

  public addSouls(amount: number): void {
    if (amount <= 0) return;
    this.data.corruptedSouls += amount;
    this.data.stats.totalSoulsCollected += amount;
    this.save();
  }

  public collectRunSoul(amount: number = 1): void {
    this.runSoulsCollected += amount;
  }

  public finalizeRunSouls(): number {
    const earned = this.runSoulsCollected;
    if (earned > 0) {
      this.addSouls(earned);
    }
    this.runSoulsCollected = 0;
    return earned;
  }

  public resetRunSouls(): void {
    this.runSoulsCollected = 0;
  }

  // =========================================================================
  // GESTÃO DE BÊNÇÃOS E COMPRAS
  // =========================================================================

  public getBlessingLevel(id: BlessingId): number {
    return this.data.blessings[id] || 0;
  }

  public getBlessingCost(id: BlessingId): number | null {
    const config = BLESSINGS_CATALOG[id];
    if (!config) return null;
    const currentLevel = this.getBlessingLevel(id);
    if (currentLevel >= config.maxLevel) return null; // Já maximizado
    return config.costs[currentLevel];
  }

  public canAffordBlessing(id: BlessingId): boolean {
    const cost = this.getBlessingCost(id);
    if (cost === null) return false;
    return this.data.corruptedSouls >= cost;
  }

  public upgradeBlessing(id: BlessingId): boolean {
    const cost = this.getBlessingCost(id);
    if (cost === null || this.data.corruptedSouls < cost) {
      return false;
    }

    this.data.corruptedSouls -= cost;
    this.data.blessings[id] = (this.data.blessings[id] || 0) + 1;
    this.save();
    return true;
  }

  /**
   * Calcula o total de almas investidas em todas as bênçãos até o momento
   */
  public getTotalSpentSouls(): number {
    let total = 0;
    for (const [id, config] of Object.entries(BLESSINGS_CATALOG)) {
      const level = this.getBlessingLevel(id as BlessingId);
      for (let i = 0; i < level; i++) {
        total += config.costs[i];
      }
    }
    return total;
  }

  /**
   * Reembolsa todos os upgrades devolvendo ESTRITAMENTE 70% das almas gastas
   */
  public refundBlessings(): { refundedSouls: number; lostSouls: number } {
    const totalSpent = this.getTotalSpentSouls();
    const refunded = Math.floor(totalSpent * 0.70);
    const lost = totalSpent - refunded;

    this.data.corruptedSouls += refunded;
    for (const id of Object.keys(this.data.blessings)) {
      this.data.blessings[id as BlessingId] = 0;
    }
    this.save();
    return { refundedSouls: refunded, lostSouls: lost };
  }

  // =========================================================================
  // CONSUMO DE MODIFICADORES NA GAMEPLAY
  // =========================================================================

  public getModifiers() {
    const vitalityLvl = this.getBlessingLevel('vitality');
    const mightLvl = this.getBlessingLevel('might');
    const magnetLvl = this.getBlessingLevel('magnetism');
    const agilityLvl = this.getBlessingLevel('agility');
    const rerollLvl = this.getBlessingLevel('reroll');
    const revivalLvl = this.getBlessingLevel('revival');

    return {
      bonusMaxHp: vitalityLvl * 12,
      bonusDamagePercent: mightLvl * 5,
      bonusPickupRadiusMultiplier: 1 + magnetLvl * 0.15,
      bonusSpeedMultiplier: 1 + agilityLvl * 0.04,
      bonusMaxStamina: agilityLvl * 10,
      rerollsAvailable: rerollLvl,
      hasExtraRevival: revivalLvl > 0
    };
  }

  // =========================================================================
  // ESTATÍSTICAS E RECORDES
  // =========================================================================

  public recordRun(
    timeSec: number,
    kills: number,
    isBossDefeated: boolean,
    mode: 'story' | 'endless' | 'sandbox' = 'story',
    maxCombo: number = 0
  ): void {
    // Modo sandbox NÃO altera nenhuma estatística persistente (kills, runs, recordes)
    if (mode === 'sandbox') return;

    this.data.stats.totalRuns += 1;
    this.data.stats.totalKills += kills;
    if (isBossDefeated) {
      this.data.stats.bossesDefeated += 1;
    }
    // O recorde highestEndlessTimeSec SÓ pode ser atualizado se o modo for 'endless'
    if (mode === 'endless' && timeSec > this.data.stats.highestEndlessTimeSec) {
      this.data.stats.highestEndlessTimeSec = timeSec;
    }
    if (maxCombo > (this.data.stats.bestCombo || 0)) {
      this.data.stats.bestCombo = Math.floor(maxCombo);
    }
    this.save();
  }

  public getStats() {
    return { ...this.data.stats };
  }

  /**
   * Começou um capítulo do zero (não é o "tentar de novo" depois de morrer): zera as mortes da
   * sequência. Revanche, misericórdia do chefe e falas de raiva só valem enquanto o jogador
   * renasce na mesma jogada (decisão do dono, 2026-11-28); sair e voltar começa limpo.
   */
  public startStorySession(): void {
    this.session = { deaths: 0, bossDeaths: {} };
  }

  public recordStoryDeath(bossId?: string): number {
    // Total da vida inteira (estatística salva)
    this.data.stats.storyDeathCount = (this.data.stats.storyDeathCount || 0) + 1;
    if (bossId) {
      if (!this.data.stats.bossDeaths) {
        this.data.stats.bossDeaths = {};
      }
      this.data.stats.bossDeaths[bossId] = (this.data.stats.bossDeaths[bossId] || 0) + 1;
    }
    this.save();
    // Sequência atual (só na memória)
    this.session.deaths++;
    if (bossId) this.session.bossDeaths[bossId] = (this.session.bossDeaths[bossId] ?? 0) + 1;
    return this.session.deaths;
  }

  /** Mortes na sequência atual de tentativas (zera ao começar um capítulo do zero). */
  public getStoryDeathCount(): number {
    return this.session.deaths;
  }

  /** Mortes para este chefe na sequência atual de tentativas. */
  public getDeathsToBoss(bossId: string): number {
    return this.session.bossDeaths[bossId] ?? 0;
  }

  // =========================================================================
  // CAPÍTULOS (MODO HISTÓRIA)
  // =========================================================================

  /** Venceu o chefe do capítulo: libera o próximo e guarda o tempo se for recorde. */
  public recordChapterCompleted(chapter: number, timeSec: number): { newRecord: boolean; firstClear: boolean } {
    const prev = this.data.chapters[chapter] ?? { completed: false, bestTimeSec: 0 };
    const firstClear = !prev.completed;
    const newRecord = improvesBestTime(prev.bestTimeSec, timeSec);
    this.data.chapters[chapter] = {
      completed: true,
      bestTimeSec: newRecord ? Math.floor(timeSec) : prev.bestTimeSec,
    };
    this.save();
    return { newRecord, firstClear };
  }

  public getChapterRecords(): Readonly<Record<number, ChapterRecord>> {
    return { ...this.data.chapters };
  }

  /** A esquiva abre ao vencer o Capítulo 3 (núcleo da Shylph) e vale em todos os modos. */
  public isDashUnlocked(): boolean {
    return isDashUnlockedBy(this.data.chapters);
  }

  // =========================================================================
  // PERSISTÊNCIA (LOCALSTORAGE)
  // =========================================================================

  public save(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
      }
    } catch (e) {
      console.warn('[MetaProgressManager] Erro ao salvar dados no localStorage:', e);
    }
  }

  private loadInitialData(): MetaSaveData {
    const defaultData: MetaSaveData = {
      saveVersion: MetaProgressManager.CURRENT_SAVE_VERSION,
      corruptedSouls: 0,
      blessings: {
        vitality: 0,
        might: 0,
        magnetism: 0,
        agility: 0,
        reroll: 0,
        revival: 0
      },
      stats: {
        totalKills: 0,
        totalRuns: 0,
        highestEndlessTimeSec: 0,
        bossesDefeated: 0,
        totalSoulsCollected: 0,
        storyDeathCount: 0,
        bossDeaths: {},
        bestCombo: 0
      },
      chapters: {}
    };

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(this.STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);

          // Antes de migrar save legado (sem saveVersion) ou de versão antiga, salva cópia de segurança
          const isLegacy = typeof parsed.saveVersion !== 'number';
          if (isLegacy || parsed.saveVersion < MetaProgressManager.CURRENT_SAVE_VERSION) {
            try {
              window.localStorage.setItem(this.BACKUP_STORAGE_KEY, raw);
            } catch (err) {
              console.warn('[MetaProgressManager] Erro ao salvar backup de save legado:', err);
            }
          }

          // Sanitiza valores numéricos: se for NaN, infinito ou negativo, reverte para 0
          const sanitizeNum = (val: unknown, fallback: number = 0): number => {
            if (typeof val !== 'number' || isNaN(val) || !isFinite(val) || val < 0) {
              return fallback;
            }
            return Math.floor(val);
          };

          const rawBlessings = parsed.blessings || {};
          const sanitizedBlessings: Record<BlessingId, number> = {
            vitality: sanitizeNum(rawBlessings.vitality, 0),
            might: sanitizeNum(rawBlessings.might, 0),
            magnetism: sanitizeNum(rawBlessings.magnetism, 0),
            agility: sanitizeNum(rawBlessings.agility, 0),
            reroll: sanitizeNum(rawBlessings.reroll, 0),
            revival: sanitizeNum(rawBlessings.revival, 0),
          };

          const rawStats = parsed.stats || {};
          const rawBossDeaths = rawStats.bossDeaths || {};
          const sanitizedBossDeaths: Record<string, number> = {};
          if (typeof rawBossDeaths === 'object' && rawBossDeaths !== null) {
            for (const [bossId, count] of Object.entries(rawBossDeaths)) {
              sanitizedBossDeaths[bossId] = sanitizeNum(count, 0);
            }
          }

          const stats = {
            totalKills: sanitizeNum(rawStats.totalKills, 0),
            totalRuns: sanitizeNum(rawStats.totalRuns, 0),
            highestEndlessTimeSec: sanitizeNum(rawStats.highestEndlessTimeSec, 0),
            bossesDefeated: sanitizeNum(rawStats.bossesDefeated, 0),
            totalSoulsCollected: sanitizeNum(rawStats.totalSoulsCollected, 0),
            storyDeathCount: sanitizeNum(rawStats.storyDeathCount, 0),
            bossDeaths: sanitizedBossDeaths,
            bestCombo: sanitizeNum(rawStats.bestCombo, 0)
          };
          // Versão 1 (ou legado) não tinha capítulos: deduz do que já foi jogado
          const isBeforeChapters = isLegacy || parsed.saveVersion < 2;
          const migratedData: MetaSaveData = {
            saveVersion: MetaProgressManager.CURRENT_SAVE_VERSION,
            corruptedSouls: sanitizeNum(parsed.corruptedSouls, 0),
            blessings: sanitizedBlessings,
            stats,
            chapters: isBeforeChapters ? migrateChapterRecords(stats) : sanitizeChapterRecords(parsed.chapters)
          };

          // Se migrou de save legado ou da versão 1, persiste o formato com saveVersion atualizado
          if (isBeforeChapters) {
            try {
              window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(migratedData));
            } catch (err) {
              console.warn('[MetaProgressManager] Erro ao persistir migração:', err);
            }
          }

          return migratedData;
        }
      }
    } catch (e) {
      console.warn('[MetaProgressManager] Erro ao ler dados do localStorage, usando valores padrão:', e);
    }

    return defaultData;
  }
}
