import Phaser from 'phaser';
import type { Nixy } from '../entities/characters/Nixy';
import { BaseEnemy } from '../entities/enemies/BaseEnemy';
import { SuccubusBoss } from '../entities/enemies/SuccubusBoss';
import { LynMiniBoss } from '../entities/enemies/LynMiniBoss';
import { AzazelBoss, AzazelPhantomClone } from '../entities/enemies/AzazelBoss';
import { ShylphBoss } from '../entities/enemies/ShylphBoss';
import { SoulGem, GemType } from '../entities/items/SoulGem';
import { MapItem, type MapItemType } from '../entities/items/MapItem';
import type { EvolutionAltar } from '../entities/items/EvolutionAltar';
import type { BossSummonAltar } from '../entities/items/BossSummonAltar';
import type { SoulBoltWeapon } from '../entities/weapons/SoulBoltWeapon';
import type { BaseWeapon } from '../entities/weapons/BaseWeapon';
import type { TalismanSystem } from './TalismanSystem';
import { SoundManager } from './SoundManager';
import { DebugSessionLogger } from './DebugSessionLogger';
import { CAMERA_BALANCE, ENEMY_BALANCE } from '../config/balance';

import type { HordeEventType as HordeEventType2 } from './HordeEventSystem';

export type HordeEnemyType = 'dog' | 'elite_dog' | 'bat' | 'slime' | 'mummy' | 'archer' | 'colossus' | 'ghoul' | 'lyn' | 'eye' | 'statue';

/**
 * Interface estrita de ponte entre o SandboxController, DevSandboxPanel e a GameScene.
 * Define os serviços e propriedades de cena necessários para o Sandbox e testes do F1.
 */
export interface ISandboxContext extends Phaser.Scene {
  // Entidades e grupos
  readonly player: Nixy;
  readonly enemiesGroup: Phaser.GameObjects.Group;
  readonly gemsGroup: Phaser.GameObjects.Group;
  readonly mapItemsGroup: Phaser.GameObjects.Group;
  readonly weapons: Array<BaseWeapon & {
    destroy?: () => void;
    projectilesGroup?: { clear: (destroy: boolean, remove: boolean) => void };
  }>;

  // Estado da cena e chefes
  readonly gameMode: 'story' | 'endless' | 'sandbox';
  readonly poisonPuddles?: Array<{ active?: boolean; x: number; y: number }>;
  currentChapter: number;
  isBossFightActive: boolean;
  isPlayerMovementLocked: boolean;
  isAzazelPhase3HordeActive: boolean;
  bossInstance?: SuccubusBoss;
  azazelBoss?: AzazelBoss;
  shylphBoss?: ShylphBoss;
  altarInstance?: EvolutionAltar | null;
  bossSummonAltar?: BossSummonAltar | null;

  /** Diretor de eventos de horda (Cerco, Emboscada, Ladrão, Matilha, Lua de Sangue, Tempestade). */
  hordeEvents?: { trigger(type: HordeEventType2): void; startStormVolley(): void };
  /** Fúria do Inferno (Infinito; o Modo de Teste dispara em qualquer modo). */
  infernalFury?: { start(): void };

  // Modificadores de Trapaça do Sandbox
  sandboxGodMode: boolean;
  sandboxInfiniteUlt: boolean;
  sandboxInfiniteStamina: boolean;
  sandboxAutoSpawn: boolean;
  sandboxShowHitboxes: boolean;

  // Métodos fachada do Sandbox na cena
  sandboxSpawnHorde(type: HordeEnemyType, count?: number): void;
  sandboxSpawnBoss(withIntroDialogue: boolean): void;
  sandboxSpawnAzazel(withIntroDialogue: boolean): void;
  sandboxSpawnShylph(): void;
  sandboxForceShylphPhase(phase: 'seraph' | 'final'): void;
  sandboxForceAzazelPhase2(): void;
  sandboxForceAzazelPhase3(): void;
  sandboxRemoveBoss(restoreBattleMusic?: boolean): void;
  sandboxClearEnemies(withDrops: boolean): number;
  sandboxRemoveWeapon(weaponClass: abstract new (...args: never[]) => unknown): void;
  sandboxSpawnGemShower(count?: number): void;
  sandboxSpawnFarGemCluster(): void;
  sandboxClearItemsAndGems(): void;

