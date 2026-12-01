import Phaser from 'phaser';
import { FONTS, COLORS, MODAL_THEME, UI_FOCUS, UI_TITLE, UI_VOLUME } from '../config/theme';
import { SoundManager } from '../systems/SoundManager';
import { MetaProgressManager } from '../systems/MetaProgressManager';
import { GamepadManager } from '../systems/GamepadManager';
import { buildRunBonuses, describeRunMode, type IRunBonusSource } from './pauseRunSummary';
import { WEAPON_INFO } from '../config/pauseInfo';
import { PauseDialog } from './PauseDialog';
import { InputHint } from './InputHint';
import { createOptionList, type OptionList, type OptionNav } from './PixelOptionList';
import { PAUSE_LAYOUT, pauseSectionHeight, pauseSectionRows, pauseSlotsPerRow } from './pauseLayout';
import { drawPixelOutline } from './pixelFrame';
import { isTouchDevice } from './deviceInfo';

/** Talismã que o jogador tem, como o menu de pausa mostra (toque abre a explicação). */
export interface IPauseTalismanInfo {
  iconKey: string;
  name: string;
  /** Raridade e tipo, ex.: "LENDÁRIA · PET AJUDANTE". */
  subtitle: string;
  description: string;
  /** Cor da borda da caixinha (cor da raridade). */
  rarityColor: number;
}

/** Arma equipada como o menu de pausa a vê (ícone e nível vêm do catálogo). */
export interface IPauseWeaponInfo {
  key: string;
  level: number;
  maxLevel: number;
  isEvolved: boolean;
}

export interface IPauseGameScene {
  isGameOver?: boolean;
  isChapterCompleted?: boolean;
  survivalTimeMs: number;
  killCount: number;
  gameMode: 'story' | 'endless' | 'sandbox';
  currentChapter?: number;
  player?: { currentLevel?: number } & Partial<IRunBonusSource>;
  /** Armas equipadas já traduzidas para ícone e nível (UIScene monta com o catálogo). */
  getPauseWeapons?(): IPauseWeaponInfo[];
  /** Talismãs ganhos nesta partida (prêmios dos minichefes). */
  getPauseTalismans?(): IPauseTalismanInfo[];
  physics: {
    pause(): void;
    resume(): void;
  };
  scene: {
    pause(): void;
    resume(): void;
    restart(data?: { mode: 'story' | 'endless' | 'sandbox' }): void;
    stop(key?: string): void;
  };
}

export interface IPauseMenuHost extends Phaser.Scene {
  readonly isChestRouletteOpen: boolean;
  readonly isGameOverModalOpen: boolean;
  readonly sandboxPanel?: { isOpen: boolean; togglePanel(): void };
  readonly touchControls?: { setVisible(visible: boolean): void };
  isDialogueActive(): boolean;
  isHUDVisible(): boolean;
  formatTime(totalSec: number): string;
}

/** Um ícone das seções da partida (bônus, arma ou talismã) e o que o toque explica. */
interface SectionItem {
  iconKey: string;
  caption?: string;
  captionColor?: string;
  rarityColor?: number;
  /** Sprites de arma têm sobra transparente: crescem para ficar do tamanho dos talismãs. */
  iconScale?: number;
  info: [title: string, subtitle: string, body: string];
}

/**
 * Menu de Pausa (ESC / Start) no padrão único de UI (DESIGN_SYSTEM §0.1), sem moldura:
 * véu escuro sobre o combate; à esquerda o título, os números da partida (como no Fim da
 * Jornada) e os ícones de bônus, armas e talismãs (o toque explica cada um); à direita a lista
 * Continuar / Reiniciar / Música / Efeitos / Menu, a mesma das Configurações do menu.
 * Teclado, controle e toque navegam igual.
 */
export class PauseMenu {
  private host: IPauseMenuHost;
  public isPaused: boolean = false;
  public container?: Phaser.GameObjects.Container;

  private pauseZones: Phaser.GameObjects.Zone[] = [];
  private list?: OptionList;
  private prevPadCancelOrStart: boolean = false;
  private lastPauseToggleTime: number = 0;
  /** Janela por cima do menu: explicação de bônus/arma ou confirmação de sair. */
  private readonly dialog: PauseDialog;

