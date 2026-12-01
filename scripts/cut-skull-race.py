"""Corrida na caveira (transição Capítulo 2 -> 3): recorta a arte do dono para o jogo.

Fonte: art-source/novos/capitulo3-corrida/ (JPGs grandes, fundo verde ou roxo).
Saída: public/assets/sprites/skull-race/

- Caveiras (boca aberta / fechada) e pedra: pixel art com bloco de ~16,7 px na imagem. Cada
  bloco vira 1 px (cor mediana do miolo), então o sprite sai no tamanho nativo e o jogo amplia.
  As duas caveiras usam o mesmo recorte para não pular ao trocar de quadro.
- Fundo: a imagem repete a cada 1000 px; sai uma faixa que emenda sem costura.
- Título: fundo roxo removido, alta resolução (como o da travessia).

Rodar: python -I scripts/cut-skull-race.py
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from spritecut import drop_specks  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'art-source' / 'novos' / 'capitulo3-corrida'
OUT = ROOT / 'public' / 'assets' / 'sprites' / 'skull-race'
PITCH = 2000 / 120  # bloco da pixel art na imagem
BG_PERIOD = 1000


def green_mask(im: np.ndarray) -> np.ndarray:
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    return drop_specks(~((g - np.maximum(r, b) > 50) & (g > 100)))


def grid_phase(mask: np.ndarray, axis: int) -> float:
    """Onde começa a grade de blocos: bordas da máscara se alinham num mesmo resto."""
    d = np.abs(np.diff(mask.astype(int), axis=axis))
    pos = np.nonzero(d)[axis] + 1
    best, best_score = 0.0, -1.0
    for ph in np.arange(0, PITCH, 0.25):
        rem = (pos - ph) % PITCH
        score = np.mean(np.minimum(rem, PITCH - rem) < 1.5)
        if score > best_score:
            best, best_score = ph, score
    return best


def sample(im: np.ndarray, mask: np.ndarray, box: tuple[int, int, int, int], ph: tuple[float, float]) -> Image.Image:
    """Um pixel por bloco: cor mediana do miolo; visível se a maior parte do bloco é arte."""
    x0, y0, x1, y1 = box
    gx0 = int(np.floor((x0 - ph[0]) / PITCH))
    gy0 = int(np.floor((y0 - ph[1]) / PITCH))
    gx1 = int(np.ceil((x1 - ph[0]) / PITCH))
    gy1 = int(np.ceil((y1 - ph[1]) / PITCH))
    out = np.zeros((gy1 - gy0, gx1 - gx0, 4), dtype=np.uint8)
    H, W = mask.shape
    for j in range(gy1 - gy0):
        for i in range(gx1 - gx0):
            cx = ph[0] + (gx0 + i + 0.5) * PITCH
            cy = ph[1] + (gy0 + j + 0.5) * PITCH
            a, b = int(cx - 4), int(cx + 5)
            c, d = int(cy - 4), int(cy + 5)
            if a < 0 or c < 0 or b > W or d > H:
                continue
            m = mask[c:d, a:b]
            if m.mean() < 0.5:
                continue
            px = im[c:d, a:b][m]
            out[j, i, :3] = np.median(px, axis=0)
            out[j, i, 3] = 255
    return Image.fromarray(out, 'RGBA')


def bbox(mask: np.ndarray) -> tuple[int, int, int, int]:
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def load(name: str) -> np.ndarray:
    return np.array(Image.open(SRC / name).convert('RGB')).astype(int)


def cut_skulls() -> None:
    names = {'open': 'caveira-boca-aberta.jpg', 'closed': 'caveira-boca-fechada.jpg'}
    ims = {k: load(v) for k, v in names.items()}
    masks = {k: green_mask(v) for k, v in ims.items()}
    union = masks['open'] | masks['closed']
    ph = (grid_phase(union, 1), grid_phase(union, 0))
    box = bbox(union)
    for k in names:
        img = sample(ims[k], masks[k], box, ph)
        img.save(OUT / f'skull-{k}.png', optimize=True)
        print(f'skull-{k}.png', img.size)


def cut_rock() -> None:
    im = load('pedra.jpg')
    mask = green_mask(im)
    ph = (grid_phase(mask, 1), grid_phase(mask, 0))
    img = sample(im, mask, bbox(mask), ph)
    img.save(OUT / 'rock.png', optimize=True)
    print('rock.png', img.size)


def cut_background() -> None:
    img = Image.open(SRC / 'fundo.jpg').convert('RGB').crop((0, 0, BG_PERIOD, 1116))
    # Metade do tamanho: a arte tem blocos grandes e o celular agradece a memória de vídeo
    img = img.resize((BG_PERIOD // 2, 558), Image.LANCZOS)
    img.save(OUT / 'background.jpg', quality=88)
    print('background.jpg', img.size)


def cut_title() -> None:
    im = load('titulo-fundo-roxo.jpg')
    bg = np.median(im[:30, :30].reshape(-1, 3), axis=0)
    dist = np.sqrt(((im - bg) ** 2).sum(axis=2))
    mask = drop_specks(dist > 70)
    x0, y0, x1, y1 = bbox(mask)
    rgba = np.dstack([im, np.where(mask, 255, 0)]).astype(np.uint8)[y0:y1, x0:x1]
    img = Image.fromarray(rgba, 'RGBA')
    w = 1100
    img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    arr = np.array(img)
    arr[..., 3] = np.where(arr[..., 3] >= 128, 255, 0)
    img = Image.fromarray(arr, 'RGBA').quantize(64, method=Image.Quantize.FASTOCTREE)
    img.save(OUT / 'title.png', optimize=True)
    print('title.png', img.size)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    cut_skulls()
    cut_rock()
    cut_background()
    cut_title()
