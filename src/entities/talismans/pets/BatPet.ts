import Phaser from 'phaser';
import { TALISMAN_BALANCE } from '../../../config/balance';
import type { SoulGem } from '../../items/SoulGem';
import { BasePet } from './BasePet';
import { hitEnemy, nearestEnemy, type ITalismanContext } from '../talismanContext';
import { GemCarry, effectiveGemType, findGemCluster, type GemPoint } from '../../../systems/batCourierRules';
import { SoundManager } from '../../../systems/SoundManager';
import { DebugSessionLogger } from '../../../systems/DebugSessionLogger';

type CourierState = 'idle' | 'outbound' | 'gathering' | 'returning';

/** Cada viagem reserva as gemas com um número próprio (dois morcegos nunca pegam a mesma). */
let nextTripToken = 1;

/** Textura do ícone da carga (a gema laranja usa a arte da vermelha, como em `SoulGem.spawn`). */
function gemTexture(type: string): string {
  return type === 'orange' ? 'gem-red' : `gem-${type}`;
}

/**
 * Morcego Coletor (comum). Ao lado da heroína: orbita, puxa gemas próximas e bica monstros.
 * De tempos em tempos procura o lugar com mais gemas juntas longe dela (inclusive as guardadas
 * fora da tela), voa até lá, puxa o grupo para si e volta para entregar. O XP só é dado na
 * entrega; até lá ele está nas garras dele (`GemCarry`) e em nenhum outro lugar.
 */
export class BatPet extends BasePet {
  private angle = 0;
  private pullTimer = 0;
  private peckTimer = 0;
  private state: CourierState = 'idle';
  private scanTimer = 0;
  /** Descanso antes da próxima busca (começa descansando para não sair voando ao nascer). */
  private cooldownMs: number = TALISMAN_BALANCE.pets.bat.courier.cooldownMs;
  private tripMs = 0;
  private gatherMs = 0;
  private tripToken = 0;
  private target = { x: 0, y: 0 };
  private readonly carry = new GemCarry();
  /** Gemas (sprites) reservadas nesta viagem, voando até ele. */
  private claimed: SoulGem[] = [];
  private readonly scratch: GemPoint[] = [];
  private carryIcon?: Phaser.GameObjects.Image;

  constructor(ctx: ITalismanContext) {
    super(ctx, 'bat', TALISMAN_BALANCE.pets.bat.scale);
  }

  /** Fase atual da viagem (Modo de Teste e testes no navegador). */
  public get courierState(): CourierState {
    return this.state;
  }

  /** Quantas gemas e quanto XP ele leva agora. */
  public get carrying(): { count: number; xp: number } {
    return { count: this.carry.count, xp: this.carry.xp };
  }

  public update(deltaMs: number): void {
    const cfg = TALISMAN_BALANCE.pets.bat;
    this.angle += cfg.orbitSpeed * (deltaMs / 1000);
    switch (this.state) {
      case 'idle':
        this.updateIdle(deltaMs);
        break;
      case 'outbound':
        this.updateOutbound(deltaMs);
        break;
      case 'gathering':
        this.updateGathering(deltaMs);
        break;
      case 'returning':
        this.updateReturning(deltaMs);
        break;
    }
    this.updateCarryIcon();
    this.syncOutline();
  }

  public override destroy(): void {
    this.releaseClaims();
    if (this.carry.count > 0) {
      // Fim de partida/capítulo: o nível não passa para a próxima, igual às gemas que ficam no chão
      const lost = this.carry.take();
      DebugSessionLogger.getInstance().log('ITEM', 'INFO', `Morcego Coletor: partida acabou com ${lost.count} gemas (${lost.xp} XP) nas garras.`);
    }
    this.carryIcon?.destroy();
    this.carryIcon = undefined;
    super.destroy();
  }

  protected override syncOutline(): void {
    super.syncOutline();
    const icon = this.carryIcon;
    if (!icon) return;
    icon.setVisible(this.carry.count > 0 && this.sprite.visible);
    icon.setPosition(this.sprite.x, this.sprite.y + 9);
  }

  // ---------------------------------------------------------------------------
  // Ao lado da heroína