  // Spawners de monstros e chefes
  spawnGhoulDevourer(): void;
  spawnLyn(): void;
  spawnStatueGuardian(): void;
  spawnWingedEyeGroup(count: number): void;
  /** Cronograma de inimigos (só para o botão de avançar o Círculo no Infinito). */
  readonly encounters?: { debugAdvance(ms: number): void; describe(): string };
  spawnColossusFormation(angle?: number, dist?: number): void;
  spawnArcherAt(sx: number, sy: number): void;
  spawnBloodBatFlock(count: number): void;
  spawnZombieDogAt(sx: number, sy: number, hp?: number, speed?: number, dmg?: number, isElite?: boolean, scale?: number): void;
  spawnSkullSlimeAt(sx: number, sy: number): void;
  spawnMummyAt(sx: number, sy: number, hp?: number, speed?: number, dmg?: number): void;
  triggerBossEncounter(): void;
  spawnSuccubusBoss(isIntroDialogue?: boolean, isStaticIntro?: boolean): void;
  triggerAzazelEncounterFromAltar(): void;
  spawnAzazelBoss(isIntroOnly?: boolean): void;
  spawnShylphBoss(): void;

  // Spawner de coletáveis e ambiente
  spawnGemAt(x: number, y: number, type: GemType): void;
  spawnMapItem(x: number, y: number, type?: MapItemType): MapItem;
  spawnEvolutionAltar(customX?: number, customY?: number): EvolutionAltar | null;
  activateBossSummonAltar(): void;
  triggerUltimate(): void;
  registerSoulBoltOverlap(weapon: SoulBoltWeapon): void;
  /** Talismãs da partida (soltar no chão, abrir carta de uma raridade). */
  readonly talismans?: TalismanSystem;
  dropTalismanAt(x: number, y: number): void;

  // Limpeza e efeitos visuais
  clearCombatSpeechBubbles(): void;
  clearAzazelCrystals(): void;
  setHUDVisible(visible: boolean): void;
  setDecorHidden(hidden: boolean): void;
  setCameraZoom(zoom: number, duration?: number): void;
}

/**
 * Controlador de testes e cheats extraído da GameScene (Pacote 3 — Etapa 1).
 * Gerencia estados de invencibilidade, geração manual de hordas, controle de chefes e limpeza de entidades.
 */
export class SandboxController {
  private context: ISandboxContext;

  public godMode: boolean = false;
  public infiniteUlt: boolean = false;
  public infiniteStamina: boolean = false;
  public autoSpawn: boolean = false;
  public showHitboxes: boolean = false;

  constructor(context: ISandboxContext) {
    this.context = context;
    this.godMode = context.gameMode === 'sandbox';
  }

