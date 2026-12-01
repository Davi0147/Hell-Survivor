import Phaser from 'phaser';
import { Nixy } from '../entities/characters/Nixy';
import { BaseEnemy } from '../entities/enemies/BaseEnemy';
import type { ZombieDog } from '../entities/enemies/ZombieDog';
import { SkullSlime } from '../entities/enemies/SkullSlime';
import { BloodBat } from '../entities/enemies/BloodBat';
import { MummyEnemy, PoisonPuddle } from '../entities/enemies/MummyEnemy';
import { SuccubusBoss } from '../entities/enemies/SuccubusBoss';
import { ShylphBoss } from '../entities/enemies/ShylphBoss';
import { LynMiniBoss } from '../entities/enemies/LynMiniBoss';
import { GhoulEnemy } from '../entities/enemies/GhoulEnemy';
import { ColossusEnemy } from '../entities/enemies/ColossusEnemy';
import { EnemyArrowSystem } from '../systems/EnemyArrowSystem';
import { EncounterDirector, IEncounterContext } from '../systems/EncounterDirector';
import { AzazelBoss, AzazelPhantomClone } from '../entities/enemies/AzazelBoss';
import { SoulBoltWeapon } from '../entities/weapons/SoulBoltWeapon';
import { SoulBoltProjectile } from '../entities/weapons/SoulBoltProjectile';
import { BaseWeapon } from '../entities/weapons/BaseWeapon';
import { SoulGem, GemType } from '../entities/items/SoulGem';
import { CorruptedSoulItem } from '../entities/items/CorruptedSoulItem';
import { MetaProgressManager, isDashAllowed } from '../systems/MetaProgressManager';
import { DashWingsFx } from '../systems/DashWingsFx';
import { MapItem, MapItemType } from '../entities/items/MapItem';
import { EvolutionAltar } from '../entities/items/EvolutionAltar';
import type { BossSummonAltar } from '../entities/items/BossSummonAltar';
import type { AzazelCrystal } from '../entities/items/AzazelCrystal';
import { UltimateSystem, IUltimateContext } from '../systems/UltimateSystem';
import { DialogueLine } from '../systems/DialogueSystem';
import { SoundManager } from '../systems/SoundManager';
import { DebugSessionLogger } from '../systems/DebugSessionLogger';
import { AutoPlayTestAgent } from '../systems/AutoPlayTestAgent';
import { CAMERA_BALANCE, PERFORMANCE_LIMITS, ARENA_CONFIG, getChapterConfig, getSpawnIntervalMs, type EnemyKind } from '../config/balance';
import { IdlePressureSystem } from '../systems/IdlePressureSystem';
import { UIScene } from './UIScene';
import { GamepadManager } from '../systems/GamepadManager';
import { TestShowroomSystem } from '../systems/TestShowroomSystem';
import { MapEditorSystem } from '../systems/MapEditorSystem';
import { MapStorageManager, ChapterMapConfig } from '../config/mapData';
import { SandboxController, ISandboxContext, HordeEnemyType } from '../systems/SandboxController';
import { CombatBubbleSystem, ICombatBubbleContext, ICombatBubbleTarget } from '../systems/CombatBubbleSystem';
import { ArenaScenerySystem, ISceneryContext } from '../systems/ArenaScenerySystem';
import { CHAPTER_OPENING_DIALOGUE, getStoryRevivalDialogue } from '../config/dialogues';
import { EnemySpawnSystem, IEnemySpawnContext } from '../systems/EnemySpawnSystem';
import { PickupSpawnSystem, IPickupSpawnContext } from '../systems/PickupSpawnSystem';
import { PlayerInputSystem } from '../systems/PlayerInputSystem';
import { BossFightSystem, IBossFightContext, BossId } from '../systems/BossFightSystem';
import { RunEndSystem, IRunEndContext } from '../systems/RunEndSystem';
import { FONTS, getArenaFloorTint, ARENA_FLOOR_SCALE, ARENA_FLOOR_SCALE_DEFAULT, CHAPTER_FLOOR_TEXTURE } from '../config/theme';
import { ChapterDecorSystem } from '../systems/ChapterDecorSystem';
import { getWeaponIconInfo, type UpgradeCard } from '../systems/UpgradeCatalog';
import type { IPauseTalismanInfo, IPauseWeaponInfo } from '../ui/PauseMenu';
import { describeTalismansForPause } from '../ui/pauseTalismans';
import { CombatFeelSystem, ICombatFeelContext } from '../systems/CombatFeelSystem';
import { HordeEventSystem, IHordeEventContext } from '../systems/HordeEventSystem';
import { InfernalFurySystem } from '../systems/InfernalFurySystem';
import { TalismanSystem, type ITalismanSystemContext } from '../systems/TalismanSystem';
import { StoryArrivalSystem } from '../systems/StoryArrivalSystem';
import { SkullArrivalSystem } from '../systems/SkullArrivalSystem';
import { shouldPlayStoryArrival } from '../systems/prologueLogic';
import { pixelFillRoundedRect, pixelStrokeRoundedRect } from '../ui/pixelFrame';

/** Contexto dos talismãs: a cena expõe `scene` como ScenePlugin, então ele é montado à parte. */
function createTalismanContext(gs: GameScene): ITalismanSystemContext {
  return {
    scene: gs,
    get player() { return gs.player; },
    get enemiesGroup() { return gs.enemiesGroup; },
    get gemsGroup() { return gs.gemsGroup; },
    get gemCourier() { return gs.pickupSpawner; },
    get isGameOver() { return gs.isGameOver; },
    registerSoulBoltOverlap: (w) => gs.registerSoulBoltOverlap(w),
    grantInvulnerability: (ms) => gs.grantInvulnerability(ms),
    openTalismanReveal: (def, onCollected) => {
      const ui = gs.scene.get('UIScene') as UIScene | undefined;
      if (ui && gs.scene.isActive('UIScene')) ui.showTalismanReveal(def, gs, onCollected);
      else onCollected();
    },
  };
}

export class GameScene extends Phaser.Scene implements ISandboxContext, ICombatBubbleContext, ISceneryContext, IEnemySpawnContext, IPickupSpawnContext, IBossFightContext, IRunEndContext, ICombatFeelContext, IHordeEventContext, IUltimateContext, IEncounterContext {
  public player!: Nixy;
  /** Chegada do Capítulo I depois do corredor (porta, cão, latido). Ativa = sem combate. */
  private storyArrival?: StoryArrivalSystem;
  /** Chegada do Capítulo 3 montada na cabeça do Azazel. */
  private skullArrival?: SkullArrivalSystem;
  private floorTile!: Phaser.GameObjects.TileSprite;
  /** Escala da textura do piso atual (cada piso tem a sua). */
  private floorScale: number = ARENA_FLOOR_SCALE_DEFAULT;
  /** Kit de arte do cenário do capítulo (peças novas, manchas no chão, luzes). */
  public chapterDecor?: ChapterDecorSystem;

  // Controlador do Modo Sandbox / Testes
  public sandboxController!: SandboxController;

  // Sistema de Balões de Fala de Combate (Pacote 3 — Etapa 2)
  public combatBubbleSystem!: CombatBubbleSystem;

  // Sistema de Cenário e Limites da Arena (Pacote 3 — Etapa 3)
  public arenaScenerySystem!: ArenaScenerySystem;

  // Sistema de Spawn de Inimigos, Elites e Minichefes
  public enemySpawner!: EnemySpawnSystem;
  public pickupSpawner!: PickupSpawnSystem;

  // Lutas de chefe (altar, fases, recompensas) e fim de jogo (morte e Pacto Demoníaco)
  public bossFights!: BossFightSystem;
  private runEnd!: RunEndSystem;

  // Ritmo de combate (combo, Frenesi, críticos, impacto) e diretor de eventos de horda
  public combatFeel?: CombatFeelSystem;
  public hordeEvents?: HordeEventSystem;
  /** Flechas dos monstros (Arqueira Demônia). */
  public enemyArrows?: EnemyArrowSystem;
  /** Suprema "Ascensão Infernal" (modo de poder temporário). */
  public ultimate?: UltimateSystem;
  /** Talismãs da partida (prêmio do minichefe: pets e armas únicas). */
  public talismans?: TalismanSystem;

  /** Talismãs no chão, para o radar e a seta de borda. */
  public get talismanDrops(): readonly { x: number; y: number; active: boolean }[] {
    return this.talismans?.drops ?? [];
  }

  public dropTalismanAt(x: number, y: number): void {
    const p = this.clampToArena(x, y, 40);
    this.talismans?.dropAt(p.x, p.y);
  }