  private updateIdle(deltaMs: number): void {
    const cfg = TALISMAN_BALANCE.pets.bat;
    const p = this.orbitPoint();
    this.placeAt(p.x, p.y, true, p.x - this.x);

    this.pullTimer -= deltaMs;
    if (this.pullTimer <= 0) {
      this.pullTimer = cfg.pullEveryMs;
      this.pullNearbyGems(cfg.pullRadius);
    }

    this.peckTimer -= deltaMs;
    if (this.peckTimer <= 0) {
      const target = nearestEnemy(this.ctx, this.x, this.y, cfg.peckRange);
      if (target) {
        this.peckTimer = cfg.peckEveryMs;
        hitEnemy(this.ctx, target, cfg.peckDamage);
      }
    }

    if (this.cooldownMs > 0) {
      this.cooldownMs -= deltaMs;
      return;
    }
    this.scanTimer -= deltaMs;
    if (this.scanTimer > 0) return;
    this.scanTimer = cfg.courier.scanEveryMs;
    this.tryStartTrip();
  }

  /** Puxa para a heroína as gemas perto dele (ajuda de sempre, enquanto não viaja). */
  private pullNearbyGems(radius: number): void {
    const gems = this.ctx.gemsGroup?.getChildren() as SoulGem[] | undefined;
    if (!gems) return;
    const rSq = radius * radius;
    for (const g of gems) {
      if (!g.active || g.courierClaim !== 0) continue;
      if ((g.x - this.x) ** 2 + (g.y - this.y) ** 2 <= rSq) g.forceMagnetPull();
    }
  }

  // ---------------------------------------------------------------------------
  // Viagem

  /** Junta as gemas livres (sprites e guardadas fora da tela) e procura o maior grupo. */
  private tryStartTrip(): void {
    const c = TALISMAN_BALANCE.pets.bat.courier;
    const pts = this.scratch;
    pts.length = 0;
    const gems = this.ctx.gemsGroup?.getChildren() as SoulGem[] | undefined;
    if (gems) {
      for (const g of gems) {
        // Já vindo para a heroína ou reservada por outra viagem: não conta
        if (!g.active || g.isAttracted || g.courierClaim !== 0) continue;
        pts.push({ x: g.x, y: g.restY, xp: g.xpValue });
      }
    }
    const stored = this.ctx.gemCourier?.storedGems;
    if (stored) for (const s of stored) pts.push(s);

    const player = this.ctx.player;
    const cluster = findGemCluster(pts, {
      fromX: player.x,
      fromY: player.y,
      cellSize: c.cellSize,
      minDistance: c.minDistance,
      maxDistance: c.maxDistance,
      minGems: c.minGems,
    });
    pts.length = 0;
    if (!cluster) return;

    this.target = { x: cluster.x, y: cluster.y };
    this.tripToken = nextTripToken++;
    this.tripMs = 0;
    this.state = 'outbound';
    DebugSessionLogger.getInstance().log(
      'ITEM',
      'INFO',
      `Morcego Coletor saiu atrás de ${cluster.count} gemas (${cluster.xp} XP) a ${Math.round(cluster.distance)}px.`
    );
  }

  private updateOutbound(deltaMs: number): void {
    const c = TALISMAN_BALANCE.pets.bat.courier;
    this.tripMs += deltaMs;
    const p = this.ctx.player;
    // Heroína correu para longe (ou a ida demorou demais): desiste e volta
    const tooFar = Math.hypot(this.target.x - p.x, this.target.y - p.y) > c.maxDistance * 1.3;
    if (tooFar || this.tripMs >= c.tripMaxMs) {
      this.state = 'returning';
      return;
    }
    if (this.flyTo(this.target, c.flySpeed, deltaMs)) this.startGathering();
  }

  /** Chegou: leva as guardadas do lugar na hora e reserva as que estão no chão para puxar. */
  private startGathering(): void {
    const c = TALISMAN_BALANCE.pets.bat.courier;
    this.state = 'gathering';
    this.gatherMs = 0;
    const stored = this.ctx.gemCourier?.takeStoredGemsInRadius(this.x, this.y, c.gatherRadius) ?? [];
    for (const s of stored) this.carry.add(effectiveGemType(s.type, s.xp), s.xp);

    const gems = this.ctx.gemsGroup?.getChildren() as SoulGem[] | undefined;
    if (!gems) return;
    const rSq = c.gatherRadius * c.gatherRadius;
    for (const g of gems) {
      if (!g.active || g.isAttracted || g.courierClaim !== 0) continue;
      if ((g.x - this.x) ** 2 + (g.y - this.y) ** 2 > rSq) continue;
      g.courierClaim = this.tripToken;
      this.claimed.push(g);
    }
  }

