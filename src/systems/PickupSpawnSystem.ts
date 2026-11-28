import Phaser from 'phaser';
import { SoulGem, GemType } from '../entities/items/SoulGem';
import { CorruptedSoulItem } from '../entities/items/CorruptedSoulItem';
import { MapItem, MapItemType, pickWeightedMapItem } from '../entities/items/MapItem';
import { EvolutionAltar } from '../entities/items/EvolutionAltar';
import type { BaseCharacter } from '../entities/characters/BaseCharacter';
import { getAltarEvolutionCards, UpgradeGameScene } from './UpgradeCatalog';
import { altarCompletionAction, altarPresence } from './altarRules';
import { DebugSessionLogger } from './DebugSessionLogger';
import { GemReserve, type StoredGem } from './GemReserve';
import { BALANCE, PERFORMANCE_LIMITS, getChapterConfig, ALTAR_BALANCE } from '../config/balance';

/** Contrato mínimo que a cena de jogo expõe para o PickupSpawnSystem. */
export interface IPickupSpawnContext {
  readonly player: BaseCharacter;
  readonly gemsGroup: Phaser.GameObjects.Group;
  readonly soulsGroup: Phaser.GameObjects.Group;
  readonly mapItemsGroup: Phaser.GameObjects.Group;
  readonly currentChapter: number;
  readonly isGameOver: boolean;
  readonly isChapterCompleted: boolean;
  readonly gameMode: 'story' | 'endless' | 'sandbox';
  readonly sandboxAutoSpawn: boolean;
  altarInstance: EvolutionAltar | null;
  clampToArena(x: number, y: number, margin?: number): { x: number; y: number };
  /** Uma tela de cartas está sendo aberta neste quadro (ainda não conta como ativa). */
  isUpgradeSceneOpening?: boolean;
  /** Aviso no topo da tela (altar que virou baú). */
  showWaveAlert?(message: string, durationMs?: number): void;
}

const GEM_XP: Record<GemType, number> = BALANCE.XP.gemValues;

/** Retângulo do mundo considerado "na tela" (câmera + margem de culling). */
interface ViewBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * PickupSpawnSystem — cria (com pooling) o que o jogador recolhe no chão:
 * gemas de XP, almas corrompidas, itens de mapa e o Altar de Ascensão periódico.
 */
export class PickupSpawnSystem {
  private altarSpawnTimer = 0;
  /** Altar a 100% esperando a vez de abrir a escolha (depois dos level ups da fila). */
  private completedAltar: EvolutionAltar | null = null;
  /** Recarga depois de usar um altar (ALTAR_BALANCE.cooldownAfterUseMs). */
  private altarCooldownMs = 0;
  private mapItemSpawnTimer = 0;
  private gemSyncTimer = 0;
  private readonly gemReserve = new GemReserve(PERFORMANCE_LIMITS.MAX_STORED_GEMS);

  constructor(private readonly scene: UpgradeGameScene, private readonly ctx: IPickupSpawnContext) {}

