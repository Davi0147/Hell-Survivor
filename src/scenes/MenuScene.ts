import Phaser from 'phaser';
import { SoundManager } from '../systems/SoundManager';
import { isDevSandboxEnabled } from '../config/balance';
import { hasChapterIntro } from '../config/dialogues';
import { MetaProgressManager, BLESSINGS_CATALOG, BlessingId } from '../systems/MetaProgressManager';
import { GamepadManager } from '../systems/GamepadManager';
import { FONTS, MODAL_THEME, UI_FOCUS, UI_TITLE, UI_VOLUME } from '../config/theme';

/** Tempo do "aperto" visível de uma opção do menu antes da ação. */
const MENU_PRESS_MS = 110;
import { drawPixelButton, drawPixelFrame, drawPixelOutline, pixelFillRoundedRect, pixelStrokeRoundedRect } from '../ui/pixelFrame';
import { InputHint, type HintPart } from '../ui/InputHint';
import { createOptionList } from '../ui/PixelOptionList';
import { isTouchDevice } from '../ui/deviceInfo';
import { ChapterSelectMenu } from '../ui/ChapterSelectMenu';

type ModalNavAction = 'up' | 'down' | 'left' | 'right' | 'confirm';

/**
 * Arte de fundo do menu (main_menu_background.jpg): tamanho original e o centro do vão escuro
 * da barra de pedra de baixo (linhas 1016 a 1052 da imagem), onde ficam os ícones dos botões.
 */
const MENU_ART = { width: 1920, height: 1072, footerSlotY: 1034 / 1072 } as const;

interface MenuItem {
  label: string;
  action: () => void;
}

export class MenuScene extends Phaser.Scene {
  private selectedIndex: number = 0;
  private menuItems: MenuItem[] = [];
  private textObjects: Phaser.GameObjects.Text[] = [];
  private menuArrow?: Phaser.GameObjects.Image;
  private arrowTween?: Phaser.Tweens.Tween;
  private menuSoulsText?: Phaser.GameObjects.Text;
  private isModalOpen: boolean = false;
  /** Opção sendo apertada (animação curta antes da ação): ignora outro aperto no meio. */
  private isPressing = false;
  private menuUnderline?: Phaser.GameObjects.Graphics;
  private menuSoulsIcon?: Phaser.GameObjects.Image;
  private menuFooterHint?: InputHint;
  /** Logo do topo: some atrás das janelas para não competir com o título delas. */
  private menuLogo?: Phaser.GameObjects.Image;
  private modalContainer?: Phaser.GameObjects.Container;
  /** Navegação do modal aberto (teclado e controle); modais sem foco próprio deixam vazio. */
  private modalNav?: (action: ModalNavAction) => void;
  /** Voltar (B/ESC) de uma caixa por cima do modal; sem ela, voltar fecha o modal. */
  private modalBack?: () => void;

  constructor() {
    super('MenuScene');
  }

  /** A cena é reaproveitada ao voltar ao menu: sem isto um modal "aberto" da visita anterior trava o menu. */
  init(): void {
    this.isModalOpen = false;
    this.isPressing = false;
    this.menuLogo = undefined;
    this.modalContainer = undefined;
    this.modalNav = undefined;
    this.modalBack = undefined;
    this.textObjects = [];
  }

  create(): void {
    // Garante que todas as almas de partidas anteriores sejam bancadas antes de exibir o saldo
    MetaProgressManager.getInstance().finalizeRunSouls();

    const { width, height } = this.scale;
    const pixelFont = "'Silkscreen', 'Press Start 2P', monospace";

    SoundManager.getInstance().setScene(this);
    // Inicia a música tema oficial do jogo ("Hell Survivor") em loop a 10%
    SoundManager.getInstance().playMenuMusic(1500);

    // 1. Fundo Oficial de Alta Resolução das Catacumbas Infernais (main_menu_background.jpg)
    if (this.textures.exists('menu-background')) {
      const bg = this.add.image(width / 2, height / 2, 'menu-background');
      const scale = Math.max(width / bg.width, height / bg.height);
      bg.setScale(scale);
      bg.setDepth(0);
    } else {
      // Fallback escuro caso a textura ainda esteja carregando
      this.add.rectangle(width / 2, height / 2, width, height, 0x0a0305).setDepth(0);
    }

    // 2. Partículas incandescentes subindo suavemente através dos arcos de pedra
    const LAVA_COLORS = [0xff2200, 0xd00000, 0xff4500, 0xff7b00, 0xff9900, 0xffba08];
    for (let i = 0; i < 35; i++) {
      const ember = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(height, height + 80),
        Phaser.Math.Between(1.2, 2.8),
        Phaser.Math.RND.pick(LAVA_COLORS),
        Phaser.Math.FloatBetween(0.35, 0.75)
      );
      ember.setBlendMode(Phaser.BlendModes.ADD);
      ember.setDepth(3);

      this.tweens.add({
        targets: ember,
        y: -40,
        x: ember.x + Phaser.Math.Between(-70, 70),
        alpha: 0,
        duration: Phaser.Math.Between(4000, 9000),
        repeat: -1,
        delay: Phaser.Math.Between(0, 3500)
      });
    }

    // 3. Reflexo avermelhado pulsante e sutil na base
    const bottomGlow = this.add.ellipse(width / 2, height + 30, width * 1.1, 160, 0x9d0208, 0.28);
    bottomGlow.setBlendMode(Phaser.BlendModes.ADD);
    bottomGlow.setDepth(2);