  /** Ladrão de Almas vivo, para o radar e a seta de borda. */
  public get soulThief(): { x: number; y: number; timeLeftMs: number } | undefined {
    return this.hordeEvents?.activeThief;
  }

  /** Maior sequência de abates da partida (tela de fim de jogo). */
  public get maxCombo(): number {
    return this.combatFeel?.combo.maxCombo ?? 0;
  }

  // Modo de Jogo e Campanha
  public gameMode: 'story' | 'endless' | 'sandbox' = 'story';
  public currentChapter: number = 1;

  public get sandboxGodMode(): boolean {
    return this.sandboxController?.godMode ?? (this.gameMode === 'sandbox');
  }
  public set sandboxGodMode(v: boolean) {
    if (this.sandboxController) this.sandboxController.godMode = v;
  }

  public get sandboxInfiniteUlt(): boolean {
    return this.sandboxController?.infiniteUlt ?? false;
  }
  public set sandboxInfiniteUlt(v: boolean) {
    if (this.sandboxController) this.sandboxController.infiniteUlt = v;
  }

  public get sandboxInfiniteStamina(): boolean {
    return this.sandboxController?.infiniteStamina ?? false;
  }
  public set sandboxInfiniteStamina(v: boolean) {
    if (this.sandboxController) this.sandboxController.infiniteStamina = v;
  }

  public get sandboxAutoSpawn(): boolean {
    return this.sandboxController?.autoSpawn ?? false;
  }
  public set sandboxAutoSpawn(v: boolean) {
    if (this.sandboxController) this.sandboxController.autoSpawn = v;
  }

  public get sandboxShowHitboxes(): boolean {
    return this.sandboxController?.showHitboxes ?? false;
  }
  public set sandboxShowHitboxes(v: boolean) {
    if (this.sandboxController) this.sandboxController.showHitboxes = v;
  }

  public testShowroomSystem?: TestShowroomSystem;
  public mapEditorSystem?: MapEditorSystem;
  private mapEditorLauncherButton?: Phaser.GameObjects.Container;

  public chapterPurifiedSouls: number = 0;
  public chapterTargetSouls: number = 900;
  public isBossFightActive: boolean = false;
  public bossInstance?: SuccubusBoss;
  public azazelBoss?: AzazelBoss;
  public shylphBoss?: ShylphBoss;
  public isPlayerMovementLocked: boolean = false;
  public survivalTimeMs: number = 0;
  public isChapterCompleted: boolean = false;
  public isGameOver: boolean = false;
  /** Cronograma de inimigos (História e Círculos do Infinito). */
  public encounters?: EncounterDirector;
  public isRevival: boolean = false;
  public isUpgradeSceneOpening: boolean = false;

  // Estado das lutas de chefe exposto para HUD, radar e Modo de Teste (mora no BossFightSystem)
  public get azazelCrystals(): AzazelCrystal[] {
    return this.bossFights?.crystals ?? [];
  }
  public get azazelCrystalsCaptured(): number {
    return this.bossFights?.crystalsCaptured ?? 0;
  }
  public get isAzazelPhase3HordeActive(): boolean {
    return this.bossFights?.isPhase3HordeActive ?? false;
  }
  public set isAzazelPhase3HordeActive(active: boolean) {
    if (this.bossFights) this.bossFights.isPhase3HordeActive = active;
  }
  public get hasRevivalUsed(): boolean {
    return this.runEnd?.hasRevivalUsed ?? false;
  }

  /** Pressão do Abismo (Infinito): parado, os monstros ficam mais fortes. */
  public readonly idlePressure = new IdlePressureSystem();

  /**
   * Força extra de TODOS os monstros agora: multiplica o dano que causam e divide o dano que
   * recebem (lido no contato e em BaseEnemy.takeDamage). 1 = normal.
   */
  public get enemyStrengthMultiplier(): number {
    const idle = this.gameMode === 'endless' ? this.idlePressure.multiplier : 1;
    return idle * (this.infernalFury?.strengthMultiplier ?? 1);
  }

  /** Fúria do Inferno (Infinito): sorteada no level up. */
  public infernalFury?: InfernalFurySystem;

  // Sistema de Combate e Armas
  public weapons: BaseWeapon[] = [];

  /** Armas equipadas como ícone + nível, para o menu de pausa. */
  public getPauseWeapons(): IPauseWeaponInfo[] {
    return this.weapons.map((w) => getWeaponIconInfo(w)).filter((i): i is IPauseWeaponInfo => i !== undefined);
  }
  public getPauseTalismans(): IPauseTalismanInfo[] {
    return this.talismans ? describeTalismansForPause(this.talismans.ownedIds) : [];
  }
  public soulBoltWeapon!: SoulBoltWeapon;
  public enemiesGroup!: Phaser.GameObjects.Group;
  public gemsGroup!: Phaser.GameObjects.Group;
  public soulsGroup!: Phaser.GameObjects.Group;
  public mapItemsGroup!: Phaser.GameObjects.Group;
  public altarInstance: EvolutionAltar | null = null;
  public bossSummonAltar: BossSummonAltar | null = null;
  public isHordeSpawningPaused: boolean = false;
  private spawnTimer: number = 0;
  public killCount: number = 0;
  private playerInvulnerableTimer: number = 0;
  public poisonPuddles: PoisonPuddle[] = [];

  // Elementos de Cenário e Fumaça nas Bordas (delegados ao ArenaScenerySystem)
  public get sceneryProps(): Phaser.GameObjects.GameObject[] {
    return this.arenaScenerySystem ? this.arenaScenerySystem.sceneryProps : [];
  }
  public set sceneryProps(props: Phaser.GameObjects.GameObject[]) {
    if (this.arenaScenerySystem) {
      this.arenaScenerySystem.sceneryProps = props;
    }
  }

  public get borderMistEmitter(): Phaser.GameObjects.Particles.ParticleEmitter | undefined {
    return this.arenaScenerySystem?.borderMistEmitter;
  }
  public set borderMistEmitter(emitter: Phaser.GameObjects.Particles.ParticleEmitter | undefined) {
    if (this.arenaScenerySystem) {
      this.arenaScenerySystem.borderMistEmitter = emitter;
    }
  }

  public get lastMistCheckTime(): number {
    return this.arenaScenerySystem ? this.arenaScenerySystem.lastMistCheckTime : 0;
  }
  public set lastMistCheckTime(time: number) {
    if (this.arenaScenerySystem) {
      this.arenaScenerySystem.lastMistCheckTime = time;
    }
  }