  constructor(host: IPauseMenuHost) {
    this.host = host;
    // O mesmo ESC que fecha a janela passa pelo atalho da UIScene e por updateControls:
    // marcar o horário impede que ele também tire o jogo da pausa
    this.dialog = new PauseDialog(host, () => { this.lastPauseToggleTime = Date.now(); });
  }

  public togglePause(gameScene: IPauseGameScene): void {
    // ESC com a explicação aberta fecha só a janela, sem sair da pausa
    if (this.isPaused && this.dialog.isOpen) {
      this.dialog.close();
      return;
    }
    if (this.host.isDialogueActive()) return;
    if (this.host.scene.isActive('UpgradeScene')) return;
    if (this.host.isChestRouletteOpen) return;
    if (this.host.isGameOverModalOpen) return;
    if (gameScene.isGameOver || gameScene.isChapterCompleted) return;
    if (this.host.sandboxPanel && this.host.sandboxPanel.isOpen) {
      this.host.sandboxPanel.togglePanel();
      return;
    }

    const now = Date.now();
    if (now - this.lastPauseToggleTime < 320) return;
    this.lastPauseToggleTime = now;

    if (this.isPaused) {
      this.resumeGame(gameScene);
    } else {
      this.pauseGame(gameScene);
    }
  }

  public pauseGame(gameScene: IPauseGameScene): void {
    if (this.isPaused || gameScene.isGameOver || gameScene.isChapterCompleted) return;
    this.isPaused = true;
    SoundManager.getInstance().playMenuClick();
    gameScene.physics.pause();
    gameScene.scene.pause();
    if (this.host.touchControls) {
      this.host.touchControls.setVisible(false);
    }

    this.cleanupCursor();
    this.prevPadCancelOrStart = true;

    const { width, height } = this.host.scale;
    // Celular: o jogo inteiro é encolhido para caber na tela, então a pausa cresce
    const z = this.zoom();
    const container = this.host.add.container(0, 0);
    container.setDepth(3500);
    this.container = container;

    // Véu escuro que bloqueia cliques no combate (como no Fim da Jornada)
    const veil = this.host.add.rectangle(width / 2, height / 2, width, height, MODAL_THEME.backdropColor, 0.97);
    veil.setInteractive();
    this.add(veil);

    this.buildHeader(gameScene, z);
    this.buildStats(gameScene, z);
    this.buildSections(gameScene, Math.min(z, 1.2));
    this.buildOptions(gameScene, z);

    this.add(new InputHint(this.host, width / 2, height - PAUSE_LAYOUT.hintFromBottom, [
      'navigate', { text: 'ESCOLHER' }, 'confirm', { text: 'SELECIONAR' }, 'pause', { text: 'CONTINUAR' },
    ], { glyphHeight: Math.round(22 * z), fontSize: Math.round(10 * z), align: 'center' }).container);
  }

  public resumeGame(gameScene: IPauseGameScene): void {
    if (!this.isPaused) return;
    SoundManager.getInstance().playMenuClick();
    this.cleanupCursor();
    if (this.container) {
      this.container.destroy();
      this.container = undefined;
    }
    gameScene.physics.resume();
    gameScene.scene.resume();
    this.isPaused = false;
    if (this.host.touchControls) {
      this.host.touchControls.setVisible(this.host.isHUDVisible());
    }
  }