    this.tweens.add({
      targets: bottomGlow,
      alpha: { from: 0.18, to: 0.42 },
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 4. Logo Oficial Pixel Art Alado Centralizado no Topo: HELL SURVIVOR
    const titleY = 145;
    if (this.textures.exists('game-title-logo')) {
      const titleLogo = this.add.image(width / 2, titleY, 'game-title-logo');
      this.menuLogo = titleLogo;
      titleLogo.setScale(1.4);
      titleLogo.setOrigin(0.5);
      titleLogo.setDepth(10);

      // Flutuação mística suave
      this.tweens.add({
        targets: titleLogo,
        y: titleY - 6,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      const fallback = this.add.text(width / 2, titleY, 'HELL SURVIVOR', {
        fontFamily: pixelFont,
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#ff2200',
        stroke: '#ffd60a',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(10);

      this.tweens.add({
        targets: fallback,
        scale: 1.03,
        duration: 2000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // 4.1. Contador de Almas Corrompidas no Topo Direito do Menu
    const soulsX = width - 150;
    const soulsY = 32;
    this.menuSoulsIcon = this.add.image(soulsX - 22, soulsY, 'item-soul').setScale(0.65).setDepth(20);
    this.menuSoulsText = this.add.text(soulsX, soulsY - 7, `${MetaProgressManager.getInstance().getSouls()} ALMAS`, {
      fontFamily: pixelFont,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#c084fc',
      stroke: '#240046',
      strokeThickness: 3
    }).setDepth(20);

    // 5. Configuração dos Itens de Menu (inclui MODO DE TESTE quando habilitado para desenvolvimento)
    this.menuItems = [
      {
        label: 'JOGAR HISTÓRIA',
        action: () => this.openChapterSelectModal()
      },
      {
        label: 'MODO INFINITO',
        action: () => this.startGame('endless')
      },
      {
        label: 'ALTAR DE BÊNÇÃOS',
        action: () => this.openBlessingsModal()
      }
    ];

    if (isDevSandboxEnabled()) {
      this.menuItems.push({
        label: 'MODO DE TESTE',
        action: () => this.startGame('sandbox')
      });
    }

    this.menuItems.push(
      {
        label: 'CONFIGURAÇÕES',
        action: () => this.openSettingsModal()
      },
      {
        label: 'SAIR',
        action: () => this.openExitModal()
      }
    );

    // 6. Construção Vertical dos Botões de Texto
    const startY = this.menuItems.length >= 6 ? 340 : this.menuItems.length >= 5 ? 360 : 380;
    const spacingY = this.menuItems.length >= 6 ? 46 : this.menuItems.length >= 5 ? 48 : 56;
    this.textObjects = [];

    this.menuItems.forEach((item, index) => {
      const itemY = startY + index * spacingY;

      const txt = this.add.text(width / 2, itemY, item.label, {
        fontFamily: pixelFont,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#d6c7b2',
        stroke: '#150508',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(15);

      // Zona interativa ampla para captura do mouse
      const hitZone = this.add.zone(width / 2, itemY, 460, 46);
      hitZone.setInteractive({ useHandCursor: true });

      hitZone.on('pointerover', () => {
        if (this.isModalOpen) return;
        if (this.selectedIndex !== index) {
          this.selectedIndex = index;
          SoundManager.getInstance().playMenuHover();
          this.updateMenuVisuals();
        }
      });

      hitZone.on('pointerdown', () => {
        if (this.isModalOpen || this.isPressing) return;
        this.selectedIndex = index;
        this.updateMenuVisuals();
        this.pressItem(index, item.action);
      });

      this.textObjects.push(txt);
    });

    // 7. Indicador Visual da Opção Selecionada (Sprite Seta à esquerda)
    this.menuArrow = this.add.image(0, 0, 'ui-menu-arrow');
    this.menuArrow.setScale(0.75);
    this.menuArrow.setOrigin(0.5);
    this.menuArrow.setDepth(16);
    this.menuUnderline = this.add.graphics().setDepth(16);

    this.updateMenuVisuals();

    // 8. Rodapé: os ícones dos botões dentro do vão escuro da barra de pedra da arte do menu.
    // A arte cobre a tela (pode sobrar fora em cima e embaixo), então a altura vem da imagem.
    const bottomBarY = this.textures.exists('menu-background')
      ? height / 2 + (MENU_ART.footerSlotY - 0.5) * Math.max(width / MENU_ART.width, height / MENU_ART.height) * MENU_ART.height
      : height - 42;

    // Ícones dos botões do aparelho em uso (setas/direcional, Enter/A/cruz, ESC/B/círculo)
    this.menuFooterHint = new InputHint(this, width / 2, bottomBarY, [
      'navigate', { text: 'ESCOLHER' },
      'confirm', { text: 'SELECIONAR' },
      'back', { text: 'VOLTAR' },
    ], { glyphHeight: 22, fontSize: 10, align: 'center' });
    this.menuFooterHint.container.setDepth(21);

    // 9. Suporte a Teclado (W/S, Cima/Baixo, Enter, Espaço, ESC)
    this.setupKeyboardInput();

    // 10. Limpeza no Desligamento da Cena (DEC-006 / Anti-Leak)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.input.keyboard) {
        this.input.keyboard.removeAllKeys(true);
        this.input.keyboard.removeAllListeners();
      }
      this.input.removeAllListeners();
      this.time.removeAllEvents();
    });
  }

  /**
   * Atualiza o estado visual das opções (laranja brilhante + glow na selecionada, sem alterar escala)
   */
  private updateMenuVisuals(): void {
    const selected = this.selectedIndex;

    this.textObjects.forEach((txt, idx) => {
      if (idx === selected) {
        // Letra laranja brilhante com sombra incandescente ao passar o mouse ou selecionar
        // Padrão único (DESIGN_SYSTEM §0.1): cor de fogo, contorno grosso, seta e traço em pixel.
        // Sem brilho borrado: degradê liso destoava da arte em pixel.
        txt.setColor(UI_FOCUS.textActive);
        txt.setStroke(UI_FOCUS.strokeActive, 5);
        txt.setShadow(0, 0, '#000000', 0, false, false);
        txt.setScale(1.0);
        this.menuUnderline?.clear();
        this.menuUnderline?.fillStyle(UI_FOCUS.outlineNum, 1);
        this.menuUnderline?.fillRect(Math.round(txt.x - txt.width / 2), Math.round(txt.y + txt.height / 2 + 1), Math.round(txt.width), 3);

        // Posiciona a Seta à esquerda do texto selecionado com flutuação arcade suave
        const halfWidth = txt.width * 0.5;
        const targetX = txt.x - halfWidth - 28;
        if (this.menuArrow) {
          this.menuArrow.setVisible(true);
          this.menuArrow.setPosition(targetX, txt.y);

          if (this.arrowTween) {
            this.arrowTween.stop();
          }
          this.arrowTween = this.tweens.add({
            targets: this.menuArrow,
            x: targetX + 6,
            duration: 380,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      } else {
        // Estado inativo: osso / pergaminho escuro
        txt.setColor(UI_FOCUS.textIdle);
        txt.setStroke(UI_FOCUS.strokeIdle, 3);
        txt.setShadow(0, 0, '#000000', 0, false, false);
        txt.setScale(1.0);
      }
    });
  }

  private setupKeyboardInput(): void {
    if (!this.input.keyboard) return;

    // Navegação para Cima
    const moveUp = () => {
      if (this.isModalOpen) { this.modalNav?.('up'); return; }
      this.selectedIndex = (this.selectedIndex - 1 + this.menuItems.length) % this.menuItems.length;
      SoundManager.getInstance().playMenuHover();
      this.updateMenuVisuals();
    };

    // Navegação para Baixo
    const moveDown = () => {
      if (this.isModalOpen) { this.modalNav?.('down'); return; }
      this.selectedIndex = (this.selectedIndex + 1) % this.menuItems.length;
      SoundManager.getInstance().playMenuHover();
      this.updateMenuVisuals();
    };

    // Confirmação
    const confirm = () => {
      if (this.isModalOpen) { this.modalNav?.('confirm'); return; }
      if (this.isPressing) return;
      this.pressItem(this.selectedIndex, this.menuItems[this.selectedIndex].action);
    };

    const moveLeft = () => { if (this.isModalOpen) this.modalNav?.('left'); };
    const moveRight = () => { if (this.isModalOpen) this.modalNav?.('right'); };
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT).on('down', moveLeft);
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A).on('down', moveLeft);
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT).on('down', moveRight);
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D).on('down', moveRight);

    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP).on('down', moveUp);
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W).on('down', moveUp);

    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN).on('down', moveDown);
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S).on('down', moveDown);

    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER).on('down', confirm);
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).on('down', confirm);

    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', () => {
      if (!this.isModalOpen) return;
      if (this.modalBack) this.modalBack();
      else this.closeModal();
    });
  }

  /**
   * Aperto da opção: o texto afunda 2 px e escurece por um instante antes da ação, o mesmo
   * retorno para mouse, toque, teclado e controle.
   */
  private pressItem(index: number, action: () => void): void {
    const txt = this.textObjects[index];
    SoundManager.getInstance().playMenuClick();
    if (!txt) {
      action();
      return;
    }
    this.isPressing = true;
    const baseY = txt.y;
    txt.setY(baseY + 2).setScale(0.96).setColor(UI_FOCUS.textIdle);
    this.menuUnderline?.setY(2);
    this.time.delayedCall(MENU_PRESS_MS, () => {
      txt.setY(baseY).setScale(1);
      this.menuUnderline?.setY(0);
      this.isPressing = false;
      this.updateMenuVisuals();
      action();
    });
  }

  /** Menu, seta, saldo e rodapé somem atrás de uma janela aberta (não vazam por baixo dela). */
  private setMenuBehindVisible(visible: boolean): void {
    this.textObjects.forEach((t) => t.setVisible(visible));
    this.menuArrow?.setVisible(visible);
    this.menuUnderline?.setVisible(visible);
    this.menuSoulsText?.setVisible(visible);
    this.menuSoulsIcon?.setVisible(visible);
    this.menuFooterHint?.container.setVisible(visible);
    this.menuLogo?.setVisible(visible);
  }

  private updateMenuSoulsDisplay(): void {
    if (this.menuSoulsText) {
      this.menuSoulsText.setText(`${MetaProgressManager.getInstance().getSouls()} ALMAS`);
    }
  }

  /**
   * Modal Interativo do Altar de Bênçãos (Loja Permanente de Meta-Progressão)
   */
  private openBlessingsModal(): void {
    if (this.isModalOpen) return;
    this.isModalOpen = true;
    this.setMenuBehindVisible(false);

    const { width, height } = this.scale;
    const pixelFont = "'Silkscreen', 'Press Start 2P', monospace";

    this.modalContainer = this.add.container(0, 0);
    this.modalContainer.setDepth(100);

    // Padrão único: véu escuro, sem painel com moldura (DESIGN_SYSTEM §0 e §0.1)
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, MODAL_THEME.backdropColor, 0.88);
    overlay.setInteractive();
    this.modalContainer.add(overlay);

    const panelW = 940;
    const panelH = 590;
    const panelX = width / 2;
    const panelY = height / 2;

    // Celular: a grade inteira cresce em volta do centro (o jogo todo é encolhido na tela pequena)
    const zz = isTouchDevice(this) ? Math.min(1.22, (height - 8) / panelH, (width - 16) / panelW) : 1;
    const zoomLayer = this.add.container(panelX * (1 - zz), panelY * (1 - zz)).setScale(zz);
    this.modalContainer.add(zoomLayer);

    zoomLayer.add(this.modalTitle(panelX, panelY - panelH / 2 + 30, 'ALTAR DE BÊNÇÃOS', 1));

    // Container dinâmico para os cards das bênçãos e saldo (permite re-renderizar em compras ou refunds)
    const contentContainer = this.add.container(0, 0);
    zoomLayer.add(contentContainer);

    // Foco para teclado e controle: 0-5 = bênçãos (grade 2x3), 6 = reembolsar, 7 = voltar.
    // Sobrevive ao re-render de compra/reembolso para o cursor não pular de lugar.
    interface FocusTarget { x: number; y: number; w: number; h: number; activate: () => void; setHover?: (h: boolean) => void }
    const REFUND = 6;
    const CLOSE = 7;
    let focusIdx = 0;
    let targets: FocusTarget[] = [];
    let focusG: Phaser.GameObjects.Graphics | undefined;
    const paintFocus = () => {
      targets.forEach((t, i) => t.setHover?.(i === focusIdx));
      const t = targets[focusIdx];
      if (!focusG || !t) return;
      focusG.clear();
      drawPixelOutline(focusG, t.x - t.w / 2 - 8, t.y - t.h / 2 - 8, t.w + 16, t.h + 16, UI_FOCUS.outlineNum, 1, 4);
    };
    const setFocus = (i: number) => {
      if (i === focusIdx) return;
      focusIdx = i;
      SoundManager.getInstance().playMenuHover();
      paintFocus();
    };
    this.modalNav = (action) => {
      if (action === 'confirm') { targets[focusIdx]?.activate(); return; }
      let next = focusIdx;
      if (focusIdx < REFUND) {
        const col = focusIdx % 2;
        const row = Math.floor(focusIdx / 2);
        if (action === 'left' || action === 'right') next = row * 2 + (1 - col);
        else if (action === 'up' && row > 0) next = focusIdx - 2;
        else if (action === 'down') next = row < 2 ? focusIdx + 2 : (col === 0 ? REFUND : CLOSE);
      } else if (action === 'left' || action === 'right') {
        next = focusIdx === REFUND ? CLOSE : REFUND;
      } else if (action === 'up') {
        next = focusIdx === REFUND ? 4 : 5;
      }
      setFocus(next);
    };

    const renderContent = () => {
      contentContainer.removeAll(true);
      targets = [];
      const meta = MetaProgressManager.getInstance();
      const currentSouls = meta.getSouls();
      const totalSpent = meta.getTotalSpentSouls();

      // Saldo de Almas Corrompidas
      const balanceY = panelY - panelH / 2 + 70;
      const balanceText = this.add.text(
        panelX + 12,
        balanceY,
        `${currentSouls} ALMAS   ·   INVESTIDO ${totalSpent}`,
        {
          fontFamily: pixelFont,
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#c084fc',
          stroke: UI_FOCUS.strokeIdle,
          strokeThickness: 4
        }
      ).setOrigin(0.5);
      contentContainer.add(balanceText);
      const soulIcon = this.add.image(balanceText.x - balanceText.width / 2 - 16, balanceY, 'item-soul').setScale(0.65);
      contentContainer.add(soulIcon);

      // Grade 2 colunas x 3 linhas
      const blessingIds: BlessingId[] = ['vitality', 'might', 'magnetism', 'agility', 'reroll', 'revival'];
      const cardW = 428;
      const cardH = 96;
      const startCardY = panelY - 110;
      const rowSpacing = 110;

      blessingIds.forEach((bId, idx) => {
        const config = BLESSINGS_CATALOG[bId];
        const curLevel = meta.getBlessingLevel(bId);
        const cost = meta.getBlessingCost(bId);
        const isMax = curLevel >= config.maxLevel;
        const canAfford = cost !== null && currentSouls >= cost;

        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cardX = col === 0 ? panelX - cardW / 2 - 12 : panelX + cardW / 2 + 12;
        const cardY = startCardY + row * rowSpacing;

        // Fundo do Card
        const cardG = this.add.graphics();
        drawPixelFrame(cardG, cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, {
          fill: UI_FOCUS.btnFillPressed, fillAlpha: 0.95,
          border: isMax ? UI_FOCUS.outline : canAfford ? UI_FOCUS.btnBorder : UI_FOCUS.btnFill,
          highlight: UI_FOCUS.btnFill, px: 4,
        });
        contentContainer.add(cardG);

        // Ícone da bênção (medalhão à esquerda); o texto anda para a direita quando ele existe
        const iconKey = `icon-blessing-${bId}`;
        const hasIcon = this.textures.exists(iconKey);
        const textLeft = cardX - cardW / 2 + (hasIcon ? 86 : 14);
        if (hasIcon) {
          const icon = this.add.image(cardX - cardW / 2 + 42, cardY, iconKey).setDisplaySize(72, 72);
          if (curLevel === 0) icon.setAlpha(0.55);
          contentContainer.add(icon);
        }

        // Nome da Bênção
        const nameTxt = this.add.text(textLeft, cardY - cardH / 2 + 10, config.name, {
          fontFamily: pixelFont,
          fontSize: '14px',
          fontStyle: 'bold',
          color: isMax ? UI_FOCUS.textActive : UI_TITLE.color,
          stroke: UI_FOCUS.strokeIdle,
          strokeThickness: 3
        });
        contentContainer.add(nameTxt);

        // Bônus descritivo
        const bonusTxt = this.add.text(cardX + cardW / 2 - 14, cardY - cardH / 2 + 11, config.statBonusPerLevel, {
          fontFamily: pixelFont,
          fontSize: '10px',
          color: '#e0aaff',
          stroke: UI_FOCUS.strokeIdle,
          strokeThickness: 2
        }).setOrigin(1, 0);
        contentContainer.add(bonusTxt);

        // Descrição detalhada
        const descTxt = this.add.text(textLeft, cardY - cardH / 2 + 30, config.description, {
          fontFamily: pixelFont,
          fontSize: '10px',
          color: UI_FOCUS.textIdle,
          wordWrap: { width: hasIcon ? 218 : 290 }
        });
        contentContainer.add(descTxt);

        // Pips de nível
        let pipsStr = '';
        for (let l = 1; l <= config.maxLevel; l++) {
          pipsStr += l <= curLevel ? '● ' : '○ ';
        }
        const pipsTxt = this.add.text(
          textLeft,
          cardY + cardH / 2 - 18,
          `NÍV ${curLevel}/${config.maxLevel}   [ ${pipsStr.trim()} ]`,
          {
            fontFamily: pixelFont,
            fontSize: '10px',
            color: isMax ? UI_FOCUS.textActive : UI_TITLE.color
          }
        );
        contentContainer.add(pipsTxt);

        // Botão de Upgrade / Status
        const btnBuyW = 100;
        const btnBuyH = 34;
        const btnBuyX = cardX + cardW / 2 - btnBuyW / 2 - 12;
        const btnBuyY = cardY + 12;

        const buy = () => {
          if (!canAfford || isMax) return;
          if (meta.upgradeBlessing(bId)) {
            SoundManager.getInstance().playLevelUp();
            this.updateMenuSoulsDisplay();
            renderContent();
          }
        };
        const target: FocusTarget = { x: cardX, y: cardY, w: cardW, h: cardH, activate: buy };
        targets[idx] = target;

        if (isMax) {
          const maxBadge = this.add.text(btnBuyX, btnBuyY, 'MAX', {
            fontFamily: pixelFont,
            fontSize: '13px',
            fontStyle: 'bold',
            color: UI_FOCUS.textActive,
            stroke: UI_FOCUS.strokeActive,
            strokeThickness: 4
          }).setOrigin(0.5);
          contentContainer.add(maxBadge);
        } else {
          // Custo em Almas
          const costRowY = cardY - 14;
          const soulSmall = this.add.image(btnBuyX - 26, costRowY, 'item-soul').setScale(0.45);
          contentContainer.add(soulSmall);

          const costTxt = this.add.text(btnBuyX - 12, costRowY - 6, `${cost}`, {
            fontFamily: pixelFont,
            fontSize: '11px',
            fontStyle: 'bold',
            color: canAfford ? '#c084fc' : '#ff5577'
          });
          contentContainer.add(costTxt);

          // Botão Evoluir
          const buyBtnG = this.add.graphics();
          const renderBuyBtn = (hover: boolean) => {
            buyBtnG.clear();
            drawPixelButton(buyBtnG, btnBuyX, btnBuyY, btnBuyW, btnBuyH, canAfford ? (hover ? 'active' : 'idle') : 'disabled');
          };
          renderBuyBtn(false);
          target.setHover = renderBuyBtn;
          contentContainer.add(buyBtnG);

          const buyLabel = this.add.text(btnBuyX, btnBuyY, 'MELHORAR', {
            fontFamily: pixelFont,
            fontSize: '11px',
            fontStyle: 'bold',
            color: canAfford ? UI_FOCUS.textIdle : UI_FOCUS.textDisabled,
            stroke: UI_FOCUS.strokeIdle,
            strokeThickness: 3
          }).setOrigin(0.5);
          contentContainer.add(buyLabel);

          if (canAfford) {
            const buyZone = this.add.zone(btnBuyX, btnBuyY, btnBuyW, btnBuyH).setInteractive({ useHandCursor: true });
            contentContainer.add(buyZone);

            buyZone.on('pointerover', () => setFocus(idx));
            buyZone.on('pointerdown', buy);
          }
        }
      });

      // Botões Inferiores
      const bottomY = panelY + panelH / 2 - 40;

      // Botão Reembolso (70%)
      const refundBtnW = 280;
      const refundBtnH = 38;
      const refundBtnX = panelX - 160;
      const hasSpent = totalSpent > 0;

      const refundBtnG = this.add.graphics();
      const renderRefundBtn = (hover: boolean) => {
        refundBtnG.clear();
        drawPixelButton(refundBtnG, refundBtnX, bottomY, refundBtnW, refundBtnH, hasSpent ? (hover ? 'active' : 'idle') : 'disabled');
      };
      renderRefundBtn(false);
      contentContainer.add(refundBtnG);
      const openRefund = () => {
        if (!hasSpent) return;
        SoundManager.getInstance().playMenuClick();
        this.openRefundConfirmationModal(renderContent);
      };
      targets[REFUND] = { x: refundBtnX, y: bottomY, w: refundBtnW, h: refundBtnH, activate: openRefund, setHover: renderRefundBtn };

      const refundLabel = this.add.text(refundBtnX, bottomY, 'REEMBOLSAR (70%)', {
        fontFamily: pixelFont,
        fontSize: '12px',
        fontStyle: 'bold',
        color: hasSpent ? UI_FOCUS.textIdle : UI_FOCUS.textDisabled,
        stroke: UI_FOCUS.strokeIdle,
        strokeThickness: 3
      }).setOrigin(0.5);
      contentContainer.add(refundLabel);

      if (hasSpent) {
        const refundZone = this.add.zone(refundBtnX, bottomY, refundBtnW, refundBtnH).setInteractive({ useHandCursor: true });
        contentContainer.add(refundZone);

        refundZone.on('pointerover', () => setFocus(REFUND));
        refundZone.on('pointerdown', openRefund);
      }

      // Botão Fechar
      const closeBtnW = 240;
      const closeBtnH = 38;
      const closeBtnX = panelX + 160;

      const closeBtnG = this.add.graphics();
      const renderCloseBtn = (hover: boolean) => {
        closeBtnG.clear();
        drawPixelButton(closeBtnG, closeBtnX, bottomY, closeBtnW, closeBtnH, hover ? 'active' : 'idle');
      };
      renderCloseBtn(false);
      contentContainer.add(closeBtnG);

      const closeLabel = this.add.text(closeBtnX, bottomY, 'VOLTAR', {
        fontFamily: pixelFont,
        fontSize: '12px',
        fontStyle: 'bold',
        color: UI_FOCUS.textIdle,
        stroke: UI_FOCUS.strokeIdle,
        strokeThickness: 3
      }).setOrigin(0.5);
      contentContainer.add(closeLabel);

      const closeZone = this.add.zone(closeBtnX, bottomY, closeBtnW, closeBtnH).setInteractive({ useHandCursor: true });
      contentContainer.add(closeZone);

      const close = () => {
        SoundManager.getInstance().playMenuClick();
        this.updateMenuSoulsDisplay();
        this.closeModal();
      };
      targets[CLOSE] = { x: closeBtnX, y: bottomY, w: closeBtnW, h: closeBtnH, activate: close, setHover: renderCloseBtn };
      closeZone.on('pointerover', () => setFocus(CLOSE));
      closeZone.on('pointerdown', close);

      focusG = this.add.graphics();
      contentContainer.add(focusG);
      paintFocus();
    };

    renderContent();
    // Botões do aparelho em uso (A compra, B volta); fora do zoom para ficar no rodapé
    this.modalContainer.add(this.modalFooterHint(panelX, height - (isTouchDevice(this) ? 14 : 28), isTouchDevice(this) ? 1.1 : 1, ['navigate', { text: 'ESCOLHER' }, 'confirm', { text: 'MELHORAR' }, 'back', { text: 'VOLTAR' }]));
  }

  private openRefundConfirmationModal(onRefundSuccess: () => void): void {
    const { width, height } = this.scale;
    const pixelFont = "'Silkscreen', 'Press Start 2P', monospace";
    const meta = MetaProgressManager.getInstance();
    const totalSpent = meta.getTotalSpentSouls();
    const refunded = Math.floor(totalSpent * 0.70);
    const lost = totalSpent - refunded;

    const confirmContainer = this.add.container(0, 0);
    confirmContainer.setDepth(150);

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.88);
    overlay.setInteractive();
    confirmContainer.add(overlay);

    const panelW = 560;
    const panelH = 320;
    const panelX = width / 2;
    const panelY = height / 2;

    const panelG = this.add.graphics();
    panelG.fillStyle(0x1a030a, 0.98);
    pixelFillRoundedRect(panelG, panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 12);
    panelG.lineStyle(3, 0xff0055, 1);
    pixelStrokeRoundedRect(panelG, panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 12);
    confirmContainer.add(panelG);

    const title = this.add.text(panelX, panelY - 105, 'SACRIFÍCIO AO ABISMO', {
      fontFamily: pixelFont,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ff0055'
    }).setOrigin(0.5);
    confirmContainer.add(title);

    const warningText = this.add.text(
      panelX,
      panelY - 20,
      `Você investiu ${totalSpent} almas no total.\n\n` +
      `O Altar restituirá 70% (+${refunded} almas).\n` +
      `Os 30% restantes (${lost} almas) serão consumidos pelo fogo infernal.\n\n` +
      `Tem certeza que deseja redefinir todas as bênçãos?`,
      {
        fontFamily: pixelFont,
        fontSize: '11px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 6
      }
    ).setOrigin(0.5);
    confirmContainer.add(warningText);

    // Botões
    const btnW = 210;
    const btnH = 38;
    const btnY = panelY + 95;
    const btn1X = panelX - btnW / 2 - 12;
    const btn2X = panelX + btnW / 2 + 12;

    // Confirmar
    const b1G = this.add.graphics();
    const renderB1 = (h: boolean) => {
      b1G.clear();
      b1G.fillStyle(h ? 0xff0055 : 0x720012, 1);
      pixelFillRoundedRect(b1G, btn1X - btnW / 2, btnY - btnH / 2, btnW, btnH, 6);
      b1G.lineStyle(1.5, h ? 0xffffff : 0xff4500, 1);
      pixelStrokeRoundedRect(b1G, btn1X - btnW / 2, btnY - btnH / 2, btnW, btnH, 6);
    };
    renderB1(false);
    confirmContainer.add(b1G);

    const b1Txt = this.add.text(btn1X, btnY, 'SIM, REEMBOLSAR', {
      fontFamily: pixelFont,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    confirmContainer.add(b1Txt);

    const z1 = this.add.zone(btn1X, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
    confirmContainer.add(z1);
    const confirmRefund = () => {
      meta.refundBlessings();
      SoundManager.getInstance().playLevelUp();
      this.updateMenuSoulsDisplay();
      confirmContainer.destroy();
      onRefundSuccess();
    };
    z1.on('pointerover', () => setChoice(0));
    z1.on('pointerdown', confirmRefund);

    // Cancelar
    const b2G = this.add.graphics();
    const renderB2 = (h: boolean) => {
      b2G.clear();
      b2G.fillStyle(h ? 0x444444 : 0x222222, 1);
      pixelFillRoundedRect(b2G, btn2X - btnW / 2, btnY - btnH / 2, btnW, btnH, 6);
      b2G.lineStyle(1.5, h ? 0xffffff : 0x888888, 1);
      pixelStrokeRoundedRect(b2G, btn2X - btnW / 2, btnY - btnH / 2, btnW, btnH, 6);
    };
    renderB2(false);
    confirmContainer.add(b2G);

    const b2Txt = this.add.text(btn2X, btnY, 'CANCELAR', {
      fontFamily: pixelFont,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    confirmContainer.add(b2Txt);

    const z2 = this.add.zone(btn2X, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
    confirmContainer.add(z2);
    const cancel = () => {
      SoundManager.getInstance().playMenuClick();
      confirmContainer.destroy();
    };
    z2.on('pointerover', () => setChoice(1));
    z2.on('pointerdown', cancel);

    // Teclado e controle: começa em CANCELAR (reembolso é destrutivo); B/ESC fecha só esta caixa
    let choice = 1;
    function setChoice(next: number): void {
      if (next === choice) return;
      choice = next;
      SoundManager.getInstance().playMenuHover();
      renderB1(choice === 0);
      renderB2(choice === 1);
    }
    renderB2(true);
    const prevNav = this.modalNav;
    const prevBack = this.modalBack;
    this.modalNav = (action) => {
      if (action === 'confirm') (choice === 0 ? confirmRefund : cancel)();
      else if (action === 'left' || action === 'right') setChoice(1 - choice);
    };
    this.modalBack = cancel;
    confirmContainer.once(Phaser.GameObjects.Events.DESTROY, () => {
      this.modalNav = prevNav;
      this.modalBack = prevBack;
    });
  }

  /**
   * Modal Interativo de Configurações de Áudio (Volume de Música e SFX)
   */
  private openSettingsModal(): void {
    if (this.isModalOpen) return;
    this.isModalOpen = true;
    this.setMenuBehindVisible(false);

    const { width, height } = this.scale;
    const z = this.modalZoom();
    const container = this.add.container(0, 0).setDepth(100);
    this.modalContainer = container;
    // Padrão único: véu escuro e conteúdo solto, sem painel (DESIGN_SYSTEM §0 e §0.1)
    container.add(this.add.rectangle(width / 2, height / 2, width, height, MODAL_THEME.backdropColor, 0.84).setInteractive());
    container.add(this.modalTitle(width / 2, height * 0.24, 'CONFIGURAÇÕES', z));

    const sound = SoundManager.getInstance();
    const step = (cur: number, dir: -1 | 1): number => Phaser.Math.Clamp(parseFloat((cur + dir * 0.05).toFixed(2)), 0, 1);
    const list = createOptionList(this, {
      x: width / 2,
      y: height * 0.44,
      zoom: z,
      rows: [
        {
          label: 'MÚSICA', barColor: UI_VOLUME.musicNum,
          getValue: () => sound.getMusicVolume(),
          onAdjust: (dir) => sound.setMusicVolume(step(sound.getMusicVolume(), dir)),
        },
        {
          label: 'EFEITOS', barColor: UI_VOLUME.sfxNum,
          getValue: () => sound.getSfxVolume(),
          onAdjust: (dir) => {
            sound.setSfxVolume(step(sound.getSfxVolume(), dir));
            sound.playEnemyHit();
          },
        },
        { label: 'VOLTAR', onConfirm: () => this.closeModal() },
      ],
    });
    container.add(list.objects);
    this.modalNav = (action) => list.nav(action);
    container.add(this.modalFooterHint(width / 2, height * 0.86, z, ['navigate', { text: 'ESCOLHER' }, 'confirm', { text: 'SELECIONAR' }, 'back', { text: 'VOLTAR' }]));
  }

  /** Celular: o jogo inteiro é encolhido para caber na tela, então as janelas crescem. */
  private modalZoom(): number {
    return isTouchDevice(this) ? 1.45 : 1;
  }

  private modalTitle(x: number, y: number, text: string, z: number): Phaser.GameObjects.Text {
    return this.add.text(x, y, text, {
      fontFamily: UI_TITLE.font,
      fontSize: `${Math.round(30 * z)}px`,
      fontStyle: 'bold',
      color: UI_TITLE.color,
      stroke: UI_TITLE.stroke,
      strokeThickness: Math.round(UI_TITLE.strokeThickness * z),
    }).setOrigin(0.5);
  }

  private modalFooterHint(x: number, y: number, z: number, parts: HintPart[]): Phaser.GameObjects.Container {
    return new InputHint(this, x, y, parts, { glyphHeight: Math.round(22 * z), fontSize: Math.round(10 * z), align: 'center' }).container;
  }

  /**
   * Confirmação ao escolher Sair: no navegador o jogo não fecha a aba sozinho.
   */
  private openExitModal(): void {
    if (this.isModalOpen) return;
    this.isModalOpen = true;
    this.setMenuBehindVisible(false);

    const { width, height } = this.scale;
    const z = this.modalZoom();
    const container = this.add.container(0, 0).setDepth(100);
    this.modalContainer = container;
    container.add(this.add.rectangle(width / 2, height / 2, width, height, MODAL_THEME.backdropColor, 0.84).setInteractive());
    container.add(this.modalTitle(width / 2, height * 0.3, 'ENCERRAR JOGO', z));
    container.add(this.add.text(width / 2, height * 0.43, 'PARA SAIR DO HELL SURVIVOR,\nFECHE ESTA ABA DO NAVEGADOR.', {
      fontFamily: FONTS.body,
      fontSize: `${Math.round(14 * z)}px`,
      color: UI_FOCUS.textIdle,
      stroke: UI_FOCUS.strokeIdle,
      strokeThickness: Math.round(4 * z),
      align: 'center',
      lineSpacing: Math.round(10 * z),
    }).setOrigin(0.5));

    const list = createOptionList(this, {
      x: width / 2,
      y: height * 0.6,
      zoom: z,
      rows: [{ label: 'VOLTAR AO MENU', onConfirm: () => this.closeModal() }],
    });
    container.add(list.objects);
    this.modalNav = (action) => list.nav(action);
    container.add(this.modalFooterHint(width / 2, height * 0.86, z, ['confirm', { text: 'SELECIONAR' }, 'back', { text: 'VOLTAR' }]));
  }
  /**
   * Escolha de capítulo do Modo História: 10 painéis lado a lado (ChapterSelectMenu).
   * Só os capítulos lançados e liberados (o anterior vencido) podem ser jogados.
   */
  private openChapterSelectModal(): void {
    if (this.isModalOpen) return;
    this.isModalOpen = true;
    this.setMenuBehindVisible(false);

    const menu = new ChapterSelectMenu(this, {
      records: MetaProgressManager.getInstance().getChapterRecords(),
      onPlay: (chapter) => {
        this.closeModal();
        this.startGame('story', chapter);
      },
      onClose: () => this.closeModal(),
    });
    this.modalContainer = menu.container;
    this.modalNav = (action) => menu.nav(action);
  }

  private closeModal(): void {
    if (this.modalContainer) {
      this.modalContainer.destroy();
      this.modalContainer = undefined;
    }
    this.modalNav = undefined;
    this.modalBack = undefined;
    this.isModalOpen = false;
    this.setMenuBehindVisible(true);
  }

  private startGame(mode: 'story' | 'endless' | 'sandbox', chapter: number = 1): void {
    SoundManager.getInstance().playMenuClick();
    // Escurece para preto (o clarão branco de antes estourava a tela no escuro e parecia erro)
    this.cameras.main.fadeOut(160, 0, 0, 0);
    this.time.delayedCall(160, () => {
      SoundManager.getInstance().stopMusic();
      if (mode === 'story') {
        // O Capítulo 1 começa pela cena de abertura; os outros pela abertura própria (se tiverem)
        if (hasChapterIntro(chapter)) {
          this.scene.start('ChapterIntroScene', { chapter });
        } else if (chapter > 1) {
          this.scene.start('GameScene', { mode: 'story', chapter });
        } else {
          this.scene.start('IntroScene');
        }
      } else {
        this.scene.start('GameScene', { mode, chapter: 1 });
      }
    });
  }

  update(): void {
    const nav = GamepadManager.getInstance().getMenuNavigation(this);
    if (!this.isModalOpen) {
      if (nav.up) {
        this.selectedIndex = (this.selectedIndex - 1 + this.menuItems.length) % this.menuItems.length;
        SoundManager.getInstance().playMenuHover();
        this.updateMenuVisuals();
      } else if (nav.down) {
        this.selectedIndex = (this.selectedIndex + 1) % this.menuItems.length;
        SoundManager.getInstance().playMenuHover();
        this.updateMenuVisuals();
      }
      if (nav.confirm) {
        SoundManager.getInstance().playMenuClick();
        this.menuItems[this.selectedIndex].action();
      }
    } else {
      if (nav.cancel) {
        if (this.modalBack) {
          this.modalBack();
        } else {
          SoundManager.getInstance().playMenuClick();
          this.closeModal();
        }
        return;
      }
      if (nav.up) this.modalNav?.('up');
      else if (nav.down) this.modalNav?.('down');
      if (nav.left) this.modalNav?.('left');
      else if (nav.right) this.modalNav?.('right');
      if (nav.confirm) this.modalNav?.('confirm');
    }
  }
}
