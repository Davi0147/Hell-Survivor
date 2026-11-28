"""Monta os sprites da Nixy (PixelLab, 128 px) no formato que o jogo carrega.

Uso: python scripts/pack-nixy.py <pasta_fonte> public/assets/sprites/nixy128
Fonte (art-source/novos/nixy-128/):
  idle/<south|east|north>.png          pose parada de cada direção
  walk/<south|east|north>/frame_*.png  andar
  run/<south|east|north>/frame_*.png   correr
Saída: idle/<dir>.png, walk/<dir>/<i>.png, run/<dir>/<i>.png para south, east, north e west
(west = east espelhado). Todos os quadros com o MESMO tamanho: as poses e animações vêm em
telas de tamanhos diferentes, então tudo é centralizado numa tela só e recortado na mesma caixa,
simétrica no meio (espelhar não desloca a personagem). Imprime o tamanho final do quadro.
Não redesenha nada: só alinha, recorta e espelha.
"""
import glob
import os
import sys
from PIL import Image, ImageOps

src, out = sys.argv[1], sys.argv[2]
DIRS = ('south', 'east', 'north')
ANIMS = ('walk', 'run')

frames: dict[tuple[str, str], list[Image.Image]] = {}
for d in DIRS:
    frames[('idle', d)] = [Image.open(os.path.join(src, 'idle', f'{d}.png')).convert('RGBA')]
    for a in ANIMS:
        paths = sorted(glob.glob(os.path.join(src, a, d, 'frame_*.png')))
        if not paths:
            sys.exit(f'faltam quadros de {a}/{d}')
        frames[(a, d)] = [Image.open(p).convert('RGBA') for p in paths]

# Tela comum: a maior de todas; cada imagem vai centralizada nela
W = max(im.width for fs in frames.values() for im in fs)
H = max(im.height for fs in frames.values() for im in fs)


def centered(im: Image.Image) -> Image.Image:
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    return canvas


frames = {k: [centered(im) for im in fs] for k, fs in frames.items()}

# Caixa comum, simétrica na horizontal (para o oeste espelhado continuar alinhado)
boxes = [im.getbbox() for fs in frames.values() for im in fs if im.getbbox()]
x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
half = max(W // 2 - x0, x1 - W // 2)
box = (W // 2 - half, y0, W // 2 + half, y1)


def save(im: Image.Image, path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.crop(box).save(path)


for (kind, d), fs in frames.items():
    for i, im in enumerate(fs):
        for dd, img in ((d, im), ('west', ImageOps.mirror(im))) if d == 'east' else ((d, im),):
            path = os.path.join(out, 'idle', f'{dd}.png') if kind == 'idle' else os.path.join(out, kind, dd, f'{i}.png')
            save(img, path)

print(f'quadro {box[2] - box[0]}x{box[3] - box[1]}; walk {len(frames[("walk", "south")])}, run {len(frames[("run", "south")])}')