  public updateControls(gameScene: IPauseGameScene): void {
    if (!this.isPaused || !this.container) return;

    const nav = GamepadManager.getInstance().getMenuNavigation(this.host);
    const k = this.host.input.keyboard;
    const just = (code: number): boolean => Boolean(k && Phaser.Input.Keyboard.JustDown(k.addKey(code)));
    const codes = Phaser.Input.Keyboard.KeyCodes;
    const now = Date.now();

    const escPressed = just(codes.ESC);
    const pad = GamepadManager.getInstance().getActivePad(this.host);
    const padStartCurrent = Boolean(pad && (
      (pad.buttons[9] && pad.buttons[9].pressed) ||
      (pad.buttons[8] && pad.buttons[8].pressed)
    ));
    const padStartJustDown = padStartCurrent && !this.prevPadCancelOrStart;
    this.prevPadCancelOrStart = padStartCurrent;

    const left = nav.left || just(codes.LEFT) || just(codes.A);
    const right = nav.right || just(codes.RIGHT) || just(codes.D);
    const confirm = nav.confirm || just(codes.SPACE) || just(codes.ENTER);

    // Com uma janela aberta, as teclas vão para ela
    if (this.dialog.isOpen) {
      this.dialog.handleInput(left, right, confirm, escPressed || nav.cancel || padStartJustDown);
      return;
    }

    if (escPressed || nav.cancel || padStartJustDown) {
      if (now - this.lastPauseToggleTime > 250) {
        this.lastPauseToggleTime = now;
        this.resumeGame(gameScene);
        return;
      }
    }

    const up = nav.up || just(codes.UP) || just(codes.W);
    const down = nav.down || just(codes.DOWN) || just(codes.S);
    const action: OptionNav | null = up ? 'up' : down ? 'down' : left ? 'left' : right ? 'right' : confirm ? 'confirm' : null;
    if (action) this.list?.nav(action);
  }

  public cleanupCursor(): void {
    this.dialog.reset(); // a janela é filha do container: some junto com ele
    this.pauseZones = [];
    this.list = undefined;
  }

  public destroy(): void {
    this.cleanupCursor();
    if (this.container) {
      this.container.destroy();
      this.container = undefined;
    }
    this.isPaused = false;
  }

  // ---------------------------------------------------------------- seções

  private zoom(): number {
    return isTouchDevice(this.host) ? 1.35 : 1;
  }

  private leftX(): number {
    return this.host.scale.width * PAUSE_LAYOUT.leftCenter;
  }

  private buildHeader(gameScene: IPauseGameScene, z: number): void {
    const y = this.host.scale.height * PAUSE_LAYOUT.titleY;
    this.add(this.text(this.leftX(), y, 'JOGO PAUSADO', 30 * z, UI_TITLE.color, 0.5, UI_TITLE.strokeThickness * z, UI_TITLE.stroke));
    const mode = describeRunMode(gameScene.gameMode, gameScene.currentChapter ?? 1);
    this.add(this.text(this.leftX(), y + 36 * z, mode, 13 * z, MODAL_THEME.pause.subtitleColor, 0.5, 4));
  }

  /** Números grandes em branco com o nome em dourado embaixo, como no Fim da Jornada. */
  private buildStats(gameScene: IPauseGameScene, z: number): void {
    const sec = Math.floor(gameScene.survivalTimeMs / 1000);
    const cells: Array<[string, string]> = [
      ['TEMPO', this.host.formatTime(sec)],
      ['ABATES', `${gameScene.killCount}`],
      ['NÍVEL', `${gameScene.player?.currentLevel ?? 1}`],
      ['ALMAS', `${MetaProgressManager.getInstance().runSoulsCollected}`],
    ];
    const colW = this.host.scale.width * PAUSE_LAYOUT.leftWidth;
    const cellW = colW / cells.length;
    const y = this.host.scale.height * PAUSE_LAYOUT.statsY;
    cells.forEach(([label, value], i) => {
      const x = this.leftX() - colW / 2 + cellW * (i + 0.5);
      this.add(this.text(x, y, value, 28 * z, COLORS.textWhite, 0.5, 5 * z, COLORS.strokeBlack));
      this.add(this.text(x, y + 30 * z, label, 12 * z, MODAL_THEME.pause.labelColor, 0.5, 3));
    });
  }