  /**
   * Atualização por quadro: esconde o que está fora da câmera, atrai/coleta
   * gemas e almas, anima itens, cuida do relógio de itens de mapa e do altar.
   */
  public update(delta: number): void {
    const view = this.getViewBounds();
    const inView = (o: { x: number; y: number }): boolean =>
      o.x >= view.left && o.x <= view.right && o.y >= view.top && o.y <= view.bottom;
    const player = this.ctx.player;

    this.gemSyncTimer += delta;
    if (this.gemSyncTimer >= PERFORMANCE_LIMITS.GEM_PARK_INTERVAL_MS) {
      this.gemSyncTimer = 0;
      this.syncGemReserve();
    }

    const gems = this.ctx.gemsGroup.getChildren() as SoulGem[];
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i];
      if (!g.active) continue;
      const visible = inView(g);
      g.setVisible(visible);
      // Gema já atraída continua vindo mesmo fora da tela
      if (g.isAttracted || visible) g.updateGem(player, delta);
    }

    const souls = this.ctx.soulsGroup.getChildren() as CorruptedSoulItem[];
    for (let i = 0; i < souls.length; i++) {
      const s = souls[i];
      if (!s.active) continue;
      const visible = inView(s);
      s.setVisible(visible);
      if (s.isAttracted || visible) s.updateSoul(player, delta);
    }

    const items = this.ctx.mapItemsGroup.getChildren() as MapItem[];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.active) continue;
      const visible = inView(item);
      item.setVisible(visible);
      if (visible) item.updateItem(delta);
    }

    if (this.ctx.gameMode !== 'sandbox' || this.ctx.sandboxAutoSpawn) {
      this.mapItemSpawnTimer += delta;
      if (this.mapItemSpawnTimer >= BALANCE.MAP_ITEMS.spawnIntervalMs) {
        this.mapItemSpawnTimer = 0;
        if (this.ctx.mapItemsGroup.countActive() < BALANCE.MAP_ITEMS.maxActive) {
          this.spawnRandomMapItem();
        }
      }
    }

    const altar = this.ctx.altarInstance;
    if (altar && altar.active && !altar.isDestroyed) altar.updateAltar(player, delta);
    this.tryOpenCompletedAltar();
    // Sempre: faz o altar surgir quando há arma no máximo e sumir quando não há
    this.updateAltarSpawning(delta);
  }

  private getViewBounds(): ViewBounds {
    const wv = this.scene.cameras.main.worldView;
    const m = PERFORMANCE_LIMITS.VIEWPORT_CULLING_MARGIN;
    return { left: wv.x - m, right: wv.right + m, top: wv.y - m, bottom: wv.bottom + m };
  }

  public spawnGemAt(x: number, y: number, type: GemType): void {
    this.placeGem(x, y, type, GEM_XP[type] ?? GEM_XP.green);
  }

  /** Quantas gemas existem ao todo (na tela + guardadas fora dela). */
  public get storedGemCount(): number {
    return this.gemReserve.count;
  }

  public clearStoredGems(): void {
    this.gemReserve.clear();
  }

  /** Gemas guardadas fora da tela, só para leitura (busca do Morcego Coletor). */
  public get storedGems(): readonly Readonly<StoredGem>[] {
    return this.gemReserve.entries;
  }

  /** Tira do depósito as gemas guardadas no círculo (o Morcego Coletor as carrega). */
  public takeStoredGemsInRadius(x: number, y: number, radius: number): StoredGem[] {
    return this.gemReserve.takeWithinRadius(x, y, radius);
  }

  /**
   * Ímã de Almas: as gemas guardadas voltam como sprites (agrupadas, com o XP somado)
   * para serem puxadas junto com as que já estão na tela.
   */
  public releaseStoredGems(): void {
    for (const g of this.gemReserve.takeAllGrouped(PERFORMANCE_LIMITS.MAGNET_MAX_STORED_GROUPS)) {
      this.createGemSprite(g.x, g.y, g.type as GemType, g.xp);
    }
  }

  /**
   * Toda gema sempre existe: fora da câmera ela vira um registro leve no depósito;
   * na tela vira sprite. Só quando a própria tela está lotada o XP entra na gema vizinha,
   * que cresce à vista do jogador.
   */
  private placeGem(x: number, y: number, type: GemType, xp: number): void {
    const park = this.getParkBounds();
    if (x < park.left || x > park.right || y < park.top || y > park.bottom) {
      this.gemReserve.store(x, y, type, xp);
      return;
    }

    const activeGems = (this.ctx.gemsGroup.getChildren() as SoulGem[]).filter((g) => g.active);
    if (activeGems.length >= PERFORMANCE_LIMITS.MAX_ACTIVE_GEMS) {
      let closestGem: SoulGem | undefined;
      let closestDist = Infinity;
      for (const g of activeGems) {
        const d = Math.hypot(g.x - x, g.y - y);
        if (d < closestDist) {
          closestDist = d;
          closestGem = g;
        }
      }
      if (closestGem) {
        closestGem.addBonusXp(xp);
        return;
      }
    }

    this.createGemSprite(x, y, type, xp);
  }

  private createGemSprite(x: number, y: number, type: GemType, xp: number): SoulGem {
    let gem = this.ctx.gemsGroup.getChildren().find((child) => !child.active) as SoulGem | undefined;
    if (!gem) {
      gem = new SoulGem(this.scene, x, y);
      this.ctx.gemsGroup.add(gem);
    }
    gem.spawn(x, y, type);
    // Gema que já tinha XP acumulado volta com o valor (e o tamanho) que tinha
    if (xp > gem.xpValue) gem.addBonusXp(xp - gem.xpValue);
    return gem;
  }

  private getParkBounds(): ViewBounds {
    const wv = this.scene.cameras.main.worldView;
    const m = PERFORMANCE_LIMITS.GEM_PARK_MARGIN;
    return { left: wv.x - m, right: wv.right + m, top: wv.y - m, bottom: wv.bottom + m };
  }

  /**
   * Sincroniza o depósito com a câmera: gema parada que ficou longe vira dado guardado;
   * gema guardada que entrou na área da câmera volta a ser sprite.
   */
  private syncGemReserve(): void {
    const park = this.getParkBounds();
    const gems = this.ctx.gemsGroup.getChildren() as SoulGem[];
    let active = 0;
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i];
      if (!g.active) continue;
      // Gema já sendo puxada (pela heroína ou pelo morcego) continua viva até chegar
      if (!g.isAttracted && g.courierClaim === 0 && (g.x < park.left || g.x > park.right || g.y < park.top || g.y > park.bottom)) {
        this.gemReserve.store(g.x, g.restY, g.gemType, g.xpValue);
        g.deactivate();
        continue;
      }
      active++;
    }

    const room = PERFORMANCE_LIMITS.MAX_ACTIVE_GEMS - active;
    for (const g of this.gemReserve.takeWithin(park, room)) {
      this.createGemSprite(g.x, g.y, g.type as GemType, g.xp);
    }
  }

  public spawnSoulItem(x: number, y: number, value: number = 1): void {
    const clamped = this.ctx.clampToArena(x, y, 60);
    let soul = this.ctx.soulsGroup.getChildren().find((child) => !child.active) as CorruptedSoulItem | undefined;
    if (!soul) {
      soul = new CorruptedSoulItem(this.scene, clamped.x, clamped.y);
      this.ctx.soulsGroup.add(soul);
    }
    soul.spawn(clamped.x, clamped.y, value);
  }

  public spawnMapItem(x: number, y: number, type?: MapItemType): MapItem {
    const clamped = this.ctx.clampToArena(x, y, 160);
    const item = new MapItem(this.scene, clamped.x, clamped.y, type ?? pickWeightedMapItem(Math.random()));
    this.ctx.mapItemsGroup.add(item);
    return item;
  }

  /** Item de mapa aleatório a 450–750px do jogador. */
  public spawnRandomMapItem(): void {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const dist = Phaser.Math.Between(450, 750);
    this.spawnMapItem(this.ctx.player.x + Math.cos(angle) * dist, this.ctx.player.y + Math.sin(angle) * dist);
  }

  private hasActiveAltar(): boolean {
    const altar = this.ctx.altarInstance;
    return !!altar && altar.active && !altar.isDestroyed;
  }

  /**
   * Altar de Ascensão existe enquanto houver arma pronta para evoluir: surge logo depois de
   * uma arma chegar ao máximo e some se não sobrar nenhuma (regra em `altarRules.ts`).
   */
  public updateAltarSpawning(delta: number): void {
    if (this.ctx.isGameOver || this.ctx.isChapterCompleted) return;
    const hasAltar = this.hasActiveAltar();
    // Altar já completado está abrindo a escolha: não mexe nele
    if (hasAltar && this.ctx.altarInstance?.isCompleted) return;

    // Recarga depois de usar um altar: o próximo só vem 3 min depois
    if (!hasAltar && this.altarCooldownMs > 0) this.altarCooldownMs = Math.max(0, this.altarCooldownMs - delta);

    const evolvable = getAltarEvolutionCards(this.ctx.player, this.scene).length;
    const delayMs = getChapterConfig(this.ctx.currentChapter).altarAppearDelayMs;
    switch (altarPresence(hasAltar, evolvable, this.altarSpawnTimer, delayMs, this.altarCooldownMs)) {
      case 'wait':
        if (this.altarCooldownMs <= 0) this.altarSpawnTimer += delta;
        break;
      case 'spawn':
        this.altarSpawnTimer = 0;
        if (this.spawnEvolutionAltar()) this.ctx.showWaveAlert?.('ARMA NO MÁXIMO!\nUM ALTAR DE ASCENSÃO SURGIU', 2600);
        break;
      case 'despawn':
        this.altarSpawnTimer = 0;
        DebugSessionLogger.getInstance().log('ALTAR', 'INFO', 'Nenhuma arma para evoluir: Altar de Ascensão some.');
        this.ctx.altarInstance?.fadeAway();
        this.ctx.altarInstance = null;
        break;
      case 'keep':
        this.altarSpawnTimer = 0;
        break;
    }
  }

  /** Cria o Altar de Ascensão (posição informada ou 320–460px do jogador). */
  public spawnEvolutionAltar(customX?: number, customY?: number): EvolutionAltar | null {
    if (this.hasActiveAltar()) return this.ctx.altarInstance;

    if (getAltarEvolutionCards(this.ctx.player, this.scene).length === 0) {
      DebugSessionLogger.getInstance().log('ALTAR', 'INFO', 'Tentativa de spawnar altar ignorada: todas as armas já evoluídas');
      return null;
    }

    let spawnX = customX;
    let spawnY = customY;
    if (spawnX === undefined || spawnY === undefined) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(320, 460);
      spawnX = this.ctx.player.x + Math.cos(angle) * dist;
      spawnY = this.ctx.player.y + Math.sin(angle) * dist;
    }
    const clamped = this.ctx.clampToArena(spawnX, spawnY, 200);

    const altar = new EvolutionAltar(this.scene, clamped.x, clamped.y);
    this.ctx.altarInstance = altar;
    altar.on('altar-completed', (done: EvolutionAltar) => this.handleAltarCompleted(done));

    DebugSessionLogger.getInstance().log(
      'ALTAR',
      'INFO',
      `Altar de Ascensão rúnico surgiu em (${Math.round(clamped.x)}, ${Math.round(clamped.y)})`
    );
    return altar;
  }

  /**
   * Altar carregado a 100%: só marca. A escolha abre em `tryOpenCompletedAltar`, no primeiro
   * quadro livre. Abrir na hora atropelava um level up do mesmo instante (as duas telas de
   * cartas se cancelavam e o jogo ficava pausado com o clarão do altar congelado).
   */
  private handleAltarCompleted(altar: EvolutionAltar): void {
    this.completedAltar = altar;
    DebugSessionLogger.getInstance().log('ALTAR', 'INFO', 'Altar de Ascensão completado 100%: escolha na fila.');
  }

  /** Abre a escolha do altar completado quando nenhuma outra tela de cartas está aberta ou na fila. */
  private tryOpenCompletedAltar(): void {
    const altar = this.completedAltar;
    if (!altar) return;
    if (!altar.active || altar.isDestroyed) {
      this.completedAltar = null;
      return;
    }
    if (this.ctx.isGameOver || this.ctx.isChapterCompleted) return;
    const busy = this.scene.scene.isActive('UpgradeScene') || this.ctx.isUpgradeSceneOpening === true || this.ctx.player.pendingLevelUps > 0;
    if (busy) return;
    this.completedAltar = null;

    // Sem arma para evoluir: vira um Baú do Abismo no chão, sem pausar (antes travava)
    if (altarCompletionAction(getAltarEvolutionCards(this.ctx.player, this.scene).length) === 'fallback-reward') {
      DebugSessionLogger.getInstance().log('ALTAR', 'WARN', 'Altar completado sem evolução disponível: virou Baú do Abismo.');
      altar.explodeAndDestroy();
      if (this.ctx.altarInstance === altar) this.ctx.altarInstance = null;
      this.spawnMapItem(altar.x, altar.y, 'chest');
      this.ctx.showWaveAlert?.('ALTAR SEM EVOLUÇÃO\nVIROU UM BAÚ DO ABISMO!', 2600);
      return;
    }

    DebugSessionLogger.getInstance().log('ALTAR', 'INFO', 'Altar de Ascensão completado 100%! Abrindo seleção suprema...');
    this.scene.cameras.main.flash(300, 255, 230, 0);
    this.scene.physics.pause();
    this.scene.scene.pause();

    // Um level up no mesmo quadro espera esta tela fechar (o mesmo aviso que o level up usa)
    this.ctx.isUpgradeSceneOpening = true;
    this.scene.scene.get('UpgradeScene')?.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.ctx.isUpgradeSceneOpening = false;
    });

    this.scene.scene.launch('UpgradeScene', {
      player: this.ctx.player,
      gameScene: this.scene,
      isAltar: true,
      onAltarChosen: () => {
        altar.explodeAndDestroy();
        if (this.ctx.altarInstance === altar) {
          this.ctx.altarInstance = null;
        }
        this.altarCooldownMs = ALTAR_BALANCE.cooldownAfterUseMs;
        this.altarSpawnTimer = 0;
      }
    });
  }
}
