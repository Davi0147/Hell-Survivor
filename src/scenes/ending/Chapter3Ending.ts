import Phaser from 'phaser';
import { CHAPTER3_ENDING_IMAGES, CHAPTER3_REWARD_TEXT as TXT, type Chapter3EndingBeat } from '../../config/dialogues';
import { CHAPTER3_ENDING_THEME as T, COLORS, FONTS } from '../../config/theme';
import { SoundManager } from '../../systems/SoundManager';
import { SceneImageStreamer } from './SceneImageStreamer';

/** Como a cena de desfecho troca a imagem de fundo. */
export type StageTransition = 'fade' | 'cut' | 'cut-shake' | 'instant';

/** O que a cena de desfecho empresta para a cinemática do Capítulo 3. */
export interface EndingStage {
  readonly scene: Phaser.Scene;
  showImage(key: string, how: StageTransition, fadeMs?: number): void;
  /** Imagem de fundo que está na tela agora (para o zoom de impacto). */
  activeBackground(): Phaser.GameObjects.Image;
  /** Texturas que os fundos da cena estão usando (não podem ser soltas da memória). */
  texturesInUse(): ReadonlySet<string>;
  /** Mostra "CONTINUAR" e espera o jogador avançar (Espaço, clique, toque ou A). */
  waitForAdvance(cb: () => void): void;
}

export const SERAPH_CORE_KEY = 'item-seraph-core';
const SERAPH_CORE_URL = 'assets/sprites/items/seraph-core.png';

/** Fade das fotos que passam sozinhas e dos quadros da animação final. */
const SLIDESHOW_FADE_MS = 1200;
const ANIMATION_FADE_MS = 240;
/** Pausa no último quadro da animação antes do aviso da esquiva. */
const ANIMATION_END_HOLD_MS = 1100;
/** Tamanho do núcleo na tela (altura, px do jogo). */
const CORE_HEIGHT = 250;

/**
 * Derrota da Shylph (fim do Capítulo 3): fotos carregadas aos poucos e os momentos sem fala
 * (fotos passando, impacto, núcleo ganho, animação). As falas continuam com a caixa de diálogo
 * da cena de desfecho.
 */
export class Chapter3Ending {
  public static imageKey(n: number): string {
    return `endchap3-${n}`;
  }

  private static imageUrl(n: number): string {
    return `assets/scenes/chapter3/EndChap3_${n}.jpg`;
  }

  /** Só o começo entra no `preload`; o resto vem enquanto a cena roda. */
  public static preload(scene: Phaser.Scene): void {
    const streamer = new SceneImageStreamer(scene, Chapter3Ending.imageKey, Chapter3Ending.imageUrl, CHAPTER3_ENDING_IMAGES, 3);
    streamer.queueFrom(1, false);
    if (!scene.textures.exists(SERAPH_CORE_KEY)) scene.load.image(SERAPH_CORE_KEY, SERAPH_CORE_URL);
  }

  private readonly streamer: SceneImageStreamer;
  /** Cena pulada: momentos pela metade param e o que estava na tela some. */
  private cancelled = false;
  private itemLayer?: Phaser.GameObjects.Container;

  constructor(private readonly stage: EndingStage) {
    this.streamer = new SceneImageStreamer(
      stage.scene,
      Chapter3Ending.imageKey,
      Chapter3Ending.imageUrl,
      CHAPTER3_ENDING_IMAGES
    );
  }

  /** Garante a imagem `n` carregada antes de seguir (e pede as próximas). */
  public whenReady(n: number, cb: () => void): void {
    this.streamer.whenReady(n, cb);
  }

  /** Mostra a imagem `n` e solta da memória as que já passaram. */
  public show(n: number, how: StageTransition, fadeMs?: number): void {
    this.stage.showImage(Chapter3Ending.imageKey(n), how, fadeMs);
    this.streamer.releaseBefore(n, this.stage.texturesInUse());
    this.streamer.queueFrom(n + 1);
  }

  /** Pulou a cena: nada mais do roteiro acontece. */
  public cancel(): void {
    this.cancelled = true;
    this.itemLayer?.destroy();
    this.itemLayer = undefined;
  }

  /** `whenReady` / `delayedCall` que não disparam mais depois de pular a cena. */
  private ready(n: number, cb: () => void): void {
    this.whenReady(n, () => {
      if (!this.cancelled) cb();
    });
  }

  private later(ms: number, cb: () => void): void {
    this.stage.scene.time.delayedCall(ms, () => {
      if (!this.cancelled) cb();
    });
  }

  public release(): void {
    this.streamer.releaseAll();
    const textures = this.stage.scene.textures;
    if (textures.exists(SERAPH_CORE_KEY)) textures.remove(SERAPH_CORE_KEY);
  }

  /** Zoom rápido na imagem com tremida ("Vai doer MUITO!"). */
  public zoomShake(): void {
    const scene = this.stage.scene;
    const bg = this.stage.activeBackground();
    const base = bg.scale;
    scene.tweens.killTweensOf(bg);
    scene.tweens.add({ targets: bg, scale: base * 1.22, duration: 130, ease: 'Cubic.easeOut' });
    scene.cameras.main.shake(520, 0.02);
    SoundManager.getInstance().playRageBoom();
  }