  public spawnHorde(type: HordeEnemyType, count: number = 1): void {
    DebugSessionLogger.getInstance().log('SANDBOX', 'INFO', `Spawn manual de horda: ${count}x ${type}`);

    if (type === 'ghoul') {
      this.context.spawnGhoulDevourer();
      return;
    }
    if (type === 'lyn') {
      this.context.spawnLyn();
      return;
    }
    if (type === 'statue') {
      this.context.spawnStatueGuardian();
      return;
    }
    if (type === 'eye') {
      this.context.spawnWingedEyeGroup(count);
      return;
    }
    if (type === 'bat') {
      this.context.spawnBloodBatFlock(count);
      return;
    }
    if (type === 'colossus') {
      // Formações espalhadas em volta, mais perto que no jogo para dar para ver o escudo
      for (let i = 0; i < count; i++) {
        this.context.spawnColossusFormation((Math.PI * 2 * i) / Math.max(1, count), 300);
      }
      return;
    }

    const p = this.context.player;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / Math.max(1, count) + Phaser.Math.FloatBetween(-0.15, 0.15);
      const dist = Phaser.Math.Between(220, 320);
      const sx = p.x + Math.cos(angle) * dist;
      const sy = p.y + Math.sin(angle) * dist;

      if (type === 'dog') {
        this.context.spawnZombieDogAt(sx, sy, ENEMY_BALANCE.zombieDog.hp, ENEMY_BALANCE.zombieDog.speed, ENEMY_BALANCE.zombieDog.damage);
      } else if (type === 'elite_dog') {
        this.context.spawnZombieDogAt(sx, sy, ENEMY_BALANCE.zombieDogEliteSandbox.hp, ENEMY_BALANCE.zombieDogEliteSandbox.speed, ENEMY_BALANCE.zombieDogEliteSandbox.damage, true, ENEMY_BALANCE.zombieDogEliteSandbox.scale);
      } else if (type === 'slime') {
        this.context.spawnSkullSlimeAt(sx, sy);
      } else if (type === 'archer') {
        this.context.spawnArcherAt(sx, sy);
      } else if (type === 'mummy') {
        this.context.spawnMummyAt(sx, sy, ENEMY_BALANCE.mummy.hp, ENEMY_BALANCE.mummy.speed, ENEMY_BALANCE.mummy.damage);
      }
    }
  }

  public spawnBoss(withIntroDialogue: boolean): void {
    this.removeBoss(false);

    DebugSessionLogger.getInstance().log('BOSS', 'INFO', `Boss Succubus invocada via Sandbox (Com Diálogo: ${withIntroDialogue})`);

    if (withIntroDialogue) {
      this.context.bossSummonAltar?.resetForSandbox();
      this.context.currentChapter = 1;
      this.context.triggerBossEncounter();
    } else {
      this.context.isBossFightActive = true;
      SoundManager.getInstance().playBossMusic(1800);
      this.context.spawnSuccubusBoss();
    }
  }

  public spawnAzazel(withIntroDialogue: boolean): void {
    this.removeBoss(false);
    this.context.currentChapter = 2;

    DebugSessionLogger.getInstance().log('BOSS', 'INFO', `Boss Azazel invocado via Sandbox (Com Diálogo/Intro: ${withIntroDialogue})`);

    if (withIntroDialogue) {
      this.context.triggerAzazelEncounterFromAltar();
    } else {
      this.context.isBossFightActive = true;
      SoundManager.getInstance().playAzazelFightMusic(800);
      this.context.spawnAzazelBoss(false);
    }
  }

  /** Shylph, a Serafim Caída (Capítulo 3), direto na luta. */
  public spawnShylph(): void {
    this.removeBoss(false);
    DebugSessionLogger.getInstance().log('BOSS', 'INFO', 'Boss Shylph invocada via Sandbox');
    this.context.isBossFightActive = true;
    SoundManager.getInstance().playShylphMusic(1800);
    this.context.spawnShylphBoss();
  }

  /** Leva a Shylph direto para o começo de uma fase (Serafim em 50%, final em 25%). */
  public forceShylphPhase(phase: 'seraph' | 'final'): void {
    if (!this.context.shylphBoss || !this.context.shylphBoss.active || this.context.shylphBoss.isDead) {
      this.spawnShylph();
    }
    this.context.shylphBoss?.skipToPhase(phase);
  }

  public forceAzazelPhase2(): void {
    if (!this.context.azazelBoss || !this.context.azazelBoss.active || this.context.azazelBoss.isDead) {
      this.spawnAzazel(false);
    }
    const boss = this.context.azazelBoss;
    if (boss && !boss.isDead) {
      boss.hp = Math.ceil(boss.maxHp * 0.50);
      boss.triggerPhase2DarknessDomain(this.context.player);
    }
  }

  public forceAzazelPhase3(): void {
    if (!this.context.azazelBoss || !this.context.azazelBoss.active || this.context.azazelBoss.isDead) {
      this.spawnAzazel(false);
    }
    const boss = this.context.azazelBoss;
    if (boss && !boss.isDead) {
      boss.hp = Math.ceil(boss.maxHp * 0.20);
      boss.triggerPhase3CorruptedDimension(this.context.player);
    }
  }

  public removeBoss(restoreBattleMusic: boolean = true): void {
    this.context.isBossFightActive = false;
    this.context.isPlayerMovementLocked = false;
    this.context.isAzazelPhase3HordeActive = false;
    this.context.clearCombatSpeechBubbles();
    this.context.clearAzazelCrystals();
    this.context.setHUDVisible(true);
    this.context.setDecorHidden(false);

    if (this.context.bossInstance) {
      if (this.context.bossInstance.projectilesGroup) {
        this.context.bossInstance.projectilesGroup.clear(true, true);
      }
      this.context.bossInstance.setActive(false);
      this.context.bossInstance.setVisible(false);
      this.context.bossInstance.destroy();
      this.context.bossInstance = undefined;
    }

    if (this.context.azazelBoss) {
      this.context.azazelBoss.die();
      this.context.azazelBoss.destroy();
      this.context.azazelBoss = undefined;
    }

    if (this.context.shylphBoss) {
      this.context.shylphBoss.destroy();
      this.context.shylphBoss = undefined;
    }

    if (this.context.enemiesGroup) {
      const enemies = this.context.enemiesGroup.getChildren() as BaseEnemy[];
      for (const e of enemies) {
        if ((e instanceof SuccubusBoss || e instanceof LynMiniBoss || e instanceof AzazelBoss || e instanceof AzazelPhantomClone || e instanceof ShylphBoss) && e.active) {
          if ('projectilesGroup' in e) {
            const pGroup = (e as { projectilesGroup?: Phaser.GameObjects.Group }).projectilesGroup;
            if (pGroup) {
              pGroup.clear(true, true);
            }
          }
          e.setActive(false);
          e.setVisible(false);
          e.destroy();
        }
      }
    }

    this.context.setCameraZoom(CAMERA_BALANCE.gameplayZoom, 600);
    if (restoreBattleMusic) {
      SoundManager.getInstance().playBattleMusic(1500, this.context.currentChapter);
    }
    DebugSessionLogger.getInstance().log(
      'BOSS',
      'INFO',
      `Boss removido via Sandbox${restoreBattleMusic ? ' e música restaurada.' : '.'}`
    );
  }

  public clearEnemies(withDrops: boolean): number {
    let count = 0;
    if (!this.context.enemiesGroup) return 0;
    const enemies = [...(this.context.enemiesGroup.getChildren() as BaseEnemy[])];

    for (const e of enemies) {
      if (!e.active || e.isDead) continue;
      if (e === this.context.bossInstance || e === this.context.azazelBoss || e === this.context.shylphBoss || e instanceof AzazelPhantomClone) continue;
      count++;
      if (withDrops) {
        e.takeDamage(999999);
      } else {
        e.isDead = true;
        if (e.body) {
          (e.body as Phaser.Physics.Arcade.Body).enable = false;
        }
        e.setActive(false);
        e.setVisible(false);
      }
    }

    DebugSessionLogger.getInstance().log(
      'SANDBOX',
      'INFO',
      `Limpeza de inimigos executada: ${count} monstros (${withDrops ? 'com drop' : 'sem drop'})`
    );
    return count;
  }

  public removeWeapon(weaponClass: abstract new (...args: never[]) => unknown): void {
    const idx = this.context.weapons.findIndex((w) => w instanceof weaponClass);
    if (idx === -1) return;

    const removed = this.context.weapons[idx];
    if (typeof removed.destroy === 'function') {
      removed.destroy();
    }
    if (removed.projectilesGroup && typeof removed.projectilesGroup.clear === 'function') {
      removed.projectilesGroup.clear(true, true);
    }
    this.context.weapons.splice(idx, 1);
    DebugSessionLogger.getInstance().log('WEAPON', 'INFO', `Arma removida via Sandbox: ${removed.name ?? 'Desconhecida'}`);
  }

  public spawnGemShower(count: number = 20): void {
    const types: GemType[] = ['green', 'blue', 'red', 'orange', 'purple'];
    const p = this.context.player;
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(55, 180);
      const gx = p.x + Math.cos(angle) * dist;
      const gy = p.y + Math.sin(angle) * dist;
      const gType = Phaser.Math.RND.pick(types);
      this.context.spawnGemAt(gx, gy, gType);
    }
    DebugSessionLogger.getInstance().log('ITEM', 'INFO', `Chuva de ${count} gemas de XP gerada via Sandbox.`);
  }

  /**
   * Monte de gemas longe da heroína (teste do Morcego Coletor): fora da tela elas vão para o
   * depósito, como as de verdade.
   */
  public spawnFarGemCluster(count: number = 14, distance: number = 700): void {
    const p = this.context.player;
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const cx = p.x + Math.cos(angle) * distance;
    const cy = p.y + Math.sin(angle) * distance;
    const types: GemType[] = ['green', 'green', 'blue', 'red'];
    for (let i = 0; i < count; i++) {
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const r = Phaser.Math.Between(0, 70);
      this.context.spawnGemAt(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Phaser.Math.RND.pick(types));
    }
    DebugSessionLogger.getInstance().log('ITEM', 'INFO', `Monte de ${count} gemas a ${distance}px gerado via Sandbox (teste do morcego).`);
  }

  public clearItemsAndGems(): void {
    if (this.context.gemsGroup) {
      const gems = this.context.gemsGroup.getChildren() as SoulGem[];
      for (const g of gems) {
        if (g.active) {
          g.setActive(false);
          g.setVisible(false);
          if (g.body) (g.body as Phaser.Physics.Arcade.Body).enable = false;
        }
      }
    }

    if (this.context.mapItemsGroup) {
      const items = [...(this.context.mapItemsGroup.getChildren() as MapItem[])];
      for (const it of items) {
        if (it.active) {
          it.destroy();
        }
      }
    }
    DebugSessionLogger.getInstance().log('ITEM', 'INFO', 'Todos os itens e gemas do chão foram limpos via Sandbox.');
  }

  public destroy(): void {
    this.godMode = false;
    this.infiniteUlt = false;
    this.infiniteStamina = false;
    this.autoSpawn = false;
    this.showHitboxes = false;
  }
}