  // Teclas de controle
  private playerInput!: PlayerInputSystem;
  private keyE!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('GameScene');
  }

  init(data?: { mode?: 'story' | 'endless' | 'sandbox'; isRevival?: boolean; chapter?: number }): void {
    this.gameMode = data?.mode ?? 'story';
    this.currentChapter = data?.chapter ?? 1;
    this.isRevival = data?.isRevival ?? false;
    // Capítulo começado do zero: as mortes de antes não contam (só o "tentar de novo" soma)
    if (!this.isRevival) MetaProgressManager.getInstance().startStorySession();
    MetaProgressManager.getInstance().finalizeRunSouls();
    this.sandboxController = new SandboxController(this);

    this.chapterPurifiedSouls = 0;
    this.chapterTargetSouls = getChapterConfig(this.currentChapter).targetSouls;
    this.killCount = 0;
    this.isBossFightActive = false;
    this.isChapterCompleted = false;
    this.isGameOver = false;
    this.encounters = undefined;
    this.survivalTimeMs = 0;
    this.idlePressure.reset();
    this.bossInstance = undefined;
    this.azazelBoss = undefined;
    this.shylphBoss = undefined;
    this.isPlayerMovementLocked = false;
    this.altarInstance = null;
    this.bossSummonAltar = null;
    this.isHordeSpawningPaused = false;
    this.spawnTimer = 0;
    this.playerInvulnerableTimer = 0;
    this.poisonPuddles = [];
    this.weapons = [];
    this.combatFeel = undefined;
    this.hordeEvents = undefined;
    this.infernalFury = undefined;
    this.enemyArrows = undefined;
    this.ultimate = undefined;
    this.talismans = undefined;
    this.storyArrival = undefined;
    this.skullArrival = undefined;
    this.clearCombatSpeechBubbles();
    this.arenaScenerySystem?.destroy();
    this.arenaScenerySystem = undefined!;
    this.testShowroomSystem = undefined;
    this.mapEditorSystem = undefined;
    this.mapEditorLauncherButton = undefined;

    DebugSessionLogger.getInstance().startNewSession(this.gameMode);
  }

  create(): void {
    const { width, height } = this.scale;

    this.time.timeScale = 1;
    if (this.physics?.world) {
      this.physics.world.timeScale = 1;
      this.physics.resume();
    }
    if (this.input.keyboard) {
      this.input.keyboard.resetKeys();
    }

    SoundManager.getInstance().setScene(this);
    // Inicia a música de batalha com fade-in suave
    SoundManager.getInstance().playBattleMusic(3000, this.currentChapter);

    // Inicializa o controlador do Modo Sandbox
    if (!this.sandboxController) {
      this.sandboxController = new SandboxController(this);
    }

    // Inicializa o sistema de balões de fala de combate (Pacote 3 — Etapa 2)
    if (!this.combatBubbleSystem) {
      this.combatBubbleSystem = new CombatBubbleSystem(this);
    }

    // Inicializa o sistema de cenário e limites da arena (Pacote 3 — Etapa 3)
    if (!this.arenaScenerySystem) {
      this.arenaScenerySystem = new ArenaScenerySystem(this);
    this.enemySpawner = new EnemySpawnSystem(this, this);
    // Junto com o spawner: a primeira leva da partida já precisa respeitar o cronograma
    this.encounters = new EncounterDirector(this, this, this.enemySpawner);
    }
    this.chapterDecor = new ChapterDecorSystem(this, this.arenaScenerySystem);
    // Recriado a cada partida para zerar o relógio do Altar de Ascensão
    this.pickupSpawner = new PickupSpawnSystem(this, this);
    this.bossFights = new BossFightSystem(this, this);
    this.runEnd = new RunEndSystem(this, this);

    // 1. Chão infinito repetido (TileSprite duplicando a textura do piso ativo em proporção adequada)
    this.floorScale = ARENA_FLOOR_SCALE_DEFAULT;
    this.floorTile = this.add.tileSprite(width / 2, height / 2, width * 2, height * 2, 'floor-tile');
    this.floorTile.setOrigin(0.5);
    this.floorTile.setScrollFactor(0);
    this.floorTile.setDepth(-100);
    this.floorTile.setTileScale(this.floorScale, this.floorScale);
    // Chão escurecido para destacar monstros e heroína; a cor muda por capítulo
    this.floorTile.setTint(getArenaFloorTint('floor-tile', this.currentChapter));

    // 2. Carrega o mapa ativo do capítulo correspondente (Cap 1 ou Cap 2)
    const activeMap = MapStorageManager.getActiveMap(this.currentChapter);
    const spawnX = activeMap.playerSpawn?.x ?? 0;
    const spawnY = activeMap.playerSpawn?.y ?? 0;

    // 2. Instanciação da Nixy na posição de spawn do mapa
    this.player = new Nixy(this, spawnX, spawnY);
    this.player.dashUnlocked = isDashAllowed(this.gameMode, MetaProgressManager.getInstance().isDashUnlocked());
    // Acima de todo chefe e minichefe (Lyn 21, Rosalin/Azazel/clones 22): o sprite de um
    // chefe nunca cobre a heroína. Projéteis (25+) e raios (28) continuam por cima dela.
    this.player.setDepth(23);

    // 2.1. Animação ritual da Estrela de Respawn (Pentagrama de Invocação) nos pés de Nixy.
    // Começo do Capítulo I (vindo do corredor): ela chega por uma porta, sem o pentagrama.
    const playArrival = shouldPlayStoryArrival({ mode: this.gameMode, chapter: this.currentChapter, isRevival: this.isRevival });
    // Capítulo 3 do zero: ela chega montada na caveira do Azazel, sem o pentagrama.
    const playSkullArrival = this.gameMode === 'story' && this.currentChapter === 3 && !this.isRevival;
    if (!playArrival && !playSkullArrival) this.playRespawnStarEffect();

    // 3. Câmera travada no jogador com zoom 2x inteiro e pixels arredondados (pixel-perfect)
    this.cameras.main.startFollow(this.player, true, 1, 1);
    this.cameras.main.setZoom(CAMERA_BALANCE.gameplayZoom);
    this.cameras.main.setRoundPixels(true);

    // 3.1. Configuração dos Limites Rígidos da Arena e Câmera (6400 x 6400 px)
    this.physics.world.setBounds(ARENA_CONFIG.MIN_X, ARENA_CONFIG.MIN_Y, ARENA_CONFIG.WIDTH, ARENA_CONFIG.HEIGHT);
    this.cameras.main.setBounds(ARENA_CONFIG.MIN_X, ARENA_CONFIG.MIN_Y, ARENA_CONFIG.WIDTH, ARENA_CONFIG.HEIGHT);
    this.player.setCollideWorldBounds(true);

    // 3.2. Desenha o abismo e a bruma mística nas bordas da arena
    this.drawArenaBorders();

    // 3.3. Inicialização dos Grupos de Entidades e Itens antes de carregar o layout do mapa
    this.enemiesGroup = this.add.group({
      classType: BaseEnemy,
      runChildUpdate: false
    });

    this.gemsGroup = this.add.group({
      classType: SoulGem,
      runChildUpdate: false
    });

    this.soulsGroup = this.add.group({
      classType: CorruptedSoulItem,
      runChildUpdate: false
    });

    this.mapItemsGroup = this.add.group({
      classType: MapItem,
      runChildUpdate: false
    });

    // 3.35. Ritmo de combate e diretor de eventos (precisam do jogador e do grupo de inimigos)
    this.combatFeel = new CombatFeelSystem(this, this);
    // Asas só durante a esquiva (a própria esquiva só existe depois do Capítulo 3)
    new DashWingsFx(this, this.player);
    this.hordeEvents = new HordeEventSystem(this, this, this.enemySpawner);
    this.infernalFury = new InfernalFurySystem(this, this);
    this.enemyArrows = new EnemyArrowSystem(this, () => this.player);
    this.ultimate = new UltimateSystem(this, this);

    // 3.36. Objetos grandes do cenário bloqueiam a heroína e os monstros comuns (chefes atravessam,
    // para investidas e teleportes não travarem num pilar)
    if (this.chapterDecor) {
      this.physics.add.collider(this.player, this.chapterDecor.blockers);
      const decor = this.chapterDecor;
      this.physics.add.collider(this.enemiesGroup, decor.blockers, (enemyObj, blockerObj) => {
        decor.slideAround(enemyObj as Phaser.GameObjects.GameObject, blockerObj as Phaser.GameObjects.GameObject);
      }, (enemyObj) => {
        const enemy = enemyObj as BaseEnemy;
        return !enemy.isBoss && !(enemy instanceof AzazelPhantomClone) && decor.collidesWith(enemy);
      });
    }

    // 3.4. Instancia os Elementos de Cenário, Altar e Itens respeitando o layout do mapa ativo
    this.loadCustomMapLayout(activeMap);

    // Sincronizar o chão infinito no POST_UPDATE compensando o scroll da câmera
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, () => {
      if (this.floorTile && this.cameras.main) {
        this.floorTile.tilePositionX = Math.round(this.cameras.main.scrollX / this.floorScale);
        this.floorTile.tilePositionY = Math.round(this.cameras.main.scrollY / this.floorScale);
      }
    });

    // 4. Controles de movimento (teclado, gamepad, toque e bot [F3])
    this.playerInput = new PlayerInputSystem(this, {
      onUltimatePressed: () => {
        if (this.player.isUltimateReady && !this.isGameOver) this.triggerUltimate();
      },
      onPausePressed: () => {
        if (this.isGameOver || this.isChapterCompleted || this.scene.isActive('UpgradeScene')) return;
        const uiScene = this.scene.get('UIScene') as UIScene;
        if (uiScene) uiScene.togglePause(this);
      }
    });

    // Atalhos de teclado (Suprema e pausa)
    const keyboard = this.input.keyboard;
    if (keyboard) {
      this.keyE = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

      this.keyE.on('down', () => {
        if (this.player.isUltimateReady && !this.isGameOver) {
          this.triggerUltimate();
        }
      });

      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', () => {
        if (!this.isGameOver && !this.isChapterCompleted && !this.scene.isActive('UpgradeScene')) {
          const uiScene = this.scene.get('UIScene') as UIScene;
          if (uiScene) {
            uiScene.togglePause(this);
          }
        }
      });

      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F3).on('down', () => {
        const active = AutoPlayTestAgent.getInstance().toggle();
        const uiScene = this.scene.get('UIScene') as UIScene | undefined;
        if (uiScene) {
          uiScene.showWaveAlert(
            active ? 'BOT IA: TESTE AUTÔNOMO ATIVADO [F3]' : 'BOT IA: CONTROLE MANUAL RESTAURADO [F3]',
            2500
          );
        }
      });

      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M).on('down', () => {
        if (this.gameMode === 'sandbox' && !this.isGameOver) {
          this.mapEditorSystem?.toggle();
        }
      });
    }

    // 5. Inicialização de Armas e Armamento da Nixy
    this.weapons = [];
    this.soulBoltWeapon = new SoulBoltWeapon(this, this.player);
    this.weapons.push(this.soulBoltWeapon);

    // 5.1. Talismãs (a cena expõe `scene` como ScenePlugin, então o contexto é montado à parte)
    this.talismans = new TalismanSystem(createTalismanContext(this));

    // Escutar Level Up da heroína com Fila Segura Anti-Crash
    this.player.on('player-level-up', (level: number) => {
      this.infernalFury?.onLevelUp(level);
      this.checkAndOpenUpgradeScene();
    });

    // 6. Configuração de Colisão Projétil -> Inimigo
    this.registerSoulBoltOverlap(this.soulBoltWeapon);

    // 6.1. Configuração de Coleta de Itens do Mapa (Cálice, Ímã, Baú)
    this.physics.add.overlap(
      this.player,
      this.mapItemsGroup,
      (_playerObj, itemObj) => {
        const item = itemObj as MapItem;
        if (item.active && !this.isGameOver) {
          DebugSessionLogger.getInstance().log('ITEM', 'INFO', `Item coletado: ${item.itemType}`);
          item.collect(this.player, this);
        }
      }
    );

    // 6.2. Configuração de Coleta de Gemas de Alma (Garante 100% de absorção por contato)
    this.physics.add.overlap(
      this.player,
      this.gemsGroup,
      (_playerObj, gemObj) => {
        const gem = gemObj as SoulGem;
        if (gem.active && !this.isGameOver) {
          gem.collect(this.player);
        }
      }
    );

    // 6.3. Configuração de Coleta de Almas Corrompidas
    this.physics.add.overlap(
      this.player,
      this.soulsGroup,
      (_playerObj, soulObj) => {
        const soul = soulObj as CorruptedSoulItem;
        if (soul.active && !this.isGameOver) {
          soul.collect(this.player);
        }
      }
    );

    // 7. Configuração de Colisão Inimigo -> Nixy (Dano de contato e Knockback)
    this.physics.add.overlap(
      this.player,
      this.enemiesGroup,
      (_playerObj, enemyObj) => this.handleEnemyContact(enemyObj as BaseEnemy)
    );

    // 7.1. Inimigos sólidos (Colossus): a heroína não atravessa, nem na esquiva. A separação da
    // física acontece antes do teste de sobreposição, então o contato também é tratado aqui.
    this.physics.add.collider(
      this.player,
      this.enemiesGroup,
      (_playerObj, enemyObj) => this.handleEnemyContact(enemyObj as BaseEnemy),
      (_playerObj, enemyObj) => {
        const enemy = enemyObj as BaseEnemy;
        return enemy.isSolid && enemy.active && !enemy.isDead;
      }
    );

    // 8. Inicialização da Interface (UIScene em camada separada desacoplada do zoom da câmera)
    const ui = this.scene.get('UIScene');
    if (ui && this.scene.isActive('UIScene')) {
      ui.scene.restart();
    } else {
      this.scene.launch('UIScene');
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.POST_UPDATE);
      this.events.off(Phaser.Scenes.Events.PRE_RENDER);
      if (this.player) {
        this.player.off('player-level-up');
      }
      this.isUpgradeSceneOpening = false;
      if (this.input.keyboard) {
        this.input.keyboard.removeAllKeys(true);
        this.input.keyboard.removeAllListeners();
      }
      this.input.removeAllListeners();
      this.time.removeAllEvents();

      MetaProgressManager.getInstance().finalizeRunSouls();
      this.clearCombatSpeechBubbles();
      this.scene.stop('UIScene');
      this.sandboxController?.destroy();
      this.combatFeel?.destroy();
      this.hordeEvents?.destroy();
      this.infernalFury?.destroy();
      this.enemyArrows?.destroy();
      this.ultimate?.destroy();
      this.talismans?.destroy();
      this.storyArrival?.destroy();
      this.skullArrival?.destroy();
      this.bossFights?.destroy();
      this.combatBubbleSystem?.destroy();
      this.combatBubbleSystem = undefined!;
      this.arenaScenerySystem?.destroy();
      this.arenaScenerySystem = undefined!;
      this.testShowroomSystem?.destroy();
      this.mapEditorSystem?.destroy();
      if (this.mapEditorLauncherButton) {
        this.mapEditorLauncherButton.destroy();
        this.mapEditorLauncherButton = undefined;
      }
    });

    // Os itens iniciais de exploração são instanciados exclusivamente via loadCustomMapLayout(activeMap)

    // Spawns Iniciais de Monstros (apenas Cães Zumbis no início de História/Infinito; limpo no Sandbox)
    if (this.gameMode === 'sandbox') {
      // No Modo de Teste a arena começa limpa e pronta para os comandos do usuário
      DebugSessionLogger.getInstance().log('SANDBOX', 'INFO', 'Arena Sandbox pronta. God Mode ativo por padrão.');
      this.testShowroomSystem = new TestShowroomSystem(this);
      this.testShowroomSystem.init();

      // Inicializa o Editor de Mapas completo do Capítulo 1 / Sandbox
      this.mapEditorSystem = new MapEditorSystem(this);
      this.createMapEditorLauncherButton();
    } else if (this.gameMode === 'endless') {
      this.spawnZombieDogAt(-220, -100);
      this.spawnZombieDogAt(220, -120);
      this.spawnZombieDogAt(-160, 160);
      this.spawnZombieDogAt(180, 150);
    } else if (playArrival) {
      // Capítulo I depois do corredor: porta, cão, latido; os cães chegam no fim da cena
      this.storyArrival = new StoryArrivalSystem(this, () => this.spawnOpeningDogs());
      this.storyArrival.start();
      // A HUD nasce depois (UIScene sobe no próximo quadro): esconde assim que ela existir
      this.scene.get('UIScene').events.once(Phaser.Scenes.Events.CREATE, () => {
        if (this.storyArrival?.isActive) this.setHUDVisible(false);
      });
    } else if (playSkullArrival) {
      this.skullArrival = new SkullArrivalSystem(this, () => this.spawnOpeningDogs());
      this.skullArrival.start();
      this.scene.get('UIScene').events.once(Phaser.Scenes.Events.CREATE, () => {
        if (this.skullArrival?.isCutscene) this.setHUDVisible(false);
      });
    } else {
      // No Modo História: Inicia com o diálogo adaptado da fuga/capítulo ou com a fala de ressurreição (estilo Hades)
      this.time.delayedCall(200, () => {
        let dialogueLines: DialogueLine[];

        if (this.isRevival) {
          // Mecânica de Ressurreição Estilo Hades com Ódio Crescente a cada morte
          const deathCount = Math.max(1, MetaProgressManager.getInstance().getStoryDeathCount());
          dialogueLines = getStoryRevivalDialogue(deathCount);

          const rageIntensity = Math.min(0.032, 0.016 + deathCount * 0.002);
          this.cameras.main.flash(350 + Math.min(250, deathCount * 25), 180, 0, 70);
          this.cameras.main.shake(260 + Math.min(200, deathCount * 20), rageIntensity);
        } else if (this.currentChapter === 2) {
          dialogueLines = CHAPTER_OPENING_DIALOGUE[2];
        } else {
          // Chegada inicial logo após chutar a mesa e fugir do escritório
          dialogueLines = CHAPTER_OPENING_DIALOGUE[1];
        }

        // Os primeiros monstros surgem somente APÓS a conclusão do diálogo! (Apenas Cães na Fase 1)
        this.playDialogue(dialogueLines, () => this.spawnOpeningDogs());
      });
    }
  }

  /**
   * Congela a partida e mostra só estas cartas (sem re-rolar nem canalizar). Usada pela carta
   * que desperta o ataque no começo do Capítulo I.
   */
  public openForcedCards(cards: UpgradeCard[], title: string, hint: string, onChosen: () => void): void {
    this.physics.pause();
    this.scene.pause();
    this.scene.launch('UpgradeScene', { player: this.player, gameScene: this, forced: { cards, title, hint, onChosen } });
  }

  /** Os quatro cães que abrem a partida no Modo História, em volta da heroína. */
  private spawnOpeningDogs(): void {
    const px = this.player.x;
    const py = this.player.y;
    this.spawnZombieDogAt(px - 220, py - 100);
    this.spawnZombieDogAt(px + 220, py - 120);
    this.spawnZombieDogAt(px - 160, py + 160);
    this.spawnZombieDogAt(px + 180, py + 150);
  }

  /**
   * Abre a tela de upgrades a partir da fila segura de níveis pendentes
   */
  public checkAndOpenUpgradeScene(): void {
    if (this.isGameOver || this.isChapterCompleted) return;
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene && (uiScene.isDialogueActive() || uiScene.isChestRouletteActive())) return;
    if (!this.player || this.player.pendingLevelUps <= 0) return;
    if (this.scene.isActive('UpgradeScene') || this.isUpgradeSceneOpening) return;

    this.isUpgradeSceneOpening = true;
    this.player.pendingLevelUps--;
    DebugSessionLogger.getInstance().log('UPGRADE', 'INFO', `Nixy alcançou o Nível ${this.player.currentLevel} (Níveis na Fila: ${this.player.pendingLevelUps})`);
    this.combatFeel?.queueLevelUpNova();
    this.physics.pause();
    this.scene.pause();

    const upgradeScene = this.scene.get('UpgradeScene');
    if (upgradeScene) {
      upgradeScene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        this.isUpgradeSceneOpening = false;
      });
    }

    this.scene.launch('UpgradeScene', { player: this.player, gameScene: this });
  }

  /**
   * Dispara um diálogo na UIScene (1:1 com a tela) pausando a física da arena
   */
  public playDialogue(lines: DialogueLine[], onComplete: () => void): void {
    const uiScene = this.scene.get('UIScene') as UIScene;
    this.physics.pause();
    if (this.player?.body) {
      (this.player.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
    if (uiScene) {
      uiScene.startDialogue(lines, () => {
        if (!this.isChapterCompleted) {
          this.physics.resume();
        }
        onComplete();
      });
    } else {
      if (!this.isChapterCompleted) {
        this.physics.resume();
      }
      onComplete();
    }
  }

  update(_time: number, delta: number): void {
    // Se o Editor de Mapas estiver aberto, processa câmera livre e ignora movimentação da Nixy e combate
    if (this.mapEditorSystem?.isOpen) {
      this.mapEditorSystem.update(delta);
      return;
    }

    // Se o jogo acabou ou capítulo foi concluído ou diálogo/roleta de baú estiver ativo, congela toda a ação do jogo
    if (this.isGameOver || this.isChapterCompleted) return;
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene && (uiScene.isDialogueActive() || uiScene.isChestRouletteActive())) return;
    // Cut-in da Suprema cobrindo a tela: mundo congelado (horda, projéteis, spawns e relógios)
    if (this.ultimate?.isCutInPlaying) return;

    // Fila de escolhas de melhoria pendentes (garante que múltiplos níveis ganhos de uma vez sejam ofertados em sequência)
    if (this.player && this.player.pendingLevelUps > 0 && !this.scene.isActive('UpgradeScene') && !this.isUpgradeSceneOpening) {
      this.checkAndOpenUpgradeScene();
      return;
    }

    // Vida zerada: Pacto Demoníaco, ou fim de partida
    if (this.runEnd.checkPlayerDeath()) return;

    // Chegada do Capítulo I: na cena (porta, conversa) só ela roda. Depois (cão correndo, carta,
    // primeira morte) o jogo roda, mas armas e horda esperam as travas dela.
    if (this.skullArrival?.isCutscene) {
      this.skullArrival.update(delta);
      return;
    }
    if (this.storyArrival?.isCutscene) {
      this.storyArrival.update(delta);
      return;
    }
    this.storyArrival?.update(delta);
    const arrivalLocksSpawns = this.storyArrival?.spawnsLocked ?? false;

    if (this.sandboxInfiniteUlt) {
      this.player.ultimateCharge = this.player.maxUltimateCharge;
    }

    if (this.sandboxInfiniteStamina) {
      this.player.currentStamina = this.player.maxStamina;
      this.player.isStaminaExhausted = false;
    }

    this.survivalTimeMs += delta;

    // Pressão do Abismo: ficar plantado no Infinito fortalece a horda (travas de cena não contam;
    // capturar o Altar de Ascensão exige ficar parado, então também não conta)
    if (this.gameMode === 'endless' && !this.isPlayerMovementLocked) {
      this.idlePressure.update(delta, this.player.x, this.player.y, this.isPlayerCapturingAltar());
    }

    // 1. Controles (teclado, gamepad, toque ou bot [F3]); travas cinematográficas zeram o movimento
    const move = this.playerInput.read(delta, this.isPlayerMovementLocked);

    // 1.1. Esquiva: um toque = uma arrancada com invulnerabilidade
    if (move.isDash) this.player.tryDash(move.dx, move.dy);

    // 1.2. Combo, Frenesi e bônus de XP do momento (combo + evento de horda)
    this.combatFeel?.update(delta);
    if (!arrivalLocksSpawns) this.hordeEvents?.update(delta);
    this.infernalFury?.update(delta);
    this.enemyArrows?.update(delta);
    this.ultimate?.update(delta);
    this.player.xpGainMultiplier =
      1 + (this.combatFeel?.xpBonus ?? 0) + (this.hordeEvents?.xpBonus ?? 0) + (this.infernalFury?.xpBonus ?? 0);

    // 2. Atualizar lógica e animações da Nixy
    this.player.updateNixy(move.dx, move.dy, move.isSprint, delta);

    // 3. Atualizar tempo de imunidade
    if (this.playerInvulnerableTimer > 0) {
      this.playerInvulnerableTimer -= delta;
    }

    // 4. Atualizar Todas as Armas Ativas (a Suprema acelera o relógio delas)
    const weaponDelta = delta * this.player.weaponHasteMultiplier;
    // Começo do Capítulo I: o ataque só liga quando o jogador escolhe a carta que desperta ele
    const weaponsActive = !this.storyArrival?.weaponsLocked;
    for (const weapon of weaponsActive ? this.weapons : []) {
      const custom = weapon as BaseWeapon & { updateWeapon?: (d: number, x: number, y: number, g: Phaser.GameObjects.Group) => void };
      if (typeof custom.updateWeapon === 'function') {
        custom.updateWeapon(weaponDelta, this.player.x, this.player.y, this.enemiesGroup);
      } else {
        weapon.update(weaponDelta, this.player.x, this.player.y, this.enemiesGroup);
      }
    }

    // 4.1. Talismãs: itens no chão, pets e armas únicas
    this.talismans?.update(delta);

    // Limites de Câmera para Otimização de Renderização (Viewport Culling)
    const cam = this.cameras.main;
    const worldView = cam.worldView;
    const margin = PERFORMANCE_LIMITS.VIEWPORT_CULLING_MARGIN;
    const cLeft = worldView.x - margin;
    const cRight = worldView.right + margin;
    const cTop = worldView.y - margin;
    const cBottom = worldView.bottom + margin;

    // 5. Gemas, almas, itens de mapa e Altar de Ascensão (culling, coleta e surgimento)
    this.pickupSpawner.update(delta);

    // 5.4. Lutas de chefe: altar, cristais, reforços e exaustão
    this.bossFights.update(delta);

    // 5.5. Atualizar Poças de Veneno da Múmia no Chão (desacoplado do ciclo de vida dos inimigos)
    for (let i = this.poisonPuddles.length - 1; i >= 0; i--) {
      const p = this.poisonPuddles[i];
      if (p && p.active) {
        p.updatePuddle(delta, this.player, this.time.now);
      } else {
        this.poisonPuddles.splice(i, 1);
      }
    }

    // 6. Atualizar Inimigos Ativos (Culling + IA de Cada Espécie)
    const enemies = this.enemiesGroup.getChildren() as BaseEnemy[];
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.active) {
        if (!(e instanceof AzazelBoss) && !(e instanceof AzazelPhantomClone)) {
          const inView = e.x >= cLeft && e.x <= cRight && e.y >= cTop && e.y <= cBottom;
          e.setVisible(inView);
        }

        if (e instanceof AzazelBoss) {
          e.updateBoss(this.player, delta);
        } else if (e instanceof AzazelPhantomClone) {
          // Clones espectrais são atualizados diretamente pelo AzazelBoss pai
        } else if (e instanceof SuccubusBoss) {
          e.updateBoss(this.player, delta);
        } else if (e instanceof ShylphBoss) {
          e.updateBoss(this.player, delta);
        } else if (e instanceof LynMiniBoss) {
          e.updateBoss(this.player, delta);
        } else if (e instanceof SkullSlime) {
          e.updateSlime(this.player, delta);
        } else if (e instanceof MummyEnemy) {
          e.updateMummy(this.player, delta, this.time.now);
        } else if (e instanceof BloodBat) {
          e.updateBat(this.player.x, this.player.y, delta);
        } else {
          e.updateEnemy(this.player.x, this.player.y, delta);
        }
      }
    }

    // 6.1. Monstros que encostaram num obstáculo do cenário contornam pelo lado
    this.chapterDecor?.applyDetours(delta);

    // 7. Spawner Escalável Contínuo de Hordas
    // Se o Altar de Invocação despertou (isHordeSpawningPaused) ou a Boss está ativa, não spawna novas levas da horda
    // Cronograma de inimigos: apresentações, minichefes, formações e (Infinito) Círculos e chefe
    if (!arrivalLocksSpawns) this.encounters?.update(delta);

    if (!arrivalLocksSpawns && !this.isBossFightActive && !this.isHordeSpawningPaused && !this.encounters?.isCalm && (this.gameMode !== 'sandbox' || this.sandboxAutoSpawn)) {
      this.spawnTimer += delta;

      // Intervalo entre levas encurta com o tempo (SPAWN_PACING em balance.ts)
      const minutes = this.survivalTimeMs / 60000;
      const currentInterval = getSpawnIntervalMs(minutes, this.gameMode === 'endless') * (this.hordeEvents?.spawnIntervalMultiplier ?? 1);

      if (this.spawnTimer >= currentInterval) {
        this.spawnTimer = 0;
        this.spawnEnemyRandomPerimeter();
      }
    }

    // 7. Atualização da Bruma e Fumaça nas Bordas (quando perto dos limites da arena)
    if (_time - this.lastMistCheckTime > 160) {
      this.lastMistCheckTime = _time;
      this.updateBorderMist();
    }

    // 7.1. Cenário: profundidade dos objetos altos e o que fica fora da tela
    this.chapterDecor?.update(delta, this.player.x, this.player.y);

    // 8. Atualização da Área de Teste / Showroom de Sprites (Apenas no Modo de Teste)
    if (this.testShowroomSystem) {
      this.testShowroomSystem.update(delta);
    }

    // 9. Atualização do Editor de Mapas
    if (this.mapEditorSystem) {
      this.mapEditorSystem.update(delta);
    }
  }

  /**
   * Adiciona pontos ponderados de energia para purificação do Capítulo (Modo História).
   * Cão Zumbi: 2 pts | Alfa Elite: 6 pts | Morcego: 1 pt | Skull Slime: 8 pts
   */
  public addPurificationPoints(points: number): void {
    if (this.gameMode !== 'story' || this.isBossFightActive || this.isChapterCompleted) return;
    this.chapterPurifiedSouls += points;
    if (this.chapterPurifiedSouls >= this.chapterTargetSouls) {
      this.activateBossSummonAltar();
    }
  }

  public spawnZombieDogAt(x: number, y: number, hp?: number, speed?: number, damage?: number, isElite?: boolean, eliteScale?: number, customDrop?: GemType): ZombieDog {
    return this.enemySpawner.spawnZombieDogAt(x, y, hp, speed, damage, isElite, eliteScale, customDrop);
  }

  public spawnSkullSlimeAt(x: number, y: number): void {
    this.enemySpawner.spawnSkullSlimeAt(x, y);
  }

  public spawnBloodBatFlock(count?: number): void {
    this.enemySpawner.spawnBloodBatFlock(count);
  }

  public spawnMummyAt(x: number, y: number, hp?: number, speed?: number, damage?: number): void {
    this.enemySpawner.spawnMummyAt(x, y, hp, speed, damage);
  }

  public spawnAzazelDimensionHordeWave(strength: number = 1): void {
    this.enemySpawner.spawnAzazelDimensionHordeWave(strength);
  }

  public spawnGemAt(x: number, y: number, type: GemType): void {
    this.pickupSpawner.spawnGemAt(x, y, type);
  }

  /** Ímã de Almas: traz de volta as gemas guardadas fora da tela para serem puxadas. */
  public releaseStoredGems(): void {
    this.pickupSpawner.releaseStoredGems();
  }

  public spawnSoulItem(x: number, y: number, value: number = 1): void {
    this.pickupSpawner.spawnSoulItem(x, y, value);
  }

  /** A heroína está dentro do círculo de captura do Altar de Ascensão? */
  private isPlayerCapturingAltar(): boolean {
    const a = this.altarInstance;
    if (!a || !a.active || a.isDestroyed || a.isCompleted) return false;
    return Math.hypot(this.player.x - a.x, this.player.y - a.y) <= a.captureRadius;
  }

  /** Aviso no topo da tela (encaminha para a UIScene). */
  public showWaveAlert(message: string, durationMs: number = 2500): void {
    const ui = this.scene.get('UIScene') as UIScene | undefined;
    ui?.showWaveAlert(message, durationMs);
  }

  public spawnMapItem(x: number, y: number, type?: MapItemType): MapItem {
    return this.pickupSpawner.spawnMapItem(x, y, type);
  }

  public spawnRandomMapItem(): void {
    this.pickupSpawner.spawnRandomMapItem();
  }

  public updateAltarSpawning(delta: number): void {
    this.pickupSpawner.updateAltarSpawning(delta);
  }

  public spawnEvolutionAltar(customX?: number, customY?: number): EvolutionAltar | null {
    return this.pickupSpawner.spawnEvolutionAltar(customX, customY);
  }


  /**
   * Concede 1.5s de imunidade de segurança e afasta monstros ao sair da tela do Baú
   */
  public grantChestSafetyGrace(): void {
    this.grantInvulnerability(1500);

    // Empurrão místico suave em inimigos muito próximos para não punir a heroína
    if (this.enemiesGroup) {
      const enemies = this.enemiesGroup.getChildren() as BaseEnemy[];
      for (const e of enemies) {
        if (!e.active || e.isDead) continue;
        const dist = Math.hypot(e.x - this.player.x, e.y - this.player.y);
        if (dist <= 140) {
          const angle = Math.atan2(e.y - this.player.y, e.x - this.player.x);
          const body = e.body as Phaser.Physics.Arcade.Body;
          if (body) {
            body.setVelocity(Math.cos(angle) * 200, Math.sin(angle) * 200);
          }
        }
      }
    }
  }

  private spawnEnemyRandomPerimeter(): void {
    this.enemySpawner.spawnEnemyRandomPerimeter();
  }

  public spawnGhoulDevourer(): void {
    this.enemySpawner.spawnGhoulDevourer();
  }

  public spawnLyn(): void {
    this.enemySpawner.spawnLyn();
  }

  public spawnStatueGuardian(): void {
    this.enemySpawner.spawnStatueGuardian();
  }

  public spawnWingedEyeGroup(count: number): void {
    this.enemySpawner.spawnWingedEyeGroup(count);
  }

  public spawnColossusFormation(angle?: number, dist?: number): void {
    this.enemySpawner.spawnColossusFormation(angle, dist);
  }

  public spawnArcherAt(x: number, y: number): void {
    this.enemySpawner.spawnArcherAt(x, y);
  }

  // --- Cronograma de inimigos (EncounterDirector / EnemySpawnSystem / HordeEventSystem) ---

  public isEnemyUnlocked(kind: EnemyKind): boolean {
    // Sem cronograma (não deveria acontecer fora do Modo de Teste): só o básico
    return this.encounters?.isUnlocked(kind) ?? (this.gameMode === 'sandbox' || kind === 'dog');
  }

  /** Eventos de horda ficam quietos na calmaria pós-chefe e logo antes do chefe do Círculo. */
  public get isEncounterQuiet(): boolean {
    return this.encounters?.isEventQuiet ?? false;
  }

  public spawnEndlessBoss(scale: { hp: number; damage: number }): void {
    this.bossFights.spawnEndlessTimedBoss(scale);
  }

  public hasRoomForEnemies(count: number): boolean {
    return this.enemiesGroup.countActive() + count <= PERFORMANCE_LIMITS.MAX_ACTIVE_ENEMIES;
  }

  /** Contato de um monstro com a heroína: dano, empurrão do monstro e retorno visual. */
  private handleEnemyContact(enemy: BaseEnemy): void {
    // Quem não causa dano (Transportador) não fere; durante a esquiva nada acerta
    if (!enemy.active || enemy.isDead || enemy.damage <= 0 || this.playerInvulnerableTimer > 0 || this.player.isDashInvulnerable || this.isGameOver) return;
    this.playerInvulnerableTimer = 450; // Tempo de imunidade contra hit consecutivo
    const pushesPlayer = enemy instanceof MummyEnemy || enemy instanceof GhoulEnemy || enemy instanceof ColossusEnemy;
    if (this.sandboxGodMode) {
      DebugSessionLogger.getInstance().log('COMBAT', 'INFO', `Hit de contato bloqueado (God Mode): ${enemy.damage} dano`);
      if (pushesPlayer) enemy.onPlayerCollide(this.player);
      return;
    }
    SoundManager.getInstance().playPlayerHurt();
    this.player.takeDamage(Math.round(enemy.damage * this.enemyStrengthMultiplier));
    if (pushesPlayer) enemy.onPlayerCollide(this.player);
    DebugSessionLogger.getInstance().log('COMBAT', 'INFO', `Nixy recebeu ${enemy.damage} de dano de contato`, {
      hpRestante: Math.ceil(this.player.currentHp)
    });
    this.cameras.main.shake(120, 0.005);
    GamepadManager.getInstance().vibrate(this, 180, 0.4, 0.6);
    this.player.setTint(0xff3333);
    this.time.delayedCall(150, () => {
      if (!this.isGameOver) {
        if (this.player.isRooted) {
          this.player.setTint(0x55ff77);
        } else {
          this.player.clearTint();
        }
      }
    });
  }

  /**
   * Limita qualquer coordenada x, y dentro dos limites da Arena Gigante
   */
  public clampToArena(x: number, y: number, margin: number = ARENA_CONFIG.SPAWN_MARGIN): { x: number; y: number } {
    return {
      x: Phaser.Math.Clamp(x, ARENA_CONFIG.MIN_X + margin, ARENA_CONFIG.MAX_X - margin),
      y: Phaser.Math.Clamp(y, ARENA_CONFIG.MIN_Y + margin, ARENA_CONFIG.MAX_Y - margin)
    };
  }

  /**
   * Desenha os limites visuais da Arena com dissolução suave de fumaça (sem linhas duras)
   */
  public drawArenaBorders(): void {
    this.arenaScenerySystem?.drawArenaBorders();
  }

  /**
   * Emite baforadas de fumaça viva nas bordas visíveis apenas quando a câmera estiver próxima aos limites
   */
  public updateBorderMist(): void {
    this.arenaScenerySystem?.updateBorderMist();
  }

  public addSceneryRock(x: number, y: number, variation?: number): void {
    this.arenaScenerySystem?.addSceneryRock(x, y, variation);
  }

  public addSceneryTorch(x: number, y: number): void {
    this.arenaScenerySystem?.addSceneryTorch(x, y);
  }

  public addSceneryCrystal(x: number, y: number): void {
    this.arenaScenerySystem?.addSceneryCrystal(x, y);
  }

  public addSceneryMushroom(x: number, y: number): void {
    this.arenaScenerySystem?.addSceneryMushroom(x, y);
  }

  public addSceneryBones(x: number, y: number): void {
    this.arenaScenerySystem?.addSceneryBones(x, y);
  }

  /**
   * Instancia agrupamentos temáticos de cenário (rochas variadas, tochas com luz, cogumelos, cristais e ossos abundantes)
   */
  public spawnSceneryProps(): void {
    this.arenaScenerySystem?.spawnSceneryProps();
  }

  /**
   * Altera a textura do chão infinito (ex: 'floor-tile' = chao1.jpg ou 'floor-tile-2' = chao2.jpg)
   */
  public setArenaFloorTexture(textureKey: string): void {
    // O piso padrão dá lugar ao piso com arte própria do capítulo, quando existe
    const chapterFloor = CHAPTER_FLOOR_TEXTURE[this.currentChapter];
    if (textureKey === 'floor-tile' && chapterFloor && this.textures.exists(chapterFloor)) textureKey = chapterFloor;
    if (!this.floorTile || !this.textures.exists(textureKey)) return;
    this.floorTile.setTexture(textureKey);
    this.floorScale = ARENA_FLOOR_SCALE[textureKey] ?? ARENA_FLOOR_SCALE_DEFAULT;
    this.floorTile.setTileScale(this.floorScale, this.floorScale);
    this.floorTile.setTint(getArenaFloorTint(textureKey, this.currentChapter));
  }

  /**
   * Carrega um layout customizado de mapa (ou do editor) aplicando props, portais, itens e spawn de Nixy
   */
  public loadCustomMapLayout(config?: ChapterMapConfig): void {
    const map = config ?? MapStorageManager.getActiveMap(this.currentChapter);

    // 0. Atualiza textura do piso do mapa (chao1.jpg ou chao2.jpg)
    this.setArenaFloorTexture(map.floorTexture || 'floor-tile');

    // 1. Limpa props de cenário anteriores
    this.arenaScenerySystem?.clearSceneryPropsOnly();
    this.chapterDecor?.reset();

    // 2. Reposiciona jogador se definido
    if (this.player && map.playerSpawn) {
      this.player.setPosition(map.playerSpawn.x, map.playerSpawn.y);
      if (this.cameras.main) {
        this.cameras.main.pan(map.playerSpawn.x, map.playerSpawn.y, 300, 'Power2');
      }
    }

    // 3. Spawna ou reposiciona o Altar de Invocação (apenas se não estivermos no meio de uma luta de Boss)
    if (!this.isBossFightActive) {
      const portalX = map.bossPortal?.x ?? 1450;
      const portalY = map.bossPortal?.y ?? -1200;
      this.bossFights.spawnSummonAltar(portalX, portalY);
    } else if (this.bossSummonAltar) {
      this.bossSummonAltar.setVisible(false);
    }

    // 4. Instancia os props definidos no mapa
    const decor = this.chapterDecor;
    // Mapas especiais (ex.: 202, Dimensão Corrompida) têm o próprio visual e não usam o kit
    decor?.useChapter(map.chapter && map.chapter > 100 ? map.chapter : this.currentChapter);
    if (decor?.isActive) {
      // Kit de arte do capítulo: troca as peças antigas, monta composições e espalha detalhes
      decor.placeMapProps(map.props ?? [], (p) => this.arenaScenerySystem.placeMapProps([p]));
      decor.scatter([
        { x: map.playerSpawn?.x ?? 0, y: map.playerSpawn?.y ?? 0 },
        { x: map.bossPortal?.x ?? 1450, y: map.bossPortal?.y ?? -1200 }
      ]);
    } else if (map.props && Array.isArray(map.props)) {
      this.arenaScenerySystem.placeMapProps(map.props);
    } else {
      this.spawnSceneryProps();
    }

    // 5. Spawna itens de exploração se definidos nas zonas de item (apenas em modo História e Infinito; Sandbox começa limpo)
    if (this.mapItemsGroup && this.mapItemsGroup.children) {
      const oldItems = this.mapItemsGroup.getChildren() as MapItem[];
      for (let i = oldItems.length - 1; i >= 0; i--) {
        oldItems[i].destroy();
      }
      if (this.gameMode !== 'sandbox' && map.itemSpawners && Array.isArray(map.itemSpawners)) {
        for (const sp of map.itemSpawners) {
          // Tipo sorteado entre cálice, ímã e baú
          this.spawnMapItem(sp.x, sp.y);
        }
      }
    }
  }

  /**
   * Remove e destrói 100% de todos os props de cenário e itens de mapa da cena
   */
  public clearAllSceneryProps(): void {
    this.arenaScenerySystem?.clearAllSceneryProps();
  }

  /**
   * Altera a visibilidade de todos os elementos de cenário e altar do jogo real
   */
  public setSceneryPropsVisible(visible: boolean): void {
    this.arenaScenerySystem?.setSceneryPropsVisible(visible);
  }

  /** Cenário do kit do capítulo some (desenho e colisão) no domínio escuro do Azazel. */
  public setDecorHidden(hidden: boolean): void {
    this.chapterDecor?.setHidden(hidden);
  }

  /**
   * Altera a visibilidade do botão flutuante de abrir o Editor
   */
  public setMapEditorLauncherButtonVisible(visible: boolean): void {
    if (this.mapEditorLauncherButton) {
      this.mapEditorLauncherButton.setVisible(visible);
    }
  }

  /**
   * Cria o botão HUD de acesso rápido ao Editor de Fases no Modo Sandbox
   */
  private createMapEditorLauncherButton(): void {
    const { width } = this.scale;
    const btnContainer = this.add.container(width - 150, 45);
    btnContainer.setScrollFactor(0);
    btnContainer.setDepth(9999);

    const bg = this.add.graphics();
    bg.fillStyle(0x1e1e2e, 0.9);
    bg.lineStyle(2, 0xa855f7, 0.9);
    pixelFillRoundedRect(bg, -65, -18, 130, 36, 8);
    pixelStrokeRoundedRect(bg, -65, -18, 130, 36, 8);

    const text = this.add.text(0, 0, 'EDITOR [M]', {
      fontFamily: FONTS.body,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#e2e8f0'
    }).setOrigin(0.5);

    btnContainer.add([bg, text]);
    btnContainer.setSize(130, 36);
    // Container: a área de toque conta do canto de cima à esquerda (ver ActionKeyButton)
    btnContainer.setInteractive(new Phaser.Geom.Rectangle(0, 0, 130, 36), Phaser.Geom.Rectangle.Contains);

    btnContainer.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x3b0764, 0.95);
      bg.lineStyle(2, 0xd8b4fe, 1.0);
      pixelFillRoundedRect(bg, -65, -18, 130, 36, 8);
      pixelStrokeRoundedRect(bg, -65, -18, 130, 36, 8);
    });

    btnContainer.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x1e1e2e, 0.9);
      bg.lineStyle(2, 0xa855f7, 0.9);
      pixelFillRoundedRect(bg, -65, -18, 130, 36, 8);
      pixelStrokeRoundedRect(bg, -65, -18, 130, 36, 8);
    });

    btnContainer.on('pointerdown', () => {
      this.mapEditorSystem?.toggle();
    });

    this.mapEditorLauncherButton = btnContainer;
  }

  /**
   * Executa a animação ritual da Estrela de Respawn (Pentagrama de Invocação) nos pés de Nixy
   */
  public playRespawnStarEffect(): void {
    if (!this.player) return;

    const starX = this.player.x;
    const starY = this.player.y + 12;

    const star = this.add.sprite(starX, starY, 'respawn-star-1');
    star.setOrigin(0.5, 0.5);
    star.setDepth(15);
    star.setScale(1.2);
    star.setBlendMode(Phaser.BlendModes.ADD);

    star.play('anim-respawn-star');

    star.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.tweens.add({
        targets: star,
        scaleX: 1.3,
        scaleY: 1.3,
        alpha: { from: 0.9, to: 1 },
        duration: 500,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeInOut'
      });

      this.time.delayedCall(1000, () => {
        this.tweens.add({
          targets: star,
          alpha: 0,
          scaleX: 1.45,
          scaleY: 1.45,
          duration: 700,
          ease: 'Cubic.easeOut',
          onComplete: () => {
            star.destroy();
          }
        });
      });
    });
  }

  // ===========================================================================
  // Fachadas das lutas de chefe e do fim de jogo (lógica no BossFightSystem / RunEndSystem)
  // ===========================================================================

  public activateBossSummonAltar(): void {
    this.bossFights.activateSummonAltar();
  }

  public triggerBossEncounter(): void {
    this.bossFights.triggerEncounter();
  }

  public spawnSuccubusBoss(startBanterImmediate: boolean = true, isCinematicIntro: boolean = false): void {
    this.bossFights.spawnRosalin(startBanterImmediate, isCinematicIntro);
  }

  public triggerAzazelEncounterFromAltar(): void {
    this.bossFights.startAzazelEncounter();
  }

  public spawnAzazelBoss(isCinematicIntro: boolean = false): void {
    this.bossFights.spawnAzazel(isCinematicIntro);
  }

  public clearAzazelCrystals(): void {
    this.bossFights?.clearCrystals();
  }

  public getActiveBossId(): BossId | undefined {
    return this.bossFights.getActiveBossId();
  }

  public notifyPlayerDeath(): void {
    this.ultimate?.finish(false);
    this.bossFights.onPlayerDeath();
  }

  /** A heroína está na imunidade curta depois de levar um golpe (contato ou chefe). */
  public get isPlayerInvulnerable(): boolean {
    return this.playerInvulnerableTimer > 0;
  }

  /** Deixa o jogador intocável por contato durante `ms` (nunca encurta uma imunidade maior). */
  public grantInvulnerability(ms: number): void {
    this.playerInvulnerableTimer = Math.max(this.playerInvulnerableTimer, ms);
  }

  /**
   * Dispara a Habilidade Suprema (Ultimate: Eternal Despair)
   */
  public triggerUltimate(): void {
    if (!this.player.isUltimateReady || this.player.isUltimateActive) return;
    if (this.storyArrival?.isActive) return;
    SoundManager.getInstance().playUltimateCast();
    GamepadManager.getInstance().vibrate(this, 350, 0.7, 1.0);
    this.ultimate?.activate();
  }

  // ==========================================
  // Fachadas do Sistema de Balões de Fala de Combate (Pacote 3 — Etapa 2)
  // ==========================================
  public startBossCombatBanter(): void {
    this.combatBubbleSystem?.startBossCombatBanter();
  }

  public showCombatSpeechBubble(
    target: ICombatBubbleTarget,
    text: string,
    durationMs: number,
    isNixy: boolean = true
  ): void {
    this.combatBubbleSystem?.showCombatSpeechBubble(target, text, durationMs, isNixy);
  }

  public clearCombatSpeechBubbles(): void {
    this.combatBubbleSystem?.clearCombatSpeechBubbles();
  }

  public registerPoisonPuddle(puddle: PoisonPuddle): void {
    this.poisonPuddles.push(puddle);
  }

  public clearAllPoisonPuddles(): void {
    for (const p of this.poisonPuddles) {
      if (p && p.active) {
        this.tweens.add({
          targets: p,
          alpha: 0,
          scale: 0.1,
          duration: 280,
          ease: 'Power2',
          onComplete: () => p.destroy()
        });
      }
    }
    this.poisonPuddles = [];
  }

  // ===========================================================================
  // MÉTODOS DO MODO DE TESTE (SANDBOX & DEBUG)
  // ===========================================================================

  public registerSoulBoltOverlap(weapon: SoulBoltWeapon): void {
    this.physics.add.overlap(
      weapon.projectilesGroup,
      this.enemiesGroup,
      (projObj, enemyObj) => {
        const proj = projObj as SoulBoltProjectile;
        const enemy = enemyObj as BaseEnemy;
        if (proj.active && enemy.active && !enemy.isDead) {
          SoundManager.getInstance().playEnemyHit();
          proj.onHit(enemy);
          this.player.triggerLifeSteal(1);
        }
      }
    );
  }

  public setHUDVisible(visible: boolean): void {
    const uiScene = this.scene.get('UIScene') as UIScene;
    if (uiScene) {
      uiScene.setHUDVisible(visible);
    }
  }

  public setCameraZoom(zoom: number, duration: number = 600): void {
    this.tweens.add({
      targets: this.cameras.main,
      zoom,
      duration,
      ease: 'Cubic.easeOut'
    });
  }

  // ===========================================================================
  // Fachadas do Modo Sandbox (Pacote 3 — Etapa 1)
  // Delegam 100% da lógica e estado ao SandboxController desacoplado
  // ===========================================================================

  public sandboxSpawnHorde(type: HordeEnemyType, count: number = 1): void {
    this.sandboxController.spawnHorde(type, count);
  }

  public sandboxSpawnBoss(withIntroDialogue: boolean): void {
    this.sandboxController.spawnBoss(withIntroDialogue);
  }

  public sandboxSpawnAzazel(withIntroDialogue: boolean): void {
    this.sandboxController.spawnAzazel(withIntroDialogue);
  }

  public sandboxSpawnShylph(): void {
    this.sandboxController.spawnShylph();
  }

  public sandboxForceShylphPhase(phase: 'seraph' | 'final'): void {
    this.sandboxController.forceShylphPhase(phase);
  }

  /** Coloca a Shylph (Capítulo 3) em campo pelo sistema de lutas de chefe. */
  public spawnShylphBoss(): void {
    this.bossFights.spawnShylph();
  }

  public sandboxForceAzazelPhase2(): void {
    this.sandboxController.forceAzazelPhase2();
  }

  public sandboxForceAzazelPhase3(): void {
    this.sandboxController.forceAzazelPhase3();
  }

  public sandboxRemoveBoss(restoreBattleMusic: boolean = true): void {
    this.sandboxController.removeBoss(restoreBattleMusic);
  }

  public sandboxClearEnemies(withDrops: boolean): number {
    return this.sandboxController.clearEnemies(withDrops);
  }

  public sandboxRemoveWeapon(weaponClass: abstract new (...args: never[]) => unknown): void {
    this.sandboxController.removeWeapon(weaponClass);
  }

  public sandboxSpawnGemShower(count: number = 20): void {
    this.sandboxController.spawnGemShower(count);
  }

  public sandboxSpawnFarGemCluster(): void {
    this.sandboxController.spawnFarGemCluster();
  }

  public sandboxClearItemsAndGems(): void {
    this.sandboxController.clearItemsAndGems();
    this.pickupSpawner.clearStoredGems();
  }
}