  /** Momentos sem fala. `done` segue para a próxima etapa do roteiro. */
  public runBeat(beat: Exclude<Chapter3EndingBeat, { kind: 'line' }>, done: () => void): void {
    switch (beat.kind) {
      case 'slideshow':
        this.playSequence(beat.images, 'fade', SLIDESHOW_FADE_MS, beat.holdMs, done);
        return;
      case 'animation':
        this.playAnimation(beat.images, beat.frameMs, done);
        return;
      case 'impact':
        this.playImpact(beat.image, beat.shakeMs, done);
        return;
      case 'item':
        this.playItemReveal(beat.image, beat.revealDelayMs, done);
        return;
    }
  }

  /** Fotos uma depois da outra, cada uma `holdMs` na tela. */
  private playSequence(images: number[], how: StageTransition, fadeMs: number, holdMs: number, done: () => void): void {
    const step = (i: number): void => {
      if (i >= images.length) {
        done();
        return;
      }
      this.ready(images[i], () => {
        this.show(images[i], how, fadeMs);
        this.later(holdMs, () => step(i + 1));
      });
    };
    step(0);
  }

  /** Quadros seguidos como animação: carrega todos antes, para não engasgar no meio. */
  private playAnimation(frames: number[], frameMs: number, done: () => void): void {
    const loadAll = (i: number): void => {
      if (i >= frames.length) {
        this.playSequence(frames, 'fade', ANIMATION_FADE_MS, frameMs, () => {
          SoundManager.getInstance().playUltimateCast();
          this.later(ANIMATION_END_HOLD_MS, done);
        });
        return;
      }
      this.ready(frames[i], () => loadAll(i + 1));
    };
    loadAll(0);
  }

  /** Corte seco com estrondo, grito e a tela tremendo por `shakeMs`. */
  private playImpact(image: number, shakeMs: number, done: () => void): void {
    const scene = this.stage.scene;
    const { width, height } = scene.scale;
    this.ready(image, () => {
      SoundManager.getInstance().stopMusic(120);
      this.show(image, 'instant');
      SoundManager.getInstance().playExecutionSlash();
      SoundManager.getInstance().playGoreRip();
      SoundManager.getInstance().playDemonScream(2.6);
      scene.cameras.main.shake(shakeMs, 0.014);

      const flash = scene.add.rectangle(width / 2, height / 2, width, height, T.impactFlash, T.impactFlashAlpha).setDepth(41);
      scene.tweens.add({ targets: flash, alpha: 0, duration: 500, ease: 'Quad.easeOut', onComplete: () => flash.destroy() });

      const bg = this.stage.activeBackground();
      const base = bg.scale;
      bg.setScale(base * 1.12);
      scene.tweens.add({ targets: bg, scale: base * 1.02, duration: shakeMs, ease: 'Sine.easeOut' });

      this.later(shakeMs, done);
    });
  }

  /** A imagem entra; depois de `delayMs` o núcleo aparece por cima com o nome e "CONTINUAR". */
  private playItemReveal(image: number, delayMs: number, done: () => void): void {
    const scene = this.stage.scene;
    const { width, height } = scene.scale;
    this.ready(image, () => {
      this.show(image, 'fade', 900);
      SoundManager.getInstance().playSpookyMusic(2500);

      this.later(delayMs, () => {
        const cx = width / 2;
        const cy = height * 0.44;
        // Abaixo do "CONTINUAR" da cena (profundidade 46), acima do fundo e dos clarões
        const layer = scene.add.container(0, 0).setDepth(44).setAlpha(0);
        this.itemLayer = layer;

        layer.add(scene.add.rectangle(cx, height / 2, width, height, T.dim, T.dimAlpha));

        const glow = scene.add.circle(cx, cy, CORE_HEIGHT * 0.62, T.itemGlow, 0.22);
        layer.add(glow);
        scene.tweens.add({ targets: glow, scale: 1.12, alpha: 0.1, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        const core = scene.add.image(cx, cy, SERAPH_CORE_KEY);
        const coreScale = core.height > 0 ? CORE_HEIGHT / core.height : 1;
        core.setScale(0);
        layer.add(core);
        scene.tweens.add({ targets: core, scale: coreScale, duration: 520, ease: 'Back.easeOut' });
        scene.tweens.add({ targets: core, y: cy - 8, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 520 });

        const label = scene.add.text(cx, cy - CORE_HEIGHT / 2 - 38, TXT.itemLabel, {
          fontFamily: FONTS.body,
          fontSize: '16px',
          color: T.itemLabel,
          stroke: COLORS.strokeBlack,
          strokeThickness: 5,
        }).setOrigin(0.5);
        const name = scene.add.text(cx, cy + CORE_HEIGHT / 2 + 42, TXT.itemName, {
          fontFamily: FONTS.display,
          fontSize: '32px',
          color: T.itemName,
          stroke: COLORS.strokeBlack,
          strokeThickness: 7,
          shadow: { offsetX: 0, offsetY: 3, color: T.itemNameGlow, blur: 0, stroke: false, fill: true },
        }).setOrigin(0.5);
        layer.add([label, name]);

        SoundManager.getInstance().playWeaponEvolve();
        scene.tweens.add({ targets: layer, alpha: 1, duration: 400 });

        this.later(700, () => {
          this.stage.waitForAdvance(() => {
            scene.tweens.add({
              targets: layer,
              alpha: 0,
              duration: 350,
              onComplete: () => {
                if (this.cancelled) return;
                layer.destroy();
                this.itemLayer = undefined;
                done();
              },
            });
          });
        });
      });
    });
  }
}