  /** Bônus, armas e talismãs: rótulo dourado e uma fila de ícones; o toque explica cada um. */
  private buildSections(gameScene: IPauseGameScene, z: number): void {
    const p = gameScene.player;
    const bonuses = p && typeof p.bonusDamagePercent === 'number' ? buildRunBonuses(p as IRunBonusSource) : [];
    const weapons = gameScene.getPauseWeapons?.() ?? [];
    const talismans = gameScene.getPauseTalismans?.() ?? [];
    const t = MODAL_THEME.pause;

    const sections: Array<[string, SectionItem[]]> = [
      ['BÔNUS DA PARTIDA', bonuses.map((b) => ({ iconKey: b.iconKey, caption: b.value, info: [b.title, b.value, b.description] as [string, string, string] }))],
      ['ARMAS', weapons.map((w) => {
        const lvl = w.isEvolved ? 'EVOLUÍDA' : `NV ${w.level}/${w.maxLevel}`;
        const info = WEAPON_INFO[w.key];
        return { iconKey: w.key, iconScale: 1.5, caption: lvl, captionColor: w.isEvolved ? t.evolvedText : undefined, info: [info?.name ?? '', lvl, info?.text ?? ''] as [string, string, string] };
      })],
      ['TALISMÃS', talismans.map((tal) => ({ iconKey: tal.iconKey, rarityColor: tal.rarityColor, info: [tal.name, tal.subtitle, tal.description] as [string, string, string] }))],
    ];

    const L = PAUSE_LAYOUT;
    const colW = this.host.scale.width * L.leftWidth;
    const left = this.leftX() - colW / 2;
    const slotW = L.slotW * z;
    const perRow = pauseSlotsPerRow(colW, slotW);
    let y = this.host.scale.height * L.sectionsTop;

    for (const [label, items] of sections) {
      this.add(this.text(left, y, label, 12 * z, t.labelColor, 0, 3));
      const rowsTop = y + L.labelH * z;
      if (items.length === 0) {
        this.add(this.text(left, rowsTop + 12 * z, '—', 14 * z, t.emptyText, 0, 3));
      }
      const shown = items.slice(0, perRow * pauseSectionRows(items.length, perRow));
      shown.forEach((item, i) => {
        const cx = left + slotW * ((i % perRow) + 0.5);
        const cy = rowsTop + L.rowH * z * Math.floor(i / perRow) + (L.iconSize * z) / 2;
        this.addSectionItem(cx, cy, item, z);
      });
      y += pauseSectionHeight(items.length, perRow, z);
    }
  }

  private addSectionItem(cx: number, cy: number, item: SectionItem, z: number): void {
    const size = PAUSE_LAYOUT.iconSize * z;
    if (item.rarityColor !== undefined) {
      const ring = this.host.add.graphics();
      drawPixelOutline(ring, Math.round(cx - size / 2 - 4), Math.round(cy - size / 2 - 4), Math.round(size + 8), Math.round(size + 8), item.rarityColor, 1, 2);
      this.add(ring);
    }
    this.addFittedIcon(cx, cy, item.iconKey, size * (item.iconScale ?? 1));
    if (item.caption) {
      this.add(this.text(cx, cy + size / 2 + 8 * z, item.caption, 10 * z, item.captionColor ?? UI_FOCUS.textIdle, 0.5, 3));
    }
    const [title, subtitle, body] = item.info;
    if (title) this.addInfoHotspot(cx, cy + 4 * z, PAUSE_LAYOUT.slotW * z - 4, PAUSE_LAYOUT.rowH * z, (c) => this.dialog.openInfo(c, item.iconKey, title, subtitle, body));
  }

