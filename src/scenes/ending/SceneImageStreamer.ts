import Phaser from 'phaser';

/**
 * Carrega as imagens grandes de uma cinemática aos poucos, algumas à frente da que está na
 * tela, e solta da memória de vídeo as que já ficaram para trás. Assim uma cena com 19 fotos
 * em tela cheia ocupa só umas 6 de cada vez (o iPhone fecha a aba quando a memória estoura).
 */
export class SceneImageStreamer {
  private readonly queued = new Set<number>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly keyOf: (n: number) => string,
    private readonly urlOf: (n: number) => string,
    private readonly total: number,
    private readonly ahead: number = 4
  ) {}

  /**
   * Põe na fila do carregador as imagens `from` até `from + ahead` que ainda não existem.
   * `start = false` no `preload` da cena (lá o próprio Phaser dispara o carregador).
   */
  public queueFrom(from: number, start: boolean = true): void {
    const loader = this.scene.load;
    let added = false;
    for (let n = Math.max(1, from); n <= Math.min(this.total, from + this.ahead); n++) {
      if (this.queued.has(n) || this.scene.textures.exists(this.keyOf(n))) continue;
      this.queued.add(n);
      loader.image(this.keyOf(n), this.urlOf(n));
      added = true;
    }
    if (added && start && !loader.isLoading()) loader.start();
  }

  /** Chama `cb` quando a imagem `n` estiver pronta (já pede as próximas). */
  public whenReady(n: number, cb: () => void): void {
    this.queueFrom(n);
    const key = this.keyOf(n);
    if (this.scene.textures.exists(key)) {
      cb();
      return;
    }
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      this.scene.load.off(`filecomplete-image-${key}`, finish);
      this.scene.load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, onError);
      cb();
    };
    // Arquivo faltando não pode travar a cena: segue sem a imagem
    const onError = (file: Phaser.Loader.File): void => {
      if (file.key === key) finish();
    };
    this.scene.load.once(`filecomplete-image-${key}`, finish);
    this.scene.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, onError);
  }

  /**
   * Solta as imagens antes de `n`, menos as de `inUse` (ainda na tela, por exemplo sumindo no
   * crossfade; ao pular a cena, a que está saindo pode ser bem anterior a `n - 1`).
   */
  public releaseBefore(n: number, inUse: ReadonlySet<string> = new Set()): void {
    for (let i = 1; i < n; i++) {
      const key = this.keyOf(i);
      if (inUse.has(key)) continue;
      if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    }
  }

  /** Solta tudo (fim da cena). */
  public releaseAll(): void {
    for (let i = 1; i <= this.total; i++) {
      const key = this.keyOf(i);
      if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    }
    this.queued.clear();
  }
}