  private updateGathering(deltaMs: number): void {
    const c = TALISMAN_BALANCE.pets.bat.courier;
    this.gatherMs += deltaMs;
    // Pairando no lugar enquanto as gemas chegam
    this.placeAt(this.x, this.y, true, 0);
    const step = (c.gemPullSpeed + this.gatherMs * 0.8) * (deltaMs / 1000);
    for (let i = this.claimed.length - 1; i >= 0; i--) {
      const g = this.claimed[i];
      // O Ímã levou, foi limpa ou voltou da pool como outra gema: não é mais dele
      if (!g.active || g.courierClaim !== this.tripToken) {
        this.claimed.splice(i, 1);
        continue;
      }
      const dx = this.x - g.x;
      const dy = this.y - g.y;
      const d = Math.hypot(dx, dy);
      if (d <= Math.max(14, step)) {
        this.absorb(g);
        this.claimed.splice(i, 1);
      } else {
        g.x += (dx / d) * step;
        g.y += (dy / d) * step;
      }
    }

    const timedOut = this.gatherMs >= c.gatherMaxMs;
    if (this.claimed.length > 0 && !timedOut) return;
    // Tempo esgotado: o que ainda é dele entra na carga de uma vez (nada fica preso reservado)
    for (const g of this.claimed) if (g.active && g.courierClaim === this.tripToken) this.absorb(g);
    this.claimed = [];
    this.state = 'returning';
  }

  private absorb(g: SoulGem): void {
    const taken = g.absorbByCourier();
    this.carry.add(effectiveGemType(taken.type, taken.xp), taken.xp);
  }

  /** Volta para o lugar dele na órbita (sem tranco ao retomar a órbita) e entrega lá. */
  private updateReturning(deltaMs: number): void {
    const c = TALISMAN_BALANCE.pets.bat.courier;
    this.flyTo(this.orbitPoint(), this.returnSpeed(), deltaMs);
    const home = this.orbitPoint();
    if (Math.hypot(home.x - this.x, home.y - this.y) > c.deliverRange) return;
    const delivered = this.deliver();
    this.state = 'idle';
    this.cooldownMs = delivered > 0 ? c.cooldownMs : c.emptyCooldownMs;
    this.scanTimer = 0;
  }

  /** Entrega: a heroína recebe XP e carga da Suprema como se tivesse pegado cada gema. Devolve quantas. */
  private deliver(): number {
    const t = this.carry.take();
    if (t.count === 0) return 0;
    const player = this.ctx.player;
    player.gainXp(t.xp);
    player.gainUltimateCharge(t.ultimateCharge);
    SoundManager.getInstance().playGemCollect(t.bestType);
    DebugSessionLogger.getInstance().log('ITEM', 'INFO', `Morcego Coletor entregou ${t.count} gemas (${t.xp} XP).`);
    return t.count;
  }

  /** Mais rápido quando a heroína está muito longe (ela correu enquanto ele buscava). */
  private returnSpeed(): number {
    const c = TALISMAN_BALANCE.pets.bat.courier;
    return this.distanceToPlayer() > TALISMAN_BALANCE.pets.leashRange * 2 ? c.returnSpeed * 1.6 : c.returnSpeed;
  }

  /** Voa reto até o ponto (morcego passa por cima de paredes); devolve true ao chegar. */
  private flyTo(t: { x: number; y: number }, speed: number, deltaMs: number): boolean {
    const dx = t.x - this.x;
    const dy = t.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = speed * (deltaMs / 1000);
    if (dist <= step) {
      this.placeAt(t.x, t.y, true, dx);
      return true;
    }
    this.placeAt(this.x + (dx / dist) * step, this.y + (dy / dist) * step, true, dx);
    return false;
  }

  /** Lugar dele ao lado da heroína: órbita, um pouco acima, balançando como morcego voando. */
  private orbitPoint(): { x: number; y: number } {
    const p = this.restPoint(this.angle);
    return { x: p.x, y: p.y - 14 + Math.sin(this.angle * 3) * 4 };
  }

  /** Mostra a gema mais rara da carga pendurada nele. */
  private updateCarryIcon(): void {
    if (this.carry.count === 0) return;
    const key = gemTexture(this.carry.bestType);
    if (!this.carryIcon) {
      const scene = this.ctx.scene;
      if (!scene.textures.exists(key)) return;
      this.carryIcon = scene.add.image(this.x, this.y, key);
      this.carryIcon.setScale(TALISMAN_BALANCE.pets.bat.courier.carryIconScale).setDepth(this.sprite.depth + 0.2);
    } else if (this.carryIcon.texture.key !== key && this.ctx.scene.textures.exists(key)) {
      this.carryIcon.setTexture(key);
    }
  }

  /** Solta as gemas reservadas que ainda não chegaram (voltam a ser gemas comuns no chão). */
  private releaseClaims(): void {
    for (const g of this.claimed) if (g.active && g.courierClaim === this.tripToken) g.courierClaim = 0;
    this.claimed = [];
  }
}