  /** A mesma lista das Configurações do menu: seta, cor de fogo e traço; volume com ◀ ▶. */
  private buildOptions(gameScene: IPauseGameScene, z: number): void {
    const { width, height } = this.host.scale;
    const sound = SoundManager.getInstance();

    const restart = (): void => {
      MetaProgressManager.getInstance().finalizeRunSouls();
      this.closeMenuForExit();
      gameScene.scene.restart({ mode: gameScene.gameMode });
    };
    const toMenu = (): void => {
      MetaProgressManager.getInstance().finalizeRunSouls();
      sound.stopMusic();
      this.closeMenuForExit();
      gameScene.scene.stop('GameScene');
      this.host.scene.start('MenuScene');
    };

    this.list = createOptionList(this.host, {
      x: width * PAUSE_LAYOUT.rightCenter,
      y: height * PAUSE_LAYOUT.optionsY,
      zoom: z,
      rowWidth: Math.min(560 * z, width * PAUSE_LAYOUT.rightMaxWidth),
      rows: [
        { label: 'CONTINUAR', onConfirm: () => this.resumeGame(gameScene) },
        { label: 'REINICIAR', onConfirm: () => this.confirmExit('REINICIAR A PARTIDA?', 'SIM, REINICIAR', restart) },
        {
          label: 'MÚSICA', barColor: UI_VOLUME.musicNum,
          getValue: () => sound.getMusicVolume(),
          onAdjust: (dir) => sound.setMusicVolume(PauseMenu.stepVolume(sound.getMusicVolume(), dir * 0.05)),
        },
        {
          label: 'EFEITOS', barColor: UI_VOLUME.sfxNum,
          getValue: () => sound.getSfxVolume(),
          onAdjust: (dir) => {
            sound.setSfxVolume(PauseMenu.stepVolume(sound.getSfxVolume(), dir * 0.05));
            sound.playEnemyHit();
          },
        },
        { label: 'MENU', onConfirm: () => this.confirmExit('VOLTAR AO MENU?', 'SIM, SAIR', toMenu) },
      ],
    });
    this.list.objects.forEach((o) => this.add(o));
  }

  private static stepVolume(current: number, delta: number): number {
    return Math.min(1, Math.max(0, parseFloat((current + delta).toFixed(2))));
  }

  /** Pergunta antes de sair: tempo, nível, bônus e armas da partida se perdem. */
  private confirmExit(title: string, yesLabel: string, onYes: () => void): void {
    if (!this.container) return;
    this.dialog.openConfirm(
      this.container,
      title,
      'VOCÊ VAI PERDER O PROGRESSO DESTA PARTIDA: TEMPO, NÍVEL, BÔNUS E ARMAS. AS ALMAS COLETADAS FICAM GUARDADAS.',
      [
        { label: 'VOLTAR', onClick: () => undefined },
        { label: yesLabel, onClick: onYes },
      ]
    );
  }

  private closeMenuForExit(): void {
    this.isPaused = false;
    this.cleanupCursor();
    if (this.container) {
      this.container.destroy();
      this.container = undefined;
    }
    this.host.scene.stop('UIScene');
  }

  // ---------------------------------------------------------------- peças

  /** Área clicável sobre um ícone; acende um contorno de foco com o mouse em cima. */
  private addInfoHotspot(cx: number, cy: number, w: number, h: number, onClick: (parent: Phaser.GameObjects.Container) => void): void {
    const hl = this.host.add.graphics();
    this.add(hl);
    const zone = this.host.add.zone(cx, cy, w, h);
    zone.setInteractive({ useHandCursor: true });
    this.add(zone);
    zone.on('pointerover', () => {
      if (this.dialog.isOpen) return;
      hl.clear();
      drawPixelOutline(hl, Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h), UI_FOCUS.outlineNum, 1, 2);
    });
    zone.on('pointerout', () => hl.clear());
    zone.on('pointerdown', () => {
      if (this.dialog.isOpen || !this.container) return;
      hl.clear();
      SoundManager.getInstance().playMenuClick();
      onClick(this.container);
    });
    this.pauseZones.push(zone);
  }

  private add(obj: Phaser.GameObjects.GameObject): void {
    this.container?.add(obj);
  }

  private text(
    x: number, y: number, value: string, size: number, color: string, originX: number,
    stroke: number = 3, strokeColor: string = MODAL_THEME.pause.textStroke
  ): Phaser.GameObjects.Text {
    return this.host.add.text(x, y, value, {
      fontFamily: FONTS.body,
      fontSize: `${Math.round(size)}px`,
      fontStyle: 'bold',
      color,
      stroke: strokeColor,
      strokeThickness: Math.round(stroke)
    }).setOrigin(originX, 0.5);
  }

  /** Ícone que não é quadrado: cabe na caixa sem esticar. */
  private addFittedIcon(x: number, y: number, key: string, size: number): void {
    if (!this.host.textures?.exists(key)) return;
    const img = this.host.add.image(x, y, key);
    img.setScale(Math.min(size / (img.width || size), size / (img.height || size)));
    this.add(img);
  }
}
