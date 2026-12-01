import Phaser from 'phaser';

/** Celular ou tablet de verdade (toque e sem sistema de computador). */
export function isTouchDevice(scene: Phaser.Scene): boolean {
  const d = scene.sys.game.device;
  return Boolean(d.input.touch && !d.os.desktop);
}
