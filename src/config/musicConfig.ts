/**
 * musicConfig.ts - Configuração Pura do Diretor de Música (Pacote ÁUDIO-1)
 *
 * Mapeamento determinístico de estado -> { trackKey, calculateVolume, defaultFadeInMs, loop }.
 * Os valores foram copiados com precisão cirúrgica de SoundManager.ts:
 *  - playMenuMusic (linha 182)
 *  - playIntroMusic (linha 191)
 *  - playBattleMusic (linha 201)
 *  - playBossMusic (linha 210)
 *  - playSpookyMusic (linha 219)
 *  - playAzazelIntroMusic (linha 229)
 *  - finishAzazelIntroAndTransition (linha 317)
 *  - playAzazelFightMusic (linha 239)
 *  - setMusicVolume (linhas ~73-79)
 */

export function clampVolume(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export type MusicState =
  | 'MENU'
  | 'INTRO'
  | 'BATTLE'
  | 'BATTLE_CH2'
  | 'BATTLE_CH3'
  | 'BOSS_SUCCUBUS'
  | 'BOSS_SHYLPH'
  | 'AZAZEL_INTRO'
  | 'AZAZEL_MID'
  | 'AZAZEL_FIGHT'
  | 'VICTORY_SCENE'
  | 'CH2_OPENING'
  | 'CH2_CROSSING'
  | 'CH3_RACE'
  | 'SILENCE';

export interface MusicTrackConfig {
  readonly state: MusicState;
  readonly trackKey: string | null;
  readonly defaultFadeInMs: number;
  readonly loop: boolean;
  /**
   * Fórmula exata executada ao disparar play*Music ou transição de Azazel
   */
  readonly calculateVolume: (baseVolume: number, boostMultiplier?: number) => number;
  /**
   * Fórmula exata preservada das linhas ~73-79 do SoundManager.setMusicVolume legado
   */
  readonly calculateLegacySetVolume: (baseVolume: number, boostMultiplier?: number) => number;
}

export const ALL_BGM_KEYS: readonly string[] = [
  'bgm-menu',
  'bgm-battle',
  'bgm-boss',
  'bgm-intro',
  'bgm-spooky',
  'bgm-azazel-intro',
  'bgm-azazel-mid',
  'bgm-azazel-fight',
  'bgm-battle-ch2',
  'bgm-battle-ch3',
  'bgm-boss-shylph',
  'bgm-ch2-opening',
  'bgm-ch2-crossing',
  'bgm-ch3-race'
] as const;

/**
 * Trilhas da abertura do Capítulo 2: carregadas só quando a abertura começa (não pesam no
 * carregamento inicial do jogo). Arquivo em public/.
 */
export const LAZY_BGM_FILES: Readonly<Record<string, string>> = {
  'bgm-ch2-opening': 'assets/audio/chapter2-intro.mp3',
  'bgm-ch2-crossing': 'assets/audio/chapter2-crossing.mp3',
};

/** Trilha da corrida na caveira: carregada só pela cena dela. */
export const SKULL_RACE_BGM = { key: 'bgm-ch3-race', file: 'assets/audio/chapter3-race.mp3' } as const;

/**
 * Durante um diálogo a música de fundo baixa para esta fração (pedido do dono em 2026-11-28),
 * e volta ao normal quando a conversa acaba. A intro do Azazel já é a música do diálogo
 * dele (baixa de propósito), então não baixa de novo.
 */
export const DIALOGUE_MUSIC_DUCK = 0.35;
const DIALOGUE_DUCK_EXEMPT: readonly MusicState[] = ['AZAZEL_INTRO', 'SILENCE'];

/** Multiplicador de volume da música agora (1 = normal; menor durante diálogo). */
export function dialogueDuckFor(state: MusicState, inDialogue: boolean): number {
  return inDialogue && !DIALOGUE_DUCK_EXEMPT.includes(state) ? DIALOGUE_MUSIC_DUCK : 1;
}

/** Música das hordas por capítulo (o chefe de cada capítulo tem a própria trilha). */
export function battleMusicState(chapter: number): MusicState {
  if (chapter === 2) return 'BATTLE_CH2';
  if (chapter === 3) return 'BATTLE_CH3';
  return 'BATTLE';
}

export const MUSIC_CONFIGS: Readonly<Record<MusicState, MusicTrackConfig>> = {
  MENU: {
    state: 'MENU',
    trackKey: 'bgm-menu',
    defaultFadeInMs: 1800,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume
  },
  INTRO: {
    state: 'INTRO',
    trackKey: 'bgm-intro',
    defaultFadeInMs: 2500,
    loop: true,
    calculateVolume: (baseVolume: number) => clampVolume(baseVolume * 0.50, 0.02, 0.06),
    calculateLegacySetVolume: (baseVolume: number) => clampVolume(baseVolume * 0.50, 0.02, 0.06)
  },
  BATTLE: {
    state: 'BATTLE',
    trackKey: 'bgm-battle',
    defaultFadeInMs: 2500,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume
  },
  BATTLE_CH2: {
    state: 'BATTLE_CH2',
    // Mesma altura (mean -17 dB) da trilha do Capítulo 1: mesmo volume
    trackKey: 'bgm-battle-ch2',
    defaultFadeInMs: 2500,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume
  },
  BATTLE_CH3: {
    state: 'BATTLE_CH3',
    // "The Final Guardian": mean -17 dB, igual às outras trilhas de horda
    trackKey: 'bgm-battle-ch3',
    defaultFadeInMs: 2500,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume
  },
  BOSS_SUCCUBUS: {
    state: 'BOSS_SUCCUBUS',
    trackKey: 'bgm-boss',
    defaultFadeInMs: 2000,
    loop: true,
    // playBossMusic usa this.musicVolume * 1.15
    calculateVolume: (baseVolume: number, boostMultiplier = 1.0) => baseVolume * 1.15 * boostMultiplier,
    // setMusicVolume linha 74 usa Clamp(this.musicVolume * 1.15 * this.bgmBoostMultiplier, 0, 1)
    calculateLegacySetVolume: (baseVolume: number, boostMultiplier = 1.0) =>
      clampVolume(baseVolume * 1.15 * boostMultiplier, 0, 1)
  },
  BOSS_SHYLPH: {
    state: 'BOSS_SHYLPH',
    // "Dragon's Final Breath" (Capítulo 3). Medida 0,8 dB mais alta que a da Rosalin
    // (-17.1 vs -17.9 dB): 1.05 em vez de 1.15 deixa as duas lutas no mesmo volume.
    trackKey: 'bgm-boss-shylph',
    defaultFadeInMs: 2000,
    loop: true,
    calculateVolume: (baseVolume: number, boostMultiplier = 1.0) => baseVolume * 1.05 * boostMultiplier,
    calculateLegacySetVolume: (baseVolume: number, boostMultiplier = 1.0) =>
      clampVolume(baseVolume * 1.05 * boostMultiplier, 0, 1)
  },
  AZAZEL_INTRO: {
    state: 'AZAZEL_INTRO',
    trackKey: 'bgm-azazel-intro',
    defaultFadeInMs: 900,
    loop: true,
    // playAzazelIntroMusic linha 229: Clamp(this.musicVolume * 3.2, 0.18, 0.65)
    calculateVolume: (baseVolume: number) => clampVolume(baseVolume * 3.2, 0.18, 0.65),
    // Inconsistência no código legado em setMusicVolume linha 77-78:
    // Agrupado com bgm-spooky como Clamp(this.musicVolume * 0.45, 0.02, 0.07)
    calculateLegacySetVolume: (baseVolume: number) => clampVolume(baseVolume * 0.45, 0.02, 0.07)
  },
  AZAZEL_MID: {
    state: 'AZAZEL_MID',
    trackKey: 'bgm-azazel-mid',
    defaultFadeInMs: 0,
    loop: false,
    // finishAzazelIntroAndTransition linha 317: Clamp(this.musicVolume * 4.2, 0.28, 1)
    calculateVolume: (baseVolume: number) => clampVolume(baseVolume * 4.2, 0.28, 1),
    // Inconsistência no código legado em setMusicVolume linha 73-74:
    // Agrupado com bgm-boss como Clamp(this.musicVolume * 1.15 * this.bgmBoostMultiplier, 0, 1)
    calculateLegacySetVolume: (baseVolume: number, boostMultiplier = 1.0) =>
      clampVolume(baseVolume * 1.15 * boostMultiplier, 0, 1)
  },
  AZAZEL_FIGHT: {
    state: 'AZAZEL_FIGHT',
    trackKey: 'bgm-azazel-fight',
    defaultFadeInMs: 0,
    loop: true,
    // playAzazelFightMusic linha 239: Clamp(this.musicVolume * 3.8 * this.bgmBoostMultiplier, 0.25, 1)
    calculateVolume: (baseVolume: number, boostMultiplier = 1.0) =>
      clampVolume(baseVolume * 3.8 * boostMultiplier, 0.25, 1),
    // Inconsistência no código legado em setMusicVolume linha 73-74:
    // Agrupado com bgm-boss como Clamp(this.musicVolume * 1.15 * this.bgmBoostMultiplier, 0, 1)
    calculateLegacySetVolume: (baseVolume: number, boostMultiplier = 1.0) =>
      clampVolume(baseVolume * 1.15 * boostMultiplier, 0, 1)
  },
  VICTORY_SCENE: {
    state: 'VICTORY_SCENE',
    trackKey: 'bgm-spooky',
    defaultFadeInMs: 2500,
    loop: true,
    // playSpookyMusic linha 219: Clamp(this.musicVolume * 0.45, 0.02, 0.06)
    calculateVolume: (baseVolume: number) => clampVolume(baseVolume * 0.45, 0.02, 0.06),
    // Inconsistência no código legado em setMusicVolume linha 78:
    // Teto de 0.07 em vez de 0.06
    calculateLegacySetVolume: (baseVolume: number) => clampVolume(baseVolume * 0.45, 0.02, 0.07)
  },
  CH2_OPENING: {
    state: 'CH2_OPENING',
    // "The Hollow Horizon" (cena da abertura do Capítulo 2). Medida -14,3 dB, 3 dB mais alta
    // que as hordas (-17,3): 0,6 deixa um pouco abaixo delas, por baixo das falas.
    trackKey: 'bgm-ch2-opening',
    defaultFadeInMs: 3000,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume * 0.6,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume * 0.6
  },
  CH2_CROSSING: {
    state: 'CH2_CROSSING',
    // "The Last Vigil" (travessia das pedras). Também -14,3 dB: 0,7 = mesma altura das hordas
    trackKey: 'bgm-ch2-crossing',
    defaultFadeInMs: 1500,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume * 0.7,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume * 0.7
  },
  CH3_RACE: {
    state: 'CH3_RACE',
    // "Level Thirty Two" (corrida na caveira, entre os Capítulos 2 e 3). -14,3 dB, como a travessia
    trackKey: 'bgm-ch3-race',
    defaultFadeInMs: 1200,
    loop: true,
    calculateVolume: (baseVolume: number) => baseVolume * 0.7,
    calculateLegacySetVolume: (baseVolume: number) => baseVolume * 0.7
  },
  SILENCE: {
    state: 'SILENCE',
    trackKey: null,
    defaultFadeInMs: 0,
    loop: false,
    calculateVolume: () => 0,
    calculateLegacySetVolume: () => 0
  }
};

export function getMusicConfig(state: MusicState): MusicTrackConfig {
  return MUSIC_CONFIGS[state];
}
