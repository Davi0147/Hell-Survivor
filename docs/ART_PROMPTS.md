# Prompts de Arte — Hell Survivor

Prompts prontos para colar num gerador de imagens (o estilo atual do jogo combina com geradores de pixel art como o PixelLab; também funcionam em Midjourney, DALL·E, Leonardo e similares). Os prompts estão em inglês porque os geradores entendem melhor.

## Como usar

1. Cole o **bloco de estilo** abaixo no começo de todo prompt. Ele é o que mantém tudo com a mesma cara.
2. Gere, escolha a melhor versão e salve em `art-source/novos/` com o **nome de arquivo indicado** em cada item.
3. Me avise que os arquivos estão lá. Eu recorto, ajusto o tamanho, coloco no jogo e registro na galeria de sprites.

Se o gerador não fizer fundo transparente, peça fundo liso magenta (`#ff00ff`) que eu removo.

### Bloco de estilo (cole sempre)

```text
16-bit pixel art, dark gothic baroque fantasy, hell and catacombs theme, hand-placed pixels,
crisp hard edges, no anti-aliasing, no blur, no gradients banding, limited palette of
crimson red (#ff0055), ember orange, deep violet (#9b5de5), antique gold (#f3d17a) and
near-black purple shadows, strong dark outline, high contrast, dramatic rim light,
top-down 3/4 view game asset, transparent background, centered, no text, no watermark
```

### Tamanhos usados no jogo

| Tipo | Tamanho por quadro |
|---|---|
| Ícone de item, arma, projétil | 40x40 (gere em 64x64 ou maior, eu reduzo) |
| Ícone de interface / bênção | 64x64 |
| Inimigo comum | 64x64 a 80x80 |
| Chefe | 92x92 a 112x112 |
| Efeito de ataque pequeno | 64x64 por quadro |
| Efeito de área grande | 128x128 ou 192x192 por quadro |
| Retrato de diálogo | 200x200 (ou maior, mesma proporção) |
| Moldura de carta | 240x400 (unidade 120x200, gere 5x maior) |

Para **animações**, peça sempre uma *sprite sheet* horizontal: todos os quadros lado a lado, mesmo tamanho, mesma posição do centro. Exemplo: `horizontal sprite sheet, 8 frames, each frame 64x64, evenly spaced, consistent center`.

---

## 1. Ícones das armas (aparecem nas cartas de upgrade e no HUD)

Formato: 64x64, um objeto só, centralizado. Acrescente ao fim de cada prompt: `single game icon, 64x64, object fills 80% of the frame`.

| Arquivo | Prompt |
|---|---|
| `icon-weapon-soulbolt.png` | `a floating violet soul flame bolt with a pale skull-shaped core and a trailing wisp tail, glowing magenta edges` |
| `icon-weapon-soulbolt-evo.png` | `an apocalyptic lightning bolt made of screaming souls, white-hot core, violet and gold arcs, tiny skulls in the energy` |
| `icon-weapon-scythes.png` | `two crossed curved void scythes with obsidian blades and violet glowing edges, bone handles wrapped in dark cloth` |
| `icon-weapon-scythes-evo.png` | `a giant reaper scythe with a blade made of starless void, purple event-horizon glow, gold baroque filigree on the shaft` |
| `icon-weapon-hellfire.png` | `a ring of crimson and orange hellfire flames around a dark empty center, embers rising` |
| `icon-weapon-hellfire-evo.png` | `an abyssal supernova, collapsing black sun with a blinding crimson-white corona and violet flares` |
| `icon-weapon-daggers.png` | `three ornate blood-red ritual daggers fanned out, dripping blood, gold crossguards, ruby pommels` |
| `icon-weapon-daggers-evo.png` | `a storm of a dozen crimson blades raining downward in formation, blood mist, gold glints` |
| `icon-weapon-chains.png` | `black iron abyssal chains with hooked spikes coiled in a spiral, faint violet glow between links` |
| `icon-weapon-chains-evo.png` | `a cage of colossal chains forming a prison sphere, a padlock shaped like a demon skull, violet lightning` |
| `icon-weapon-meteor.png` | `a burning infernal meteor falling diagonally, molten cracks, long fire tail, smoke` |
| `icon-weapon-meteor-evo.png` | `a cataclysm of several meteors falling from a red starry sky, shockwave ring at the bottom, gold and crimson` |
| `icon-ultimate.png` | `a demonic judgment sigil, inverted pentagram inside a baroque gold ring, crimson energy exploding outward` |

## 2. Ícones das bênçãos (Altar de Bênçãos do menu)

Formato: 64x64. Acrescente: `single game icon, 64x64, framed inside a thin antique gold baroque ring`.

| Arquivo | Bênção | Prompt |
|---|---|---|
| `icon-blessing-vitality.png` | Vitalidade Abissal | `an anatomical demon heart wrapped in thorny black vines, glowing crimson, one drop of blood` |
| `icon-blessing-might.png` | Fúria Sombria | `a clawed demon gauntlet clenched into a fist, wreathed in dark red aura and sparks` |
| `icon-blessing-magnetism.png` | Atração Etérea | `a spectral violet hand pulling small glowing soul gems toward its palm, swirling trails` |
| `icon-blessing-agility.png` | Passo Fantasma | `a winged boot made of ghostly mist with a magenta afterimage trail behind it` |
| `icon-blessing-reroll.png` | Sorte do Destino | `two bone dice with glowing gold pips tumbling, tarot card corner behind them` |
| `icon-blessing-revival.png` | Pacto Demoníaco | `a burning contract scroll signed in blood with a phoenix-like flame rising from it, gold seal` |

## 3. Ícones de interface (HUD e menus)

Formato: 32x32 ou 64x64, traço bem legível em tamanho pequeno. Acrescente: `tiny UI icon, readable silhouette at 32x32, flat dark background removed`.

| Arquivo | Prompt |
|---|---|
| `ui-icon-kills.png` | `a small horned demon skull, crimson, front view` |
| `ui-icon-souls.png` | `a small blue-violet corrupted soul flame with a tiny face` |
| `ui-icon-timer.png` | `a gothic hourglass with red sand, gold frame` |
| `ui-icon-level.png` | `an upward gold arrow with small bat wings` |
| `ui-icon-reroll.png` | `two curved arrows forming a circle around a bone die` |
| `ui-icon-skip.png` | `a double chevron arrow carved in stone with a green healing glow` |
| `ui-icon-settings.png` | `a rusty iron gear with a ruby in the center` |
| `ui-icon-sound-on.png` / `ui-icon-sound-off.png` | `a small gothic bell ringing with sound waves` / `the same bell, cracked and crossed out in red` |
| `ui-icon-chapter-lock.png` | `a heavy iron padlock with a demon face keyhole` |

## 4. Efeitos de ataque das armas (substituem os efeitos desenhados por código)

Formato: sprite sheet horizontal, fundo transparente. Acrescente ao fim: `horizontal sprite sheet, N frames, each frame WxH, evenly spaced, consistent center, animation reads left to right` (troque N, W e H pelos valores da tabela).

| Arquivo | Quadros | Prompt |
|---|---|---|
| `fx-soulbolt-projectile.png` | 6 de 48x48 | `a violet soul flame projectile flying to the right, flickering skull core, wispy tail, looping flight animation` |
| `fx-soulbolt-hit.png` | 6 de 64x64 | `a violet soul burst impact, expanding ring and scattering wisps that fade out` |
| `fx-apocalypse-ray.png` | 8 de 192x48 | `a horizontal apocalyptic energy beam, white core, violet and gold lightning edges, charging then firing then fading` |
| `fx-scythe-spin.png` | 8 de 64x64 | `a void scythe spinning 360 degrees around its center, obsidian blade with violet motion trail, seamless loop` |
| `fx-hellfire-aura.png` | 8 de 192x192 | `a circular ring of hellfire seen from above, flames licking outward, empty transparent center, seamless loop` |
| `fx-supernova.png` | 10 de 192x192 | `an abyssal supernova explosion seen from above, black core collapsing then a crimson-white shockwave expanding and dissipating` |
| `fx-dagger-trail.png` | 4 de 48x48 | `a blood-red ritual dagger flying to the right with a crimson slash trail, slight flicker` |
| `fx-blade-rain.png` | 8 de 96x128 | `crimson daggers falling from above and stabbing the ground, blood splash on impact, then fading` |
| `fx-chain-link.png` | 1 de 32x16 | `a single black iron chain link segment with violet glow, horizontal, tileable left to right` |
| `fx-chain-bind.png` | 8 de 96x96 | `abyssal chains erupting from a dark portal on the ground and wrapping tight around an empty center, then snapping` |
| `fx-meteor-fall.png` | 6 de 64x96 | `an infernal meteor falling straight down with a long fire tail, rotating rock, looping` |
| `fx-meteor-impact.png` | 10 de 192x192 | `a meteor impact seen from above, fire explosion, expanding shockwave ring, molten crater cracks, smoke fading` |
| `fx-meteor-warning.png` | 4 de 128x128 | `a glowing red circular rune target on the ground, pulsing, baroque demonic glyphs around the edge, seamless loop` |
| `fx-ultimate-judgment.png` | 12 de 256x256 | `a massive crimson demonic explosion seen from above, pentagram sigil flash, pillars of red light, shockwave, embers fading` |

## 5. Efeitos gerais (inimigos, coleta, subir de nível)

| Arquivo | Quadros | Prompt |
|---|---|---|
| `fx-enemy-death.png` | 8 de 64x64 | `a small demon dissolving into dark smoke and red embers, soul wisp escaping upward` |
| `fx-hit-spark.png` | 5 de 32x32 | `a sharp white and crimson impact spark, star-shaped, quick flash` |
| `fx-level-up.png` | 10 de 128x128 | `a pillar of gold and violet light rising from a rune circle on the ground, sparkles, then fading` |
| `fx-gem-pickup.png` | 5 de 32x32 | `a small sparkle burst of green and gold glitter` |
| `fx-heal.png` | 8 de 64x64 | `rising green and crimson healing motes with small crosses, soft glow` |
| `fx-poison-pool.png` | 6 de 96x96 | `a bubbling toxic green slime puddle seen from above, bubbles popping, seamless loop` |
| `fx-sprint-dust.png` | 5 de 32x32 | `a small puff of dark dust and magenta sparks kicked up from the ground` |
| `fx-revive.png` | 12 de 128x128 | `a phoenix-like burst of crimson fire wings opening from ashes, gold sparks` |

## 6. Chefes — animações únicas de ataque

Mantenha o personagem igual ao sprite atual; envie o sprite existente como imagem de referência se o gerador permitir. Formato: 8 direções quando possível, senão as 4 principais (`south, east, north, west`).

### Imperatriz Rosalin (Succubus) — quadros de 92x92

| Arquivo | Quadros | Prompt |
|---|---|---|
| `rosalin-dash-windup.png` | 6 | `a red-haired succubus empress in a black and crimson dress, crouching and spreading her bat wings wide, charging energy, about to lunge` |
| `rosalin-dash.png` | 4 | `the same succubus empress lunging forward at high speed, wings folded back, crimson speed streak` |
| `rosalin-orb-cast.png` | 8 | `the same succubus empress raising one hand and conjuring dark violet orbs above her palm, hair flowing` |
| `rosalin-leap.png` | 8 | `the same succubus empress leaping high into the air with wings fully open, then diving down` |
| `rosalin-slam-impact.png` | 10 de 192x192 | `a crimson shockwave slam on the ground seen from above, cracked floor, heart-shaped dark energy burst, dust ring` |
| `rosalin-hurt.png` / `rosalin-death.png` | 4 / 12 | `the same succubus empress recoiling in pain` / `the same succubus empress falling to her knees and dissolving into rose petals and embers` |
| `rosalin-orb.png` | 6 de 48x48 | `a dark violet orb with a crimson heart-shaped core, pulsing, looping` |

### Azazel, o Anjo Caído — quadros de 112x112

| Arquivo | Quadros | Prompt |
|---|---|---|
| `azazel-teleport.png` | 8 | `a fallen angel with torn black feathered wings and a broken halo, dissolving into black feathers and reappearing` |
| `azazel-dash-windup.png` | 6 | `the same fallen angel drawing a long dark sword back, wings flared, red eyes glowing, about to charge` |
| `azazel-dash.png` | 4 | `the same fallen angel dashing forward with a sword thrust, black feather trail` |
| `azazel-lightning-cast.png` | 8 | `the same fallen angel raising his hand to the sky, summoning dark lightning, halo crackling` |
| `azazel-lightning-bolt.png` | 8 de 64x192 | `a vertical bolt of black and violet lightning striking the ground, white core, impact flash at the bottom` |
| `azazel-spiral-orb.png` | 6 de 32x32 | `a small corrupted holy orb, pale gold core with black cracks, looping pulse` |
| `azazel-darkness-roar.png` | 8 | `the same fallen angel spreading all wings and roaring, waves of darkness pouring out` |
| `azazel-clone.png` | 6 | `a translucent shadow copy of the same fallen angel, violet silhouette with glowing eyes, flickering` |
| `azazel-death.png` | 14 | `the same fallen angel kneeling, wings crumbling into ash, halo shattering, a last beam of light` |
| `azazel-feather.png` | 4 de 16x16 | `a single black feather drifting, slight rotation` |

## 7. Novos inimigos (próxima leva de conteúdo)

Formato: 64x64 por quadro, 8 direções, animações `walk` (6 quadros), `attack` (6) e `death` (8).

| Arquivo | Prompt |
|---|---|
| `enemy-cultist-*.png` | `a hooded arcane cultist in tattered crimson robes, faceless dark hood with two glowing violet eyes, holding a bone staff with a floating purple flame` |
| `enemy-brute-*.png` | `a hulking abyssal brute demon, massive stone-like arms, small head with broken horns, chains around the wrists, slow heavy stance` |
| `enemy-cultist-projectile.png` | `a small purple arcane flame bolt with a rune trail, 32x32, 4 frame loop` |
| `enemy-imp-*.png` | `a small mischievous red imp with oversized wings and a pointed tail, carrying a tiny pitchfork, fast and twitchy` |
| `enemy-wraith-*.png` | `a floating pale wraith with a torn shroud, hollow glowing eyes, long clawed hands, lower body fading into mist` |

## 8. Personagens e retratos

| Arquivo | Prompt |
|---|---|
| `portrait-<nome>-<emocao>.png` | `bust portrait of <descrição do personagem>, <emotion: neutral / angry / smirking / hurt / shocked>, facing 3/4, detailed pixel art, 200x200, dark vignette background removed` |
| `cutin-nixy-ultimate.png` | `dramatic anime-style cut-in of a purple-haired demon heroine with horns, eyes glowing magenta, hand reaching toward the viewer, crimson speed lines, wide 640x200 banner` |

Prompts completos para refazer as folhas da Nixy (fiel à arte da HUD): `docs/NIXY_SPRITE_PROMPTS.md`.

Para um **personagem jogável novo**, peça o conjunto completo no mesmo padrão da Nixy: `idle` (8 direções), `run` (8 direções, 6 quadros), `hurt` (8 direções, 3 quadros) e `death` (12 quadros), em 64x64 ou 80x80.

## 9. Cenário

| Arquivo | Prompt |
|---|---|
| `floor-<tema>.png` | `seamless tileable top-down floor texture, <cracked hellstone with glowing lava veins / bone-littered catacomb tiles / frozen abyss ice with trapped souls>, 256x256, no visible seams, dark and low contrast so characters stand out` |
| `prop-<nome>.png` | `top-down 3/4 view dungeon prop, <gothic broken pillar / iron torture cage / pile of skulls with candles / demonic statue / lava crack>, 96x96, soft shadow at the base` |

### 9.1. Cenário próprio de cada capítulo (lista fechada)

Hoje os capítulos 1 e 2 usam o mesmo chão e os mesmos objetos; só a cor do chão muda. Para cada capítulo ter a sua cara, gere **um conjunto por capítulo**: 1 chão + 6 objetos + 1 altar. Salve em `art-source/novos/cenario/` com os nomes abaixo e eu coloco no jogo e no Editor de Mapas.

Regras para todos: chão em 512x512, emendável nos quatro lados, **escuro e com pouco contraste** (os monstros precisam aparecer); objetos em 96x96 com fundo transparente e sombra suave na base.

**Capítulo 1 — Catacumbas de Rosalin** (quente, carmesim, luxo decadente)

| Arquivo | Prompt |
|---|---|
| `floor-ch1.png` | `seamless tileable top-down floor texture, dark cracked catacomb flagstones with faint crimson veins and scattered rose petals, 512x512, no visible seams, very dark, low contrast` |
| `ch1-prop-pillar.png` | `broken gothic marble pillar wrapped in thorned rose vines` |
| `ch1-prop-candelabra.png` | `tall iron candelabra with dripping red candles, small warm flame` |
| `ch1-prop-coffin.png` | `open velvet-lined coffin tilted on its side` |
| `ch1-prop-skulls.png` | `pile of skulls with melted candles on top` |
| `ch1-prop-statue.png` | `cracked statue of a winged succubus, one wing missing` |
| `ch1-prop-thorns.png` | `cluster of black thorn bushes with a few red roses` |
| `ch1-altar.png` | `circular summoning altar carved with a heart-shaped pentagram, crimson glow` (2 quadros: apagado e aceso) |

**Capítulo 2 — Santuário Caído de Azazel** (frio, azul-violeta, ruína celestial)

| Arquivo | Prompt |
|---|---|
| `floor-ch2.png` | `seamless tileable top-down floor texture, shattered pale cathedral marble with black feather stains and thin violet lightning cracks, 512x512, no visible seams, very dark, low contrast` |
| `ch2-prop-pillar.png` | `fallen white cathedral column, cracked, blackened at the base` |
| `ch2-prop-wing.png` | `giant broken stone angel wing lying on the ground` |
| `ch2-prop-halo.png` | `shattered golden halo half buried in rubble, faint glow` |
| `ch2-prop-brazier.png` | `iron brazier burning with cold violet fire` |
| `ch2-prop-statue.png` | `headless angel statue holding a broken sword` |
| `ch2-prop-feathers.png` | `heap of black feathers with small violet embers` |
| `ch2-altar.png` | `circular summoning altar with a fallen-angel sigil, violet lightning glow` (2 quadros: apagado e aceso) |

**Dimensão Corrompida (fase dos cristais do Azazel)**

| Arquivo | Prompt |
|---|---|
| `floor-dimension.png` | `seamless tileable top-down floor texture, void-black glass floor with floating magenta cracks and distant stars underneath, 512x512, no visible seams, very dark` |
| `dimension-prop-shard.png` | `floating jagged obsidian shard with magenta inner glow` |

**Capítulos 2 e 3:** os kits completos (piso, objetos, detalhes de chão e altar) estão na seção 28.

---

## 10. Folha da HUD nova (kit profissional, 16 peças)

A HUD atual mistura peças desenhadas por código (barras, radar, contador de combo) com poucas imagens. Esta folha troca **tudo** por arte de verdade, no mesmo estilo gótico-barroco do painel da Nixy. Gere **uma imagem só** com as 16 peças numa grade; eu recorto cada célula pelo fundo magenta, reduzo para o tamanho do jogo e encaixo.

**Como pedir (cole o bloco de estilo do topo e depois este prompt inteiro):**

```text
UI KIT SPRITE SHEET for a dark gothic pixel art action game HUD.
Canvas 2048x2048 pixels, solid flat magenta background (#FF00FF) everywhere that is not art,
divided into an invisible 4x4 grid of 512x512 cells. Exactly ONE element per cell, centered
in its cell, never touching or crossing into another cell, at least 24 px of pure magenta
margin around every element. No drop shadows on the background, no glow bleeding onto the
magenta, no text, no letters, no numbers anywhere.

Visual language for every piece: 16-bit pixel art, hand-placed pixels, hard 1-pixel dark
outline (#12020a), antique gold baroque filigree (#c59b27 to #f3d17a) over black-cherry
volcanic stone (#1a0208 to #3b0a14), small crimson rubies (#ff0055) as accents, tiny bone
and horn details, subtle ember-orange rim light from below. Readable at small size: big
simple silhouettes, strong value contrast, interiors of frames left EMPTY and dark so the
game can draw numbers and liquid inside them. Pieces 1-9 and 13-16 must share the exact
same gold, stone and ruby palette so they look like one set.

Row 1:
 Cell 1 - STATUS PANEL FRAME: a wide horizontal plaque, aspect 2.15:1, carved volcanic
   stone slab with a thick gold baroque border, two small horned gargoyle heads on the
   upper corners, molten lava cracks glowing along the bottom edge. On the left third a
   round socket (empty dark hole) for a potion orb; on the right two thirds two long
   empty horizontal grooves stacked vertically (top groove taller than bottom one) for
   health and stamina bars. Upper center has an empty flat banner area for the hero name.
 Cell 2 - HEALTH BAR FRAME: long thin horizontal bar frame, aspect 12:1, gold rim with a
   tiny ruby at each end and a small heart-shaped gold cap on the left end, interior
   completely empty and near-black.
 Cell 3 - HEALTH BAR FILL: the liquid that goes inside cell 2, same aspect 12:1 but 6%
   smaller, glossy crimson blood liquid (#d90429 base, #ff4d6d top highlight band, darker
   #6a0010 bottom band), flat ends, no frame.
 Cell 4 - STAMINA BAR FRAME: like cell 2 but thinner (aspect 16:1), gold rim, small
   winged-boot gold cap on the left end, empty interior.

Row 2:
 Cell 5 - STAMINA BAR FILL: liquid for cell 4, warm amber-gold energy (#e0a96d base,
   #ffe3a8 highlight band), flat ends, no frame.
 Cell 6 - EXPERIENCE BAR FRAME: very long, very thin frame meant to span the top of the
   screen, aspect 24:1, minimal gold line with small skull rivets every 1/8 of its length,
   empty interior.
 Cell 7 - EXPERIENCE BAR FILL: liquid for cell 6, glowing cyan-teal soul energy (#00f5d4
   base, #bfffff highlight), tiny brighter specks, flat ends.
 Cell 8 - ULTIMATE ORB FRAME: a round glass orb (perfect circle) held by a gold claw cage
   with four talons, a small inverted pentagram crest on top, the glass interior empty,
   dark and slightly reflective with one curved white highlight on the upper left.

Row 3:
 Cell 9 - ULTIMATE ORB LIQUID: a perfect disc that fits inside cell 8 glass, swirling
   violet-to-crimson demonic energy (#7b2cbf to #ff0055) with a bright gold swirl in the
   center, flat circular silhouette, no frame.
 Cell 10 - RADAR FRAME: a circular minimap ring, outer diameter fills the cell, thick gold
   ring with 8 small engraved tick marks (bigger tick at the top for north), four small
   bat-wing ornaments at north/east/south/west, interior completely empty and transparent
   black (#0b0205), ring thickness about 9% of the diameter.
 Cell 11 - KILLS ICON: a small horned demon skull, front view, crimson eyes, cracked bone,
   fills 70% of the cell, very bold silhouette.
 Cell 12 - SOULS ICON: a corrupted soul flame, blue-violet (#6d28d9 to #38bdf8) wisp with
   a tiny screaming face, fills 70% of the cell.

Row 4:
 Cell 13 - LEVEL BADGE: a small heraldic shield, gold rim, dark ruby center left EMPTY for
   a number, tiny bat wings on the sides.
 Cell 14 - COMBO EMBLEM: a backing plate for a big combo counter: jagged burst/explosion
   shape made of crimson and orange flames around an empty dark center, wide aspect 1.6:1,
   two crossed daggers behind it.
 Cell 15 - BOSS HEALTH BAR FRAME: ornate wide bar, aspect 9:1, black iron with gold trims,
   a large horned skull medallion in the exact center top edge, chains hanging at both
   ends, empty interior.
 Cell 16 - ALERT BANNER: a horizontal torn parchment ribbon / scroll, aspect 6:1, blood-red
   cloth with gold edges and two curled ends, center completely empty for text.
```

**Nomes que eu vou dar a cada peça depois de recortar** (só para você saber; não precisa fazer nada):

| Célula | Arquivo final | Tamanho no jogo |
|---|---|---|
| 1 | `hud-status-panel.png` | 448x210 |
| 2 / 3 | `hud-hp-frame.png` / `hud-hp-fill.png` | 240x20 |
| 4 / 5 | `hud-stamina-frame.png` / `hud-stamina-fill.png` | 240x15 |
| 6 / 7 | `hud-xp-frame.png` / `hud-xp-fill.png` | 1280x14 (eu estico o meio) |
| 8 / 9 | `hud-ult-orb-frame.png` / `hud-ult-orb-liquid.png` | 80x80 |
| 10 | `hud-radar-frame.png` | 120x120 |
| 11 / 12 | `hud-icon-kills.png` / `hud-icon-souls.png` | 32x32 |
| 13 | `hud-level-badge.png` | 40x40 |
| 14 | `hud-combo-emblem.png` | 200x125 |
| 15 | `hud-boss-bar-frame.png` | 520x58 |
| 16 | `hud-alert-banner.png` | 480x80 |

**Se o gerador errar a grade** (peças grudadas, tamanhos desiguais): gere em 4 imagens menores, uma por linha, pedindo `canvas 2048x512, 1x4 grid of 512x512 cells` e colando só a linha correspondente. Não precisa ficar perfeito: o importante é o **fundo magenta liso** e **uma peça por célula, sem encostar**.

Salve como `art-source/novos/hud-kit.png` (ou `hud-kit-linha1.png` … `linha4.png`).

---

## 11. Folha de itens (antigos refeitos + 4 novos, 16 peças)

Os itens novos já estão no jogo com **arte provisória desenhada por código** (bomba, ampulheta, frasco, relíquia). Esta folha substitui essas artes e refaz os itens antigos para ficarem no mesmo nível.

```text
GAME ITEM SPRITE SHEET, 16-bit pixel art, top-down 3/4 view collectible pickups for a dark
gothic hell survival game. Canvas 2048x2048 pixels, solid flat magenta background (#FF00FF),
invisible 4x4 grid of 512x512 cells, exactly ONE item per cell, centered, item fills about
70% of its cell, at least 40 px of pure magenta margin, nothing crosses into another cell.
No text, no numbers, no ground shadow, no glow spilling onto the magenta.

Shared style: hand-placed pixels, hard 1-pixel near-black outline (#12020a), strong
silhouette readable at 32x32, 3 to 4 shading tones per material, a single bright specular
pixel cluster on the upper-left, subtle colored rim light matching each item's aura color.
All items must look like they belong to the same set (same outline weight, same light
direction from the upper left, same level of detail).

Row 1 (classic items, redesigned):
 Cell 1 - BLOOD CHALICE (heals): ornate gold goblet with ruby studs, overflowing with
   glowing dark-red wine, a few drops running down the outside, faint green healing sparkle.
 Cell 2 - SOUL MAGNET: a horseshoe magnet forged from black iron and gold, tips glowing
   cyan (#38bdf8), three tiny soul gems floating toward it on curved trails.
 Cell 3 - ABYSS CHEST (closed): small heavy treasure chest of black wood and gold bands,
   a demon-face lock with ruby eyes, golden light leaking through the lid seam.
 Cell 4 - INFERNAL BOMB (new): round black iron bomb with riveted gold bands and a carved
   skull on the front, short braided fuse with a bright orange-white spark at the tip,
   molten orange cracks starting to glow on the shell.

Row 2 (new items):
 Cell 5 - SHATTERED HOURGLASS (freezes enemies): gothic hourglass with a gold frame and
   bone pillars, the upper glass bulb cracked, glowing turquoise (#00f5d4) sand frozen in
   mid-air as floating grains, faint clock-rune ring behind it.
 Cell 6 - FURY FLASK (fills the ultimate): round-bottom alchemy flask with a cork and gold
   wire, filled with swirling crimson-to-magenta (#ff0055) liquid, a tiny horned demon
   silhouette visible inside the liquid, small bubbles rising.
 Cell 7 - GOLDEN RELIC (treasure burst): an ancient gold medallion / idol coin with a
   four-pointed star engraving and a ruby in the center, a few small coins and gems
   spilling from behind it.
 Cell 8 - CORRUPTED SOUL (meta currency): a floating blue-violet soul flame with a tiny
   sorrowful face and a curling wisp tail.

Row 3 (experience gems, same cut, growing size and value):
 Cell 9  - GREEN SOUL GEM: small elongated hexagonal crystal, emerald green (#06d6a0).
 Cell 10 - BLUE SOUL GEM: same cut, slightly bigger, sapphire blue (#118ab2).
 Cell 11 - RED SOUL GEM: same cut, bigger, ruby red (#ef233c), tiny inner flame.
 Cell 12 - ORANGE SOUL GEM: same cut, same size as red, amber orange (#ff7b00).

Row 4:
 Cell 13 - PURPLE SOUL GEM: same cut, larger, amethyst (#b5179e) with a swirling core.
 Cell 14 - GOLD SOUL GEM: same cut, largest, radiant gold (#ffd700) with a white-hot core
   and four small sparkle points around it.
 Cell 15 - ABYSS CHEST (open): the same chest as cell 3 seen with the lid thrown open,
   a column of golden light and floating soul gems bursting out.
 Cell 16 - ASCENSION RUNE (ground decal for the new ultimate): a perfectly flat top-down
   circular magic seal seen from directly above, inverted pentagram inside two concentric
   rings of demonic runes, glowing crimson (#ff0055) lines with gold (#ffd166) highlights,
   empty dark center, NOT in 3/4 view, perfectly round.
```

| Célula | Arquivo final | Tamanho no jogo |
|---|---|---|
| 1 | `chalice.png` | 40x40 |
| 2 | `magnet.png` | 40x40 |
| 3 | `chest.png` | 40x40 |
| 4 | `bomb.png` | 40x40 |
| 5 | `hourglass.png` | 40x40 |
| 6 | `fury.png` | 40x40 |
| 7 | `relic.png` | 40x40 |
| 8 | `Soul.png` | 40x40 |
| 9 a 14 | `gem-green.png` … `gem-gold.png` | 40x40 |
| 15 | `chest-open.png` | 64x64 (roleta do baú) |
| 16 | `ult-rune.png` | 128x128 (runa sob os pés na Suprema) |

Salve como `art-source/novos/items-kit.png`. Quando os dois arquivos estiverem lá, me avise: eu recorto, troco a arte provisória e as barras desenhadas por código, e mostro o antes e depois.

---

## 12. Kit de cenário completo (Capítulo 1 — Catacumbas de Rosalin)

**Por que o cenário atual está feio:** são só 5 objetos (rocha, tocha, pilha de ossos, cristal e cogumelos), todos desenhados em 80x80 mas cada um num nível de zoom diferente. A pilha de ossos fica da altura da heroína, a tocha fica minúscula e a rocha enorme; as cores são tão vivas quanto as dos monstros, e não há nada no chão para quebrar a repetição da textura.

**A regra que resolve:** tudo desenhado **na mesma densidade de pixels** e com **altura definida em relação à heroína** (que mede ~56 px de altura no jogo). Por isso cada peça abaixo diz o tamanho em "alturas de personagem".

São **3 imagens**: a folha A (objetos grandes), a folha B (detalhes do chão e entulho pequeno) e o piso. Gere sempre com o mesmo gerador e, se ele permitir, com a mesma *seed*, para as três terem a mesma cara.

### Bloco comum (cole no começo das folhas A e B)

```text
TOP-DOWN 3/4 VIEW ENVIRONMENT SPRITE SHEET for a dark gothic pixel art survival game, art
style of a premium 16-bit era action RPG. Canvas 2048x2048 px, solid flat magenta background
(#FF00FF) everywhere outside the art. Invisible 4x4 grid of 512x512 cells, exactly ONE asset
per cell, centered horizontally, standing on an invisible ground line at 85% of the cell
height, never touching or crossing another cell, at least 32 px of pure magenta margin.
No text, no letters, no UI, no characters, no creatures, no frames around the cells.

CRITICAL SCALE RULE: every asset uses the SAME pixel density, as if one art pixel equals
4 screen pixels everywhere (chunky, uniform pixel grid, no mixed resolutions, no tiny
detailed pixels next to big blocky pixels). Sizes are given relative to ONE HUMAN-SIZED
CHARACTER HEIGHT (call it 1 CH). Respect the stated size of each asset exactly; smaller
assets must look small in the cell, do not stretch them to fill.

CAMERA: top-down 3/4 view, about 45 degrees, the same angle for every asset: we see the top
surface AND the front face of objects. Light comes from the upper-left, so the right and
bottom faces are darker. Every grounded asset has a small, solid, dark purple-black contact
shadow (#14060c) directly under its base, slightly offset to the lower-right, fully inside
its cell.

PALETTE AND VALUE HIERARCHY (very important for gameplay readability): environment must be
MUTED and DARKER than characters. Use desaturated cold stone grays with a violet tint
(#2a2230, #3d3344, #5a4d63), aged bone ivory only as highlights (#cfc3a8, never pure white),
dried blood dark red (#5a0f1c), tarnished gold (#8a6a2a), and small warm accents only on
light sources (candle flame #ffb347, ember #ff5a1f). No neon, no saturated pinks or bright
reds except on flames and glowing runes. Hard 1-pixel dark outline (#0e0610) on every
asset, 3 to 4 shading steps per material, crisp clusters, no anti-aliasing, no blur, no
gradients, no dithering noise.

THEME: the catacombs of a decadent succubus empress: crimson rose vines, black thorns,
velvet, melted red candles, gothic arches, skulls arranged with care, ritual circles.
```

### Folha A — objetos grandes e fontes de luz

Cole o bloco comum e depois isto:

```text
Row 1 - large blockers (things the player walks around):
 Cell 1 - BROKEN GOTHIC PILLAR: a cracked carved stone column snapped at mid-height, the
   fallen top piece lying beside the base, thorned rose vines with a few small dark-red
   roses climbing it. Height 2.2 CH, base about 0.9 CH wide.
 Cell 2 - GOTHIC ARCH RUIN: a free-standing half-collapsed pointed stone arch (two uneven
   legs, the left taller), small skull keystone at the top. Height 2.5 CH, width 1.8 CH.
 Cell 3 - SUCCUBUS STATUE: a cracked statue of a winged woman with long hair and small
   horns on a square plinth, one wing broken off, a crown of thorns, muted gray stone with
   tarnished gold trims. Height 2.4 CH.
 Cell 4 - SARCOPHAGUS: a heavy stone sarcophagus seen from 3/4, the lid slid half open
   revealing darkness, carved rose pattern on the lid, a red velvet cloth hanging out.
   Length 1.6 CH, height 0.7 CH.

Row 2 - rocks and rubble, the SAME rock material in four sizes (so they can be mixed):
 Cell 5 - BOULDER LARGE: one big angular violet-gray rock with a flat top, a thin crack and
   a little moss of dark red lichen. Height 1.1 CH, width 1.4 CH.
 Cell 6 - BOULDER MEDIUM: two medium rocks leaning together. Height 0.7 CH.
 Cell 7 - ROCKS SMALL: a cluster of 4 small stones. Height 0.3 CH, width 0.8 CH.
 Cell 8 - RUBBLE PILE: broken brick and carved stone fragments with one skull among them.
   Height 0.4 CH, width 1.2 CH.

Row 3 - light sources (they will get a glow added in the game, so keep the flame compact):
 Cell 9 - STANDING IRON TORCH: a tall wrought-iron torch stand with a spiked bowl holding a
   compact orange flame. Height 1.5 CH (taller than the character).
 Cell 10 - CANDELABRA: a tall gothic iron candelabra with five melted red candles, wax
   dripping down to the floor, small flames. Height 1.4 CH.
 Cell 11 - CANDLE CLUSTER: a group of seven melted red candles of different heights on the
   floor, wax pooled together, tiny flames. Height 0.4 CH, width 0.8 CH.
 Cell 12 - RITUAL BRAZIER: a low black-iron bowl on three clawed legs with embers and a
   small crimson flame. Height 0.8 CH.

Row 4 - set dressing with personality:
 Cell 13 - SKULL ALTAR: a small stone table covered by a torn red cloth, three skulls and
   two candles on it neatly arranged. Height 0.9 CH, width 1.1 CH.
 Cell 14 - BONE PILE (SMALL, PROPORTIONATE): a modest heap of a few bones and two skulls,
   KNEE HIGH ONLY. Height 0.35 CH, width 0.7 CH.
 Cell 15 - IRON CAGE: an empty rusty hanging-style cage standing on the floor, door open,
   a few bones inside. Height 1.3 CH.
 Cell 16 - THORN BUSH: a dense cluster of black thorny branches with three small dark-red
   roses and a few fallen petals. Height 0.6 CH, width 1.0 CH.
```

### Folha B — detalhes de chão (quebram a repetição) e entulho pequeno

Cole o bloco comum, **trocando a frase da câmera** por esta: `CAMERA FOR DECALS: perfectly flat top-down decals painted ON the floor, no height, no front face, no contact shadow.` Depois cole:

```text
Row 1 - large floor decals (flat, semi-irregular silhouettes, darker than the floor):
 Cell 1 - CRACKED FLOOR PATCH: a broken flagstone area with dark deep cracks spreading out,
   2.0 CH wide.
 Cell 2 - OLD BLOOD POOL: a dried dark-red blood stain with splatter drops, 1.4 CH wide.
 Cell 3 - FADED RITUAL CIRCLE: an old chalk-and-blood summoning circle on the floor, partly
   erased, rose-shaped pentagram, very low contrast, 2.4 CH wide.
 Cell 4 - LAVA CRACK: a jagged crack in the floor with a thin glowing ember-orange line
   inside, the only bright decal, 1.8 CH long.

Row 2 - medium floor decals:
 Cell 5 - SCATTERED ROSE PETALS: a loose trail of dark-red petals, 1.0 CH wide.
 Cell 6 - WAX DRIPS: hardened red candle wax splashes, 0.8 CH wide.
 Cell 7 - SCORCH MARK: a burned black star-shaped mark, 1.2 CH wide.
 Cell 8 - MOSS AND LICHEN: dark purple moss growing between floor stones, 1.0 CH wide.

Row 3 - small clutter (with height and contact shadow, use the normal camera rule):
 Cell 9 - SINGLE SKULL lying on its side. 0.2 CH.
 Cell 10 - SCATTERED BONES: three loose bones. 0.15 CH tall, 0.6 CH wide.
 Cell 11 - BROKEN CHAIN with a shackle lying on the floor. 0.7 CH long.
 Cell 12 - FALLEN SWORD rusted, lying diagonally. 0.9 CH long.

Row 4 - small clutter:
 Cell 13 - BROKEN POTTERY: a cracked clay urn and shards. 0.4 CH.
 Cell 14 - SPIDER WEB stretched in a corner shape (to place at the base of walls). 0.8 CH.
 Cell 15 - GRASS OF THORNS: three small black thorn sprouts. 0.25 CH.
 Cell 16 - GLOWING RUNE STONE: a small flat stone with a faint red rune. 0.3 CH.
```

### Piso (imagem separada, sem magenta)

```text
Seamless tileable top-down floor texture for a dark gothic pixel art game, catacomb floor
made of irregular dark violet-gray flagstones (#1c1620 to #2e2634) with thin black mortar
lines, a few subtle cracks, very faint crimson veins, NO big landmarks, NO skulls, NO
bright spots, extremely low contrast so characters and enemies pop on top of it, uniform
chunky pixel grid matching 4 screen pixels per art pixel, 512x512, tiles perfectly on all
four sides with no visible seams.
```

### Capítulo 2 (Santuário Caído de Azazel)

Use os mesmos textos trocando o **THEME** por: `a fallen celestial cathedral: shattered pale marble, black feathers, broken golden halos, cold violet fire, angel statues missing their heads, thin violet lightning cracks`, e as cores de destaque por `#4b3f6b, #8f86b5, tarnished gold #8a6a2a, cold flame #9d7bff`. Troque as peças por equivalentes do tema (estátua de anjo sem cabeça, asa de pedra caída, auréola quebrada, braseiro de fogo violeta, penas pretas, rachaduras com raio violeta).

### Onde salvar e o que eu faço depois

Salve em `art-source/novos/cenario/ch1-props.png`, `ch1-decals.png` e `floor-ch1.png` (e `ch2-...` para o Capítulo 2). Ao receber, eu:

1. Recorto pelo magenta e reduzo tudo **com o mesmo fator**, para manter a proporção entre as peças.
2. Separo as peças em três camadas: decalques colados no chão, entulho que o jogador atravessa, e objetos grandes que bloqueiam a passagem (com colisão).
3. Ordeno a profundidade pela base de cada objeto, para a heroína passar atrás de pilares e estátuas em vez de por cima.
4. Monto composições em vez de espalhar objetos soltos: pilar + rosas + pétalas no chão; altar + velas + mancha de sangue; tocha com luz quente pulsando.
5. Espalho decalques aleatórios pelo mapa inteiro para o piso não parecer repetido, e coloco tudo no Editor de Mapas.

---

## 17. Cena final do Capítulo 2 (Azazel derrotado, 3 imagens)

O fim do Capítulo 2 usava as imagens do fim do Capítulo 1, que mostram a Rosalin. Agora usa um céu violeta provisório até estas 3 imagens existirem. Gere **uma imagem por vez** e **anexe `public/assets/scenes/chapter1/EndChap1_4.jpg` no ChatGPT como referência de estilo** (mesmo traço, mesma Nixy, mesmo enquadramento).

Bloco comum (cole no começo de cada um dos 3 prompts):

```text
Use the attached image as the exact STYLE and CHARACTER reference: same pixel art look,
same rendering, same lighting, same Nixy design (purple hair with antenna curl, white
striped horns, pointed ears, white mask with jagged teeth and X eyes, dark purple
high-collar cloak, white gloves). Same composition idea: Nixy close-up in the LEFT third,
the defeated boss in the RIGHT half in the background. Widescreen 1376x768, full scene,
no text, no letters, no UI, no watermark, no borders.
The boss is AZAZEL, a FALLEN ANGEL of the abyss: tall gaunt figure in a long tattered
black robe, pale bone-white skull-like face, long dark violet horns curving back, huge
torn BLACK FEATHERED wings, a broken tarnished-gold halo, crimson and violet energy.
Setting: AZAZEL'S CORRUPTED DIMENSION: a dark violet sky with swirling black clouds,
shattered crystal shards on cracked obsidian ground, floating black feathers, faint
violet light. Palette: deep violet, black, crimson accents, tarnished gold. NOT the red
sky of the reference: this place is violet and black.
```

Imagem 1 (`EndChap2_1.jpg`), cole o bloco comum e depois:

```text
SCENE: Azazel has just been defeated. He kneels on the cracked obsidian ground on the
right, one hand on the floor, his black wings torn and drooping, his broken halo split
in two pieces lying beside him, violet crystal shards scattered around him. Nixy in the
left foreground looks at him coldly, calm and confident.
```

Imagem 2 (`EndChap2_2.jpg`), cole o bloco comum e depois:

```text
SCENE: the final blow. Azazel on the right is dissolving into a storm of black feathers
and violet ash rising into the sky, his body half faded. Nixy in the left foreground has
one gloved hand raised toward him, absorbing a stream of violet soul energy into her palm.
```

Imagem 3 (`EndChap2_3.jpg`), cole o bloco comum e depois:

```text
SCENE: after the battle. On the right only remains are left: the broken golden halo on
the ground, a pile of black feathers and fading violet embers. Nixy in the left
foreground with eyes closed and a satisfied smirk behind the mask, cloak moving in the
wind, black feathers drifting around her.
```

Salve como `art-source/novos/EndChap2_1.jpg`, `EndChap2_2.jpg` e `EndChap2_3.jpg` e me avise. Eu coloco em `public/assets/scenes/chapter2/`, carrego no `BootScene` com as chaves `endchap2-1` a `endchap2-3` e a cena passa a usá-las sozinha (o fundo provisório só aparece enquanto essas chaves não existem).

---

## 16. Azazel: projéteis e efeitos das habilidades (8 peças)

Troca as orbes feias e os efeitos desenhados por código das habilidades do Azazel. Uma imagem, grade 4x2; eu recorto pelo magenta e ligo cada peça ao golpe dela.

| Célula | Peça | Onde aparece | Arquivo final |
|---|---|---|---|
| 1 | Orbe sombria | Disparo direcionado, teleporte, clones da escuridão | `azazel-orb.png` |
| 2 | Pena negra | Leque de Penas (novo) | `azazel-feather.png` |
| 3 | Raio vertical | Tempestade de Raios | `azazel-lightning-bolt.png` |
| 4 | Marca do impacto do raio | Chão onde o raio caiu | `azazel-lightning-scorch.png` |
| 5 | Auréola partida | Onda da Auréola Partida (nova) | `azazel-halo-ring.png` |
| 6 | Explosão de penas e fumaça | Teleporte e reaparições | `azazel-teleport-burst.png` |
| 7 | Sigilo de aviso no chão | Marcação antes do raio | `azazel-warning-sigil.png` |
| 8 | Orbe da espiral | Barragem em Espiral | `azazel-spiral-orb.png` |

Prompt único — copiar e colar inteiro:

```text
Create ONE image: a pixel art sprite sheet of 8 attack effects for a FALLEN ANGEL boss
(Azazel) in a dark gothic hell-themed 2D top-down action roguelite.

=== GLOBAL STYLE (applies to every piece) ===
16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing, NO blur, NO soft
airbrush gradients, NO photorealism, NO 3D render look. Theme: a fallen angel of the
abyss: black feathers, broken holy light turned corrupt, crimson and violet energy,
tarnished gold. Palette ONLY: near-black purple (#0b0208, #1a0a1f), deep violet (#4b1673,
#7b2cbf), neon magenta-violet glow (#c77dff, #e0aaff), crimson (#ff0044, #8a0f2a),
hot pink-white core highlights (#ffd6ff), tarnished gold (#8a6a2a, #c59b27), bone white
(#efe6d8). Strong 1-2 pixel near-black outline (#12020a) on solid shapes. Bright glowing
core, darker rim, high contrast so each piece reads at small size on a dark floor.
No text, no letters, no numbers, no watermark, no signature anywhere.

=== CANVAS AND BACKGROUND ===
Canvas 2048x1024 pixels, landscape. The ENTIRE background is solid flat pure magenta
#FF00FF, one single color, no texture, no vignette, no shadow on it, no glow bleeding onto
it, no transparency checkerboard. Invisible grid of 4 columns x 2 rows of 512x512 cells.
Exactly ONE piece per cell, centered in its cell, never touching or crossing into another
cell, at least 40 px of pure #FF00FF margin around every piece. Do not use magenta inside
the art itself (use violet #7b2cbf or pink-white #ffd6ff instead).

=== ROW 1 (left to right) ===
Cell 1 - DARK SOUL ORB (projectile, flies to the RIGHT): a round orb of swirling violet and
  crimson soul energy with a bright pink-white core, a tiny screaming skull face faintly
  visible inside, and a short wispy smoke tail trailing to the LEFT. Compact, fills about
  45% of the cell.
Cell 2 - BLACK FEATHER (projectile, points to the RIGHT): one long sharp black angel
  feather lying horizontal, quill on the LEFT and razor tip on the RIGHT, glowing crimson
  edge along the vane, two tiny violet sparks behind it. Fills about 70% of the cell width,
  thin height.
Cell 3 - LIGHTNING BOLT (vertical): a jagged corrupted lightning bolt falling straight down
  from the TOP edge of the art to the BOTTOM, crimson outer glow, violet body, pink-white
  core line, small branching forks. Tall and narrow: fills about 85% of the cell height.
Cell 4 - LIGHTNING SCORCH (top-down ground mark): a round blackened crater seen from above,
  cracked stone, glowing crimson-violet cracks radiating out, a few small embers. Flat on
  the ground, fills about 70% of the cell.

=== ROW 2 (left to right) ===
Cell 5 - BROKEN HALO RING (top-down): a big perfect CIRCLE ring seen from above, made of
  tarnished gold with violet corrupted energy, cracked into 5 segments with small gaps
  between them, tiny floating shards near each gap, faint crimson glow. The ring is THIN
  (about 6% of its diameter) and the CENTER IS EMPTY flat magenta #FF00FF. Fills about 90%
  of the cell.
Cell 6 - TELEPORT BURST: a round explosion of black feathers and violet smoke puffs
  bursting outward from the center, a pink-white flash in the middle. Fills about 75% of
  the cell.
Cell 7 - WARNING SIGIL (top-down ground marker): a circular demonic sigil drawn on the
  floor, thin crimson glowing lines: outer circle, inner circle, an inverted broken-halo
  symbol and small runes around the edge, everything thin and clean. The CENTER and the
  spaces between lines are EMPTY flat magenta #FF00FF. Fills about 85% of the cell.
Cell 8 - SPIRAL ORB (projectile, flies to the RIGHT): smaller than cell 1, a crimson-gold
  orb with a hot white core and a short curved spiral tail trailing to the LEFT. Fills about
  35% of the cell.

=== DO NOT ===
Do not add circles, frames or backgrounds behind the pieces. Do not merge or overlap
pieces. Do not draw the Azazel character itself. Do not add text or numbers.
```

**Se o gerador errar a grade:** gere em 2 imagens, uma por linha, pedindo `canvas 2048x512, 4 columns x 1 row of 512x512 cells`.

Salve como `art-source/novos/azazel-efeitos.png` e me avise.

---

## 15. Menu de pausa (moldura, placa do título e 3 botões)

O conteúdo do menu (tempo, abates, nível, almas, bônus, armas, volume) já é desenhado pelo jogo. Esta folha dá a **borda** em volta do painel, a **placa do título** e os **3 botões**, no mesmo estilo violeta do painel de status. Tudo vazio por dentro: o jogo escreve os textos.

Prompt único — copiar e colar inteiro:

```text
Create ONE image: a pixel art UI sprite sheet for the PAUSE MENU of a dark gothic
hell-themed 2D action roguelite game. Clean and elegant, NOT overloaded: few ornaments,
strong silhouette, lots of calm empty space inside.

=== GLOBAL STYLE (applies to everything) ===
16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing, NO blur, NO soft
airbrush gradients, NO photorealism, NO 3D render look. Dark gothic demonic fantasy, same
look as a violet obsidian-and-crystal relic. Strong 1-pixel near-black purple outline
(#12020a) around every shape. Palette ONLY: near-black purple (#0b0208, #12061a), dark
violet stone (#2a1238, #3d1a52), deep violet (#6a1fa0, #9b5de5), neon magenta glow
(#d61cff, #ff4df0), white-pink highlights (#ffd6ff), small crimson accents (#ff0055,
#8a0f2a), a little bone white (#efe6d8). No gold, no orange, no lava, no green.
No text, no letters, no numbers, no icons, no watermark, no signature anywhere.

=== CANVAS AND BACKGROUND ===
Canvas 1536x1024 pixels, landscape. The ENTIRE background is solid flat pure magenta
#FF00FF, one single color, no texture, no vignette, no shadow on it, no glow bleeding onto
it, no transparency checkerboard. Every piece is separate, never touching another piece,
with at least 40 px of pure #FF00FF around each one.

Layout:
- LEFT AREA (x from 0 to 1050): piece A, centered in that area.
- RIGHT COLUMN (x from 1090 to 1536): pieces B, C, D and E stacked from top to bottom,
  each centered horizontally in the column, evenly spaced.

=== PIECE A — PANEL BORDER FRAME (the main piece) ===
A rectangular ornate border frame. Its INNER OPENING is a clean rectangle with aspect
ratio exactly 1.37 : 1 (for example 900 x 657 px), with slightly rounded inner corners.
The inside of the opening is filled with solid flat pure magenta #FF00FF exactly like the
background (it will be cut out; the game draws the menu content there).
The border band itself is THIN: about 18-22 px thick, made of dark violet obsidian with a
1-2 px glowing magenta inner edge line all around the opening.
Ornaments, outside the opening only, never covering it:
- Four corners: each corner has a small cluster of 2-3 sharp violet crystals plus one
  short curved black horn pointing diagonally outward.
- Top center: a small crest sitting on the top edge: a tiny horned skull (bone white with
  glowing magenta eyes) with two small bat wings spread left and right, no wider than 20%
  of the frame width.
- Bottom center: a single downward crystal spike with a glowing magenta gem.
- Left and right edges: a thin thorny black vine running along the middle third of each
  side, with 2 tiny crimson rose buds.
Everything else on the band stays plain and calm. Symmetric left-right.

=== PIECE B — TITLE PLAQUE (about 420 x 90 px, aspect 4.6 : 1) ===
A horizontal plaque of dark violet obsidian with a thin glowing magenta border, small
pointed (hexagonal) ends, a tiny crystal on each end. Inside completely EMPTY, flat dark
(#12061a), no letters: the game writes "JOGO PAUSADO" on it.

=== PIECES C, D, E — BUTTONS (each about 400 x 86 px, aspect 4.6 : 1) ===
Three button plates with the same shape: horizontal plate with pointed hexagonal ends,
thin outer outline, a 2 px lighter bevel on top and a darker band at the bottom, small
crystal stud on each end. Inside EMPTY, no letters, no icons.
- C (CONTINUE): rich violet-purple plate (#4b1673 body, #d61cff glowing border).
- D (RESTART): deep crimson plate (#5a0f1f body, #ff4d6d border).
- E (MENU): dark violet-black plate (#241030 body, #9b5de5 border).

=== DO NOT ===
Do not write any text. Do not draw stats, sliders, icons or any content inside the frame
opening. Do not add statues, angels, gargoyles, big wings, chains everywhere, candles or
roses all over: keep it simple. Do not merge pieces.
```

**Se o gerador errar:** gere a peça A sozinha (apague as peças B a E e o "RIGHT COLUMN") e depois B, C, D e E numa segunda imagem. O importante é o fundo magenta liso e a abertura da moldura também magenta.

Salve como `art-source/novos/pausa-moldura.png` e me avise.

**Já gerado e no jogo** (`art-source/novos/pausa-moldura.jpg`). Para trocar: `python scripts/cut-pause-frame.py <imagem> public/assets/sprites/items`. A moldura é alargada repetindo trechos lisos da borda (colunas e linhas em `SEAM_COLS`/`SEAM_ROWS` no script); numa arte nova essas posições mudam.

---

## 14. Ícones das 8 cartas que ainda não têm ícone

Cartas de upgrade só mostram o ícone redondo do meio se tiverem arte própria ligada em `CARD_ICON_KEYS` (`src/systems/UpgradeCatalog.ts`). Estas 8 não tinham. Uma imagem só, grade 4x2; eu recorto pelo magenta e ligo cada ícone à sua carta.

| Célula | Carta | Arquivo final |
|---|---|---|
| 1 | Alma Extra (`multishot`) | `icon-card-multishot.png` |
| 2 | Perfuração Mística (`pierce`) | `icon-card-pierce.png` |
| 3 | Pulmões do Demônio (`stamina`) | `icon-card-stamina.png` |
| 4 | Olho do Abismo (`crit_chance`) | `icon-card-crit-chance.png` |
| 5 | Golpe Fatal (`crit_damage`) | `icon-card-crit-damage.png` |
| 6 | Passo Sombrio (`dash_mastery`) | `icon-card-dash.png` |
| 7 | Alma Instável (`corpse_explosion`) | `icon-card-corpse-explosion.png` |
| 8 | Sede de Sangue (`bloodthirst`) | `icon-card-bloodthirst.png` |

Prompt único — copiar e colar inteiro:

```text
Create ONE image: a sprite sheet of 8 game icons for upgrade cards of a dark gothic
hell-themed 2D pixel art action roguelite.

=== GLOBAL STYLE (applies to every icon) ===
16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing, NO blur, NO soft
airbrush gradients, NO photorealism, NO 3D render look. Dark gothic baroque demonic fantasy,
hell and catacombs theme. Strong 2-pixel near-black purple outline (#12020a) around every
icon. Palette: near-black purple shadows (#0b0208, #1a0a1f), crimson red (#ff0055, #d90429),
ember orange (#ff7a1a), deep violet (#6a1fa0, #9b5de5), neon magenta glow (#d61cff),
antique gold (#c59b27, #f3d17a), bone white (#efe6d8), soul cyan (#00f5d4) only where
stated. High contrast, dramatic rim light, one clear bright focal point per icon.
Icons must read instantly at very small size (52x52 px in game): ONE big simple central
object, bold chunky silhouette, few details, no tiny clutter.
Each icon will be shown inside a small dark CIRCLE in the game, so every icon must have a
compact roughly round or square silhouette that fits inside a circle, centered, filling
about 75% of its cell. Do NOT draw any circle, ring, frame, badge, card or background
behind the icons.
No text, no letters, no numbers, no watermark, no signature anywhere.

=== CANVAS AND BACKGROUND ===
Canvas 2048x1024 pixels, landscape. The ENTIRE background is solid flat pure magenta
#FF00FF, one single color, no texture, no vignette, no shadow on it, no glow bleeding onto
it, no transparency checkerboard. Invisible grid of 4 columns x 2 rows of 512x512 cells.
Exactly ONE icon per cell, centered in its cell, never touching or crossing into another
cell, at least 48 px of pure #FF00FF margin around every icon. All 8 icons share the same
pixel size, outline thickness, lighting direction (light from upper left) and palette so
they look like one set.

=== ROW 1 (left to right) ===
Cell 1 - EXTRA SOUL (more projectiles): three glowing violet-magenta soul orbs flying
  forward together in a fan shape, each with a short comet tail, the middle one biggest,
  small white-pink highlights.
Cell 2 - PIERCING (shots go through enemies): a long crimson-and-gold spectral arrow /
  bolt piercing straight through two small horned demon skulls lined up one behind the
  other, the arrow tip glowing white, a few bone chips flying.
Cell 3 - DEMON LUNGS (more stamina): a pair of dark red demonic lungs made of cracked
  stone and veins, with small curved horns on top, glowing ember-orange breath / heat
  wisps rising from them, a golden energy glow inside.
Cell 4 - EYE OF THE ABYSS (critical chance): a single huge demonic eye, vertical slit
  pupil, crimson-magenta iris, inside a dark violet stone socket with spiky lashes / thorns
  around it, a small golden 4-point sparkle on the pupil.

=== ROW 2 (left to right) ===
Cell 5 - FATAL STRIKE (critical damage): a heavy curved demon blade / cleaver striking
  diagonally, a big jagged crimson-and-gold impact burst star at the point of impact,
  blood droplets, the blade edge glowing white-hot.
Cell 6 - SHADOW STEP (dash that cuts enemies): a dark violet hooded shadow silhouette
  dashing to the right with 3 fading magenta afterimages behind it, a thin bright crimson
  slash line cutting across the afterimages.
Cell 7 - UNSTABLE SOUL (enemies explode on death): a cracked bone-white skull bursting
  apart from the inside, violet-magenta soul energy and ember-orange fire exploding out of
  its cracks and eye sockets, small skull fragments flying outward.
Cell 8 - BLOODTHIRST (combo lasts longer): an ornate gold chalice / goblet overflowing with
  thick glowing crimson blood dripping down its sides, two small curved fangs on the rim,
  a faint hourglass shape engraved on the cup.

=== DO NOT ===
Do not add circles, rings, frames or backgrounds behind icons. Do not merge or overlap
icons. Do not add any text or numbers. Do not make the icons thin, long or tiny: they must
be chunky and fill the cell.
```

**Se o gerador errar a grade** (ícones grudados ou de tamanhos diferentes): gere em 2 imagens, uma por linha, pedindo `canvas 2048x512, 4 columns x 1 row of 512x512 cells` e colando só as células daquela linha.

Salve como `art-source/novos/icones-cartas.png` (ou `icones-cartas-linha1.png` e `linha2.png`) e me avise.

**Já gerado e no jogo** (`art-source/novos/icones-cartas.jpg`). Para trocar, gere de novo na mesma ordem e rode `python scripts/cut-card-icons.py <imagem> public/assets/sprites/icons/blessings 96`.

---

## 13. Painel de status novo (moldura violeta com janelas para as barras)

Substitui o painel de pedra com lava do canto inferior direito. A moldura tem **duas janelas vazadas**: o jogo desenha vida e estamina **atrás** da moldura, e a borda da moldura cobre as pontas das barras, então tudo parece uma peça só. O nível continua escrito por código, em cima, à esquerda da barra de vida. O nome do personagem vem numa peça separada (para funcionar com outros personagens).

Prompt único (já inclui o bloco de estilo) — copiar e colar inteiro:

```text
Create ONE image: a pixel art UI sprite sheet for the player status HUD of a dark gothic
hell-themed 2D action roguelite game.

=== GLOBAL STYLE (applies to everything) ===
16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing, NO blur, NO soft
airbrush gradients, NO photorealism, NO 3D render look. Dark gothic baroque demonic fantasy,
hell and catacombs theme. Strong 1-pixel near-black purple outline (#12020a) around every
shape. Palette ONLY: near-black purple shadows (#0b0208, #1a0a1f), dark violet stone
(#2a1238, #3d1a52), deep violet (#6a1fa0, #9b5de5), hot neon magenta glow (#d61cff, #ff4df0),
white-pink highlights (#ffd6ff), small crimson accents (#ff0055). No gold, no orange, no lava.
High contrast, dramatic magenta rim light. No text, no letters, no numbers, no watermark,
no signature anywhere except the logo in piece B.

=== CANVAS AND BACKGROUND ===
Canvas 1536x1024 pixels, landscape. The ENTIRE background is solid flat pure magenta
#FF00FF, one single color, no texture, no vignette, no shadow on it, no glow bleeding onto it.
Every piece is separate, never touching another piece, with at least 40 px of pure #FF00FF
around each one.

Layout:
- TOP AREA (upper 640 px): piece A, centered horizontally.
- BOTTOM STRIP (lower 340 px), three pieces side by side from left to right: piece B,
  piece C, piece D.

=== PIECE A — STATUS PANEL FRAME (the main piece, about 1300 px wide x 605 px tall,
aspect ratio 2.15:1) ===
A wide horizontal ornate frame/plaque, symmetric left-right, in the style of a demonic
crystal-and-obsidian relic, glowing neon magenta and violet.
Shape and ornaments:
- Body: a horizontal plaque of dark violet obsidian stone with cracked texture, edged by a
  thick ornate border of jagged violet crystal and twisted thorny demonic filigree, with
  thin glowing magenta energy veins running inside the stone.
- Top edge: in the upper center a large EMPTY dark recessed banner area (about 55% of the
  width, from 4% to 38% of the height) where a character name logo will be placed later.
  Leave it plain dark stone with a soft magenta inner glow, NO letters.
- Left end: a large round demonic sigil medallion (circle about 32% of the panel height)
  centered at about 9% of the width and 62% of the height, with a glowing magenta eye /
  crystal core, framed by curved horns and small bat-wing / claw spikes sweeping outward.
- Right end: a mirrored set of curved horns and bat-wing spikes, simpler and smaller than
  the left side (the right 15% of the panel will be partly covered by a character portrait
  in game, so keep the detail there low).
- Bottom center: a downward-pointing crystal spike with a glowing magenta gem at its tip,
  hanging below the bottom edge.
- Small floating magenta sparks and violet smoke wisps around the outer silhouette only.

THE TWO WINDOWS (MOST IMPORTANT):
The frame must have two long horizontal rectangular openings that go all the way through
the art. Fill the inside of both openings with solid flat pure magenta #FF00FF exactly like
the background (they will be cut out to transparent so the game can draw the bars BEHIND
the frame).
- WINDOW 1 (health): from 22% to 84% of the panel width, from 46% to 57% of the panel
  height. Straight long edges, short ends slightly pointed (like an elongated hexagon).
- WINDOW 2 (stamina): same left and right limits as window 1 (22% to 84% of the width),
  from 62% to 69% of the height, thinner than window 1, same pointed ends.
- Around each window: a thin raised violet crystal lip 3-4 pixels thick with a magenta
  inner edge highlight, so the frame looks like it overlaps the edges of whatever is
  behind it. The lip must NOT intrude into the window and must NOT cast glow inside it.
- Between the two windows: a thin horizontal strip of frame stone (from 57% to 62% of the
  height), solid, not transparent.
- LEVEL SPOT: just above window 1, on its left end (from 22% to 38% of the width, from 38%
  to 45% of the height), keep a small flat smooth dark area with no ornaments, where the
  game will write the level number. No letters there.
- Nothing else inside the frame is transparent: only those two windows are #FF00FF.

=== PIECE B — CHARACTER NAME LOGO "NIXY" (about 560 x 250 px) ===
The word "NIXY" in large tall gothic blackletter / demonic display lettering, all
uppercase, pixel art, glowing neon magenta and violet with white-pink highlights, thick
near-black outline, small thorns and sharp serifs on the letters, a little magenta sparkle
on the dot area of the letter I. Letters must read clearly as N-I-X-Y. Same palette and
style as piece A so it sits naturally in A's top banner. Solid #FF00FF around it.

=== PIECE C — HEALTH BAR FILL (about 420 x 60 px) ===
A flat horizontal rectangle with straight square ends and no frame and no border: glossy
crimson blood liquid, base #d90429, a 2-pixel brighter band near the top (#ff4d6d),
a darker band at the bottom (#6a0010), a few tiny pixel bubbles. Perfectly rectangular
silhouette so it can be stretched horizontally.

=== PIECE D — STAMINA BAR FILL (about 420 x 40 px) ===
Same as piece C but thinner: flat rectangle, straight square ends, no frame: warm golden
energy, base #e0a96d, 2-pixel bright band on top #ffe3a8, darker band at the bottom
#8a5a1f, tiny bright pixel specks. Perfectly rectangular silhouette.

=== DO NOT ===
Do not draw any bar, liquid, number, text or "HP"/"STAMINA" words inside piece A's windows.
Do not put the NIXY letters inside piece A. Do not add a character portrait. Do not merge
pieces. Do not use transparency checkerboard; use flat #FF00FF only.
```

**Se o gerador errar** (janelas preenchidas, peças grudadas, letras dentro da moldura): gere a peça A sozinha (apague do prompt as peças B, C e D e o "BOTTOM STRIP"), depois peça B, C e D numa segunda imagem. O importante é: **fundo magenta liso** e **janelas magenta vazias**.

**Já gerado e no jogo** (`art-source/novos/hud-status-violeta.jpg`). Para trocar a arte, gere de novo e rode `python scripts/cut-hud-status.py <imagem> public/assets/sprites/items 460`. Se a moldura mudar de formato, ajuste as janelas em `FRAME_ART` (`src/ui/StatusPanelHud.ts`) com os números que o script imprime.

Salve como `art-source/novos/hud-status-violeta.png` e me avise. Eu recorto, deixo as janelas transparentes, encaixo vida e estamina atrás da moldura, coloco o nível no lugar reservado e ajusto o tamanho para o celular.

---

## 18. Folha de botões (teclado, mouse, toque e controles)

Hoje as dicas de controle são texto (`[Espaço] Esquiva`, `ENTER / A: JOGAR`, `ESPAÇO ▶`, a tecla `E` da suprema). Esta folha troca tudo por **ícones de botão** desenhados. O jogo já sabe se o jogador está no teclado ou no controle; com a folha ele também mostra os símbolos do controle certo (letras A/B/X/Y ou formas cruz/círculo/quadrado/triângulo).

Lista fechada (48 células, grade 8x6). As teclas largas ocupam 2 células.

| Linha | Peças |
|---|---|
| 1 | W, A, S, D, E, R, M, ESC |
| 2 | Seta cima, baixo, esquerda, direita, ESPAÇO (larga), ENTER (larga) |
| 3 | SHIFT (larga), tecla vazia, tecla larga vazia, grupo de setas, clique do mouse, toque do dedo |
| 4 | Controle tipo 1: A, B, X, Y, LB, RB, LT, RT |
| 5 | Controle tipo 2: cruz, círculo, quadrado, triângulo, L1, R1, L2, R2 |
| 6 | Menu/Start, Visualizar/Select, Options, Create/Share, analógico esquerdo, analógico direito, direcional, grupo WASD |

Prompt único — copiar e colar inteiro:

```text
Create ONE image: a pixel art BUTTON PROMPT ICON sprite sheet (input glyphs) for a dark
gothic hell-themed 2D action roguelite game. These icons replace on-screen hint text like
"press SPACE to dodge", so each one must be instantly readable at tiny size (shown in game
at 24 to 40 px tall).

=== GLOBAL STYLE (applies to every icon) ===
16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing, NO blur, NO soft
airbrush gradients, NO photorealism, NO 3D render look, NO glossy plastic. Dark gothic
demonic fantasy: every key and button looks like a small relic carved from dark violet
obsidian, with a thin glowing magenta rim. Strong 2-pixel near-black purple outline
(#12020a) around every icon. Light always from the upper left.
Palette: near-black purple (#0b0208, #12061a), dark violet stone (#2a1238, #3d1a52), deep
violet (#6a1fa0, #9b5de5), neon magenta glow (#d61cff, #ff4df0), white-pink highlight
(#ffd6ff), bone white for glyphs (#efe6d8), small crimson accents (#ff0055, #8a0f2a).
Extra colors ONLY on the face buttons where stated below.
CHUNKY UNIFORM PIXEL GRID: draw every small icon as if it were 32x32 art pixels scaled up
8 times (each art pixel = an 8x8 block of identical color), wide icons as 64x32 art pixels
scaled 8 times. Same pixel size on every icon, no fine detail mixed with big blocks.
Glyphs (letters, arrows, symbols) are BIG, bold, blocky, bone white with a 1-pixel dark
outline, centered on the button, filling about 55% of the button face. Use simple blocky
pixel letters, NOT decorative gothic letters: readability first.
NO brand logos, NO company names, NO trademarks anywhere. No watermark, no signature.
No text other than the exact glyph written for each cell.

=== TWO BASE SHAPES (keep them identical across the sheet) ===
KEYCAP (keyboard keys): a square keycap seen slightly from the front: flat top face of
dark violet stone (#3d1a52), a thicker darker front edge at the bottom (#12061a) showing
depth (about 3 art pixels tall), a 1-pixel magenta glowing line along the top-left edges,
tiny crack details. Square corners slightly cut (chamfered). Wide keycaps have the exact
same height, depth and style, just twice as wide.
ORB BUTTON (controller face buttons): a round button like a polished demonic gem set in a
thin dark obsidian ring with 4 tiny spikes at the diagonals, a 2x2 white-pink highlight on
the upper left, darker shade on the lower right.
SHOULDER BUTTONS: a short horizontal rounded bumper plate (bumpers LB/RB/L1/R1) or a taller
curved trigger shape (triggers LT/RT/L2/R2), same obsidian style with magenta rim.

=== CANVAS AND BACKGROUND ===
Canvas 2048x1536 pixels, landscape. The ENTIRE background is solid flat pure magenta
#FF00FF, one single color, no texture, no vignette, no shadow on it, no glow bleeding onto
it, no transparency checkerboard. Invisible grid of 8 columns x 6 rows of 256x256 cells.
Each icon centered in its cell, filling about 70% of the cell height, at least 32 px of
pure #FF00FF around every icon, never touching another cell. Wide icons span exactly 2
cells (512x256) and are centered on those two cells. All icons same baseline, same height
for same kind, same outline thickness, same lighting: they must look like ONE set.

=== ROW 1 — LETTER KEYCAPS (8 cells) ===
1 keycap "W"   2 keycap "A"   3 keycap "S"   4 keycap "D"
5 keycap "E" (this one has a faint magenta inner glow on the top face: it is the ultimate key)
6 keycap "R"   7 keycap "M"   8 keycap "ESC" (three small blocky letters, they must fit)

=== ROW 2 — ARROWS AND WIDE KEYS ===
cells 1-4: four keycaps with one thick blocky arrow each: UP, DOWN, LEFT, RIGHT.
cells 5-6: ONE WIDE keycap SPACE BAR: empty top face with only a small blocky
  "under-bracket" symbol (a horizontal line with short upturned ends) in the center.
cells 7-8: ONE WIDE keycap ENTER: a big blocky "return" arrow (line going down then
  pointing left) in the center, no letters.

=== ROW 3 — WIDE KEYS, BLANKS, MOUSE, TOUCH ===
cells 1-2: ONE WIDE keycap SHIFT: a big hollow blocky upward arrow (outlined arrow with a
  stem) in the center, no letters.
cell 3: EMPTY keycap, same as row 1 but with NOTHING on the top face (blank, for any key).
cells 4-5: EMPTY WIDE keycap, same as SPACE but completely blank.
cell 6: ARROW KEYS CLUSTER: four mini keycaps in an inverted T (one on top, three below),
  each with a tiny arrow, all together fitting in one cell.
cell 7: MOUSE LEFT CLICK: a small dark obsidian computer mouse seen from above, the LEFT
  button glowing neon magenta, the right button dark, a short magenta "click" spark of 3
  tiny lines next to the left button.
cell 8: TOUCH TAP: a bone-white pointing hand / index finger tapping down, with two thin
  magenta concentric ripple arcs under the fingertip.

=== ROW 4 — CONTROLLER TYPE 1 (letter face buttons) ===
1 orb "A" with emerald green gem (#1fbf5a, highlight #8affb0)
2 orb "B" with crimson red gem (#d90429, highlight #ff8095)
3 orb "X" with sapphire blue gem (#1f6fd6, highlight #8ac4ff)
4 orb "Y" with amber yellow gem (#e0a90f, highlight #ffe58a)
(Letters bone white with dark outline, gems still dark and gothic, not toy-like.)
5 bumper "LB"   6 bumper "RB"   7 trigger "LT"   8 trigger "RT"
(left ones tilt slightly left, right ones slightly right; glyphs bone white)

=== ROW 5 — CONTROLLER TYPE 2 (shape face buttons) ===
1 orb, dark obsidian gem, glyph: a CROSS "X" shape drawn as a symbol, light blue (#7fb2ff)
2 orb, dark obsidian gem, glyph: a hollow CIRCLE, light red (#ff6b6b)
3 orb, dark obsidian gem, glyph: a hollow SQUARE, pink (#ff8ad8)
4 orb, dark obsidian gem, glyph: a hollow TRIANGLE, teal green (#4fe0b0)
(Here the gem is dark and only the thick hollow symbol is colored.)
5 bumper "L1"   6 bumper "R1"   7 trigger "L2"   8 trigger "R2"

=== ROW 6 — SYSTEM BUTTONS, STICKS, D-PAD, WASD ===
1 MENU / START: small round-cornered pill button with three short horizontal lines.
2 VIEW / SELECT: small pill button with two overlapping small squares.
3 OPTIONS: small vertical pill button with three short horizontal lines, narrower than 1.
4 SHARE / CREATE: small vertical pill button with a tiny upward arrow above a short line.
5 LEFT STICK: a round thumbstick seen from above, concave top with a ring of grip dots,
  bone white letter "L" in the middle, four tiny magenta arrow marks around it.
6 RIGHT STICK: same as 5 with the letter "R".
7 D-PAD: a plus-shaped directional pad of dark obsidian with a small arrow notch on each
  arm and a tiny magenta gem in the center.
8 WASD CLUSTER: four mini keycaps in an inverted T with tiny letters W (top), A, S, D
  (bottom row), all fitting in one cell.

=== DO NOT ===
Do not draw a full controller or a full keyboard. Do not add hands (except the touch icon),
frames, cards, labels, captions or any text outside the buttons. Do not change the glyph
written for any cell. Do not use brand logos or the exact look of any real console
controller. Do not merge icons, do not let wide keys spill out of their two cells.
Do not use transparency checkerboard; use flat #FF00FF only.
```

**Se o gerador errar** (letras trocadas, células grudadas, tamanhos diferentes): gere em 3 imagens de `canvas 2048x512, 8 columns x 2 rows of 256x256 cells`, colando o estilo, as duas formas base e só duas linhas por vez (1–2, 3–4, 5–6). Letra torta numa tecla não é problema grave: as teclas vazias (linha 3) existem justamente para eu escrever a letra por cima com a fonte do jogo se precisar.

**Já gerado e no jogo** (`art-source/novos/botoes-controle.webp`). Para trocar, gere de novo na mesma ordem e rode `python scripts/cut-button-glyphs.py <imagem> public/assets/sprites/ui/buttons 48`. O script acha as peças sozinho e para com erro se a contagem por linha não bater com a lista acima. Qual ícone cada ação usa fica em `src/config/inputGlyphs.ts`.

## 19. Molduras de carta (uma por raridade)

Antes eram 8 molduras escolhidas carta por carta (gelo numa carta de velocidade, veneno numa de vida). Agora são **5, uma por raridade**, todas no tema inferno e catacumbas: a moldura diz o quão rara a carta é; o tema vem do ícone no encaixe do meio. Os talismãs usam as mesmas (Lendária = Suprema).

| Raridade | Moldura |
|---|---|
| Comum | Ossos e pedra de catacumba, sem brilho |
| Incomum | Ossos com bronze e fogo de alma verde |
| Rara | Ferro e correntes espectrais azuis, caveira encapuzada |
| Épica | Obsidiana com runas violeta e chifres |
| Suprema | Ouro barroco, rubis, asas e fogo do inferno |

Medidas que a arte precisa respeitar (unidade 120x200): pilares em x 0–24 e 96–120; janela de cima x 25–95, y 19–104, lisa e escura (raridade, nome, nível); faixa do meio y 105–127 com encaixe redondo vazio no centro (ícone); janela de baixo x 25–95, y 128–179, lisa e escura (descrição). As 5 com a mesma silhueta e o mesmo layout; fundo magenta `#ff00ff`; 5 lado a lado, da comum à suprema, sem texto.

**Já gerado e no jogo** (`art-source/novos/molduras-cartas.webp`). Para trocar, gere de novo na mesma ordem e rode `python scripts/cut-card-frames.py <imagem> public/assets/sprites/cards`. O script acha as 5 sozinho, reduz todas na mesma escala e centra pela janela, então o texto do jogo continua caindo no lugar. As posições do texto ficam em `UpgradeScene.createCard`; a raridade de cada carta, em `UpgradeCatalog.ts` (`rarity`); moldura, nome e cor de cada raridade, em `CARD_RARITY_THEME` (`theme.ts`).

---

## 20. Folha dos 5 pets dos talismãs (de lado, andar em 2 quadros)

Hoje os pets usam o sprite dos inimigos encolhido (morcego, slime, cão zumbi), e o jogador confunde aliado com monstro. Esta folha dá a cada pet uma cara própria de **aliado**: coleira ou marca dourada, olhos violeta, nada de vermelho-sangue.

**Uma direção só:** todos de perfil, virados para a **direita**. A esquerda o jogo faz espelhando.

**Grade:** 5 linhas (um pet por linha) e 2 colunas (passo A e passo B). Feito no ChatGPT, que já entrega fundo transparente. Se já houver uma versão anterior da folha, **anexe a imagem como referência** para manter o mesmo desenho dos pets.

```text
Create ONE image: a pixel art sprite sheet of 5 pet companions for a dark gothic 16-bit
survival game. TRANSPARENT BACKGROUND (no color, no checkerboard, no floor, no shadow shapes
except the small oval ground shadow under each pet).
If an image is attached, keep EXACTLY the same 5 character designs, colors and collars from
it; only change the camera angle and poses as described below.

LAYOUT: portrait canvas 1024x1536. Grid of exactly 5 ROWS x 2 COLUMNS of equal cells
(512 wide x 307 tall), no grid lines. One ROW = one pet. Column 1 = walk frame A,
column 2 = walk frame B. Each sprite centered in its cell, all feet on the same baseline
(about 85% down the cell), generous empty margin, nothing touches or crosses another cell.

CAMERA: every pet in pure SIDE VIEW (profile), facing and walking to the RIGHT, slight
top-down tilt like a 16-bit action RPG. All 10 sprites face RIGHT. Never front or back view.

ANIMATION: frames A and B of the same pet are identical in size, colors, outline and
position; only legs, wings and body bounce change, so A-B-A-B loops as a smooth walk.

STYLE: 16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing, NO blur,
same chunky pixel density for all 5 pets, hard 1-pixel near-black outline (#12020a),
upper-left light, subtle violet rim light (#c77dff). Friendly ALLIED familiars of a demon
heroine, cute-but-infernal, readable silhouettes, eyes glowing violet (never red), each with
an antique gold (#f3d17a) collar with a small violet gem. Palette: deep violet (#4b1673,
#7b2cbf, #9b5de5), antique gold, bone white (#efe6d8), near-black purple (#1a0a1f), ember
orange only inside mouths. No blood red on the bodies.

RELATIVE SIZE (same pixel density; the Shadow Twin is the size reference, filling about 85%
of its cell height):
 Row 1 - COLLECTOR BAT, small (about 35% of the Twin's height). Chubby dark violet bat with big
   ears, gold collar, glowing violet soul orb held in its feet, seen from the side flying
   right. Frame A wings raised up, frame B wings pushed down. It floats above its shadow.
 Row 2 - HOPPING SLIME, small (about 30% of the Twin's height). Translucent violet jelly blob,
   small bone skull inside, gold ring around it, two cute eyes on the right side of the body.
   Frame A squashed wide and low on the ground, frame B stretched tall and leaning right.
 Row 3 - GUARD HOUND, medium (about 50% of the Twin's height at the shoulder). Lean dark violet
   hellhound pup, bone-white muzzle, chest and paws, small curved horns, glowing mouth, spiked
   gold collar, tail up. Side-view trot: frame A front leg reaching forward and back leg
   pushing back, frame B legs passing under the body.
 Row 4 - CERBERUS PUP, medium-large (about 65% of the Twin's height at the shoulder). Same breed
   and colors as the Guard Hound but bigger and stockier, THREE heads seen in profile, one
   behind the other, staggered so all three snouts are visible pointing right; one gold
   collar. Same trot as row 3.
 Row 5 - SHADOW TWIN, a slim demon girl with small horns and long hair, whole body made of
   dark violet shadow with lighter violet edges, glowing violet eye, shadow smoke wisps
   trailing behind her, small gold rune on the chest. Profile walk to the right: frame A
   front leg forward, frame B legs together mid-step, arms swinging.

No text, labels, numbers, frames or backgrounds. Exactly 10 sprites, all facing right.
```

**Se o ChatGPT errar a grade ou virar algum pet de frente:** peça um pet por imagem (`canvas 1024x512, 1 row x 2 columns`), colando o bloco STYLE e a linha daquele pet.

**Gêmea Sombria (linha 5):** se ficar estranha, eu uso o sprite da própria Nixy pintado de sombra no jogo e essa linha não faz falta.

**Já gerado e no jogo** (`art-source/novos/pets-talismas.jpg`, feito no Gemini com fundo verde `#00FF00` e borda branca fina). Para trocar, gere de novo na mesma ordem (morcego, slime, cão, cérbero, gêmea; passo A à esquerda) e rode `python scripts/cut-pets.py <imagem> public/assets/sprites/pets`. O script tira o verde, acha as 5 linhas pelos espaços vazios e salva `pet-<nome>-0/1.png` no tamanho final; as alturas de cada pet ficam no topo do script. O contorno branco de 1 pixel em volta vem do código (`BasePet`).

---

## 21. Gêmea Sombria: folha própria (parada, andando e atacando)

A Gêmea dispara um Disparo de Almas mais fraco quase a cada 1 segundo, mas só tinha o andar: parecia uma estátua do lado da heroína. Esta folha dá a ela respiração parada e um gesto de ataque, que o jogo toca **cada vez que ela atira**, virada para o monstro.

**Grade:** 4 colunas x 3 linhas. Linha 1 = parada, linha 2 = andando, linha 3 = ataque (4 quadros cada). Todas de perfil, viradas para a **direita** (a esquerda sai espelhando). Anexe a folha dos pets (`art-source/novos/pets-talismas.jpg`) como referência de estilo. A primeira tentativa veio sem contorno, com sombra no chão e com o ataque fraco (esfera trocando de mão, estrela rosa no fim); este prompt corrige os três.

```text
Create ONE image: a pixel art animation sprite sheet of ONE character, the SHADOW TWIN from
the bottom row of the attached pet sheet. Copy her design EXACTLY from that reference.

=== CHARACTER ===
A slim demon girl made entirely of living shadow: dark violet body (#2a1240 to #4b1673) with
lighter violet edge highlights (#7b2cbf), two small curved horns, long flowing hair that
dissolves into shadow smoke wisps behind her, one glowing violet eye (#c77dff), a small
antique gold rune (#f3d17a) on the chest. Same proportions in every frame, about 400 px tall.

=== OUTLINE (very important, same as the attached pet sheet) ===
Every sprite has a clean, continuous, pure white (#FFFFFF) pixel outline, 3 pixels thick,
hugging the outer silhouette: around the horns, hair, smoke wisps, arms, legs and the magic
effects. Hard pixel edges, no glow, no blur, no gaps in the outline.

=== NO SHADOW ===
NO ground shadow, NO oval under the feet, NO floor, NO cast shadow of any kind. The character
floats on the plain background; only her feet mark the baseline.

=== STYLE ===
16-bit pixel art, hand-placed pixels, hard edges, NO blur, NO soft glow halos, NO
anti-aliasing, same chunky pixel density as the attached image.

=== CAMERA ===
Pure SIDE VIEW (profile), facing and moving to the RIGHT in every frame. Never front or back.

=== LAYOUT ===
Landscape canvas 2048x1536. Grid of exactly 4 COLUMNS x 3 ROWS of equal 512x512 cells, no grid
lines. Character centered in each cell, feet on the same baseline (about 90% down the cell),
same size in every cell, at least 40 px of empty background between frames, nothing crosses
into another cell.

Row 1 - IDLE (4 frames, calm breathing loop): frame 1 neutral; frame 2 chest and shoulders
  rise 2 px; frame 3 highest point, eye glow brighter; frame 4 coming back down. Feet do not
  move. Hair tips and smoke wisps drift a little differently in each frame.

Row 2 - WALK (4 frames, smooth loop to the right): frame 1 right leg forward, frame 2 legs
  passing under the body, frame 3 left leg forward, frame 4 legs passing. Arms swing opposite
  to the legs. Body stays upright (no leaning back and forth). Hair and smoke trail behind.

Row 3 - ATTACK, a fast shadow-magic throw. ALWAYS the FRONT arm (the arm closer to the
  viewer), the same arm in all 4 frames:
  frame 1 WIND-UP: she twists back, front arm pulled behind her hip, a small swirl of dark
    violet shadow smoke gathering around that hand;
  frame 2 CHARGE: the smoke condenses into a soul flame orb in that hand: a violet-magenta
    fireball (#9b5de5 outer flame, #e0aaff hot core) with flickering flame tongues trailing
    back, the size of her head; her eye flares bright;
  frame 3 RELEASE: front arm thrust straight forward to the right, open palm; the soul flame
    leaves the palm as a stretched comet shape with 3 short speed streaks behind it, and a
    thin violet ring shockwave around the wrist (no star burst, no pink sparkle);
  frame 4 RECOVER: arm coming back to the side, 3 or 4 small violet flame wisps fading
    upward from the palm.
  The orb and comet use only the violet-magenta flame colors above and also get the white
  outline.

=== BACKGROUND ===
Fill the entire background with ONE solid flat color, pure chroma green RGB (0, 255, 0) /
#00FF00, perfectly uniform: no texture, no noise, no gradient, no vignette, no shadow, no
grid lines. Pure green must not appear anywhere on the character or the effects.

No text, labels, numbers or frames. Exactly 12 sprites, all facing right, all with the white
outline, none with a ground shadow.
```

**Se o gerador errar:** peça uma linha por vez (`canvas 2048x512, 1 row x 4 columns of 512x512 cells`), anexando a folha dos pets e colando tudo menos as linhas das outras animações.

**Correção só do ataque** (as linhas 1 e 2 saíram boas; o fogo mudava de cor a cada quadro e o cometa voava longe da mão, o que duplicaria o tiro que o jogo já desenha). Anexe a folha gerada e peça:

```text
Edit the attached sprite sheet. Keep rows 1 and 2 EXACTLY as they are (pixel for pixel).
Redraw ONLY row 3 (the 4 attack frames), same character, same white outline, same size,
same baseline, same green #00FF00 background, facing right.

The magic effect in row 3 must use EXACTLY this 4-color palette and nothing else, identical
in all 4 frames: dark #4b1673, mid #7b2cbf, bright #c77dff, core #f3e8ff. No pink, no
magenta, no blue, no other purples. The effect is a soul flame: dark at the edges, mid
around it, bright inside, a small core at the center.
The effect always stays at or touching her FRONT hand (the arm closer to the viewer); it
never flies away from the hand (the game draws the flying projectile itself).
 frame 1 WIND-UP: front arm pulled back behind her hip, a small flame (fist size) lit in
   that hand.
 frame 2 CHARGE: front arm still back, the flame grows to the size of her head, flame tongues
   pointing up, her eye glows bright.
 frame 3 RELEASE: front arm thrust straight forward to the right, open palm; a short flame
   burst at the palm, stretched forward like a cone, about one head long, with a thin ring
   of the same colors around the wrist.
 frame 4 RECOVER: arm lowering, 3 small flame wisps of the same colors rising from the palm.
The flame gets the same 3-pixel white outline as the character.
```

Se só a cor sair diferente, me mande assim mesmo: eu repinto o fogo no recorte com essas 4 cores, igual nos 4 quadros.

**Já gerado e no jogo, sem a animação de ataque** (decisão do dono: ela só atira, então o gesto não compensa). Usamos só as linhas 1 (parada) e 2 (andando) de `art-source/novos/gemea-sombria.jpg`, e o tiro dela é uma imagem à parte, `art-source/novos/gemea-tiro.webp` (chama roxa com rastro, cabeça para a direita, fundo verde). Para trocar, rode `python scripts/cut-twin.py <folha> <tiro> public/assets/sprites/pets`. O jogo vira a Gêmea para o monstro a cada tiro.

---

## 22. Ícones dos 15 talismãs (folha única, 5 x 3)

Os talismãs usavam ícones emprestados de outras coisas (o Pilar do Inferno era o meteoro, que parecia um coco) e os pets apareciam pequenos e de lado na carta. Esta folha dá a cada talismã um **ícone próprio de carta**: um objeto ou retrato grande, de frente, bem legível dentro da janela da moldura.

**Grade:** 3 linhas (pets, armas, ativos) e 5 colunas (comum → lendário). Quanto mais à direita, mais rico o ícone (mais brilho, ouro e detalhe), mas todos com o mesmo tamanho e a mesma densidade de pixel. Feito para o mesmo fluxo das últimas folhas (fundo verde `#00FF00` e borda branca). Se possível, **anexe a folha dos pets** (`art-source/novos/pets-talismas.jpg`) para a linha 1 manter a cara deles.

```text
Create ONE image: a pixel art sheet of 15 square game ICONS for the "talismans" of a dark
gothic 16-bit survival game. Each icon is shown big inside an ornate card frame in the game,
so it must read instantly at small size: ONE clear subject per icon, bold silhouette,
front or 3/4 front view, no scenery behind it.
If an image of pets is attached, the 5 pets in ROW 1 must keep exactly those character
designs, colors and gold collars; only the pose and camera change (see ROW 1).

=== LAYOUT ===
Landscape canvas 2000x1200. Invisible grid of exactly 3 ROWS x 5 COLUMNS of equal square
cells (400x400). No grid lines, no frames, no boxes, no labels.
Each icon is centered in its cell and fills about 70% of the cell (about 280x280), so there is
a WIDE empty green gap between neighbours. Nothing touches or crosses into another cell:
no sparks, smoke or trails crossing the gap.
All 15 icons share the same visual size: a small subject (bat, slime) is drawn closer/larger,
a big subject (pillar, three-headed dog) is framed tighter, so every icon fills its cell the
same way. Keep every icon roughly as wide as it is tall (square-ish silhouette); a tall
subject like a pillar of fire still stays inside the square.
Columns = rarity, left to right: COMMON, UNCOMMON, RARE, EPIC, LEGENDARY. Higher rarity =
more glow, more antique gold detail and more dramatic light, never a bigger icon.

=== STYLE (same for all 15) ===
16-bit pixel art, hand-placed pixels, big chunky pixels (each icon about 64x64 real pixels
scaled up), crisp hard edges, NO anti-aliasing, NO blur, NO soft gradients, NO painterly
texture. Hard near-black outline (#12020a) around every shape, then an outer WHITE outline
about 3 pixels thick around the whole icon silhouette (sticker style), the same thickness on
all 15. Light from the upper left, subtle violet rim light (#c77dff) on the right edges.
Palette: deep violet (#4b1673, #7b2cbf, #9b5de5), antique gold (#f3d17a), bone white
(#efe6d8), near-black purple (#1a0a1f), crimson (#ff0055), ember orange (#ff7a1a),
white-hot (#fff4d6). Pets and allies use violet and gold, never blood red on their bodies;
eyes of allies glow violet, never red.

=== ROW 1: PETS (allied familiars, cute-but-infernal, 3/4 FRONT view portrait, looking at
the viewer, head and body visible, each with an antique gold collar and a small violet gem) ===
 1 COMMON - COLLECTOR BAT: chubby dark violet bat with big ears, wings spread wide in a
   V, holding a glowing green soul gem with its little feet, happy fangs.
 2 UNCOMMON - HOPPING SLIME: translucent violet jelly blob caught mid-bounce, a small bone
   skull floating inside, two cute eyes, a few violet droplets splashing below it,
   gold ring collar around its middle.
 3 RARE - GUARD HOUND: lean dark violet hellhound pup sitting proud, bone-white muzzle and
   chest, small curved horns, glowing ember mouth, spiked gold collar, ears up.
 4 EPIC - CERBERUS PUP: stocky violet three-headed puppy, all three heads clearly visible side
   by side (left head growling, middle head howling, right head tongue out), one wide gold
   collar joining them, small embers around.
 5 LEGENDARY - SHADOW TWIN: bust portrait (head and shoulders, waist up) of a slim demon girl
   with small horns and long flowing hair, her whole body made of dark violet shadow with
   lighter violet edges, one glowing violet eye, shadow smoke wisps rising from her hair,
   small gold rune glowing on her chest, one open palm raised with a small violet soul flame.

=== ROW 2: WEAPONS (one object or effect, no character) ===
 6 COMMON - CHAIN SPARK: a jagged violet-white lightning bolt zigzagging through three small
   floating soul orbs, linking them like the links of a chain.
 7 UNCOMMON - BONE SPIKES: three sharp curved bone spikes bursting up out of a cracked dark
   stone floor slab, stone chips flying, the middle spike tallest.
 8 RARE - BLACK ICE RING: a ring of jagged black ice crystals with shards pointing outward,
   pale cyan frost glowing inside the ring (#a8f0ff, the only blue allowed), cold mist.
 9 EPIC - EYE OF THE ABYSS: a single huge demonic eye with a violet iris and a vertical slit
   pupil, set in a baroque antique gold eyelid frame with small gold spikes, a crimson beam
   of light leaving the pupil and curving around the eye in a circular arc.
 10 LEGENDARY - HELL PILLAR: a massive vertical column of hellfire slamming down from the
   top of the cell into the ground, white-hot core, crimson and ember-orange flame walls,
   a ring of molten cracks and flying rocks at the base. It reads clearly as a PILLAR of fire,
   never as a round rock or ball.

=== ROW 3: ACTIVE POWERS (one object or effect, no character) ===
 11 COMMON - SHADOW BURST: a burst of dark violet shadow energy exploding outward from a small
   bright core, with a clean shockwave ring and small shadow shards pushed outward.
 12 UNCOMMON - BONE SHIELD: a round shield built from interlocked bones and ribs, a small
   horned skull boss in the center, gold rivets, one glowing violet crack.
 13 RARE - ABYSS VORTEX: a spiral black hole seen from the front, violet and magenta swirl
   arms curling into a pitch-black center, tiny soul sparks and stones being sucked in.
 14 EPIC - BLOOD HEART: an anatomical demon heart, crimson with glowing veins, wrapped in
   black thorns, a ring-shaped wave of blood splashing out around it.
 15 LEGENDARY - METEOR RAIN: four flaming meteors falling diagonally in parallel from the
   upper right, long fire trails, the lowest one exploding in a small impact flash at the
   bottom left. Clearly several meteors, not one ball.

=== BACKGROUND ===
Fill the entire background with ONE solid flat color, pure chroma green RGB (0, 255, 0) /
#00FF00, perfectly uniform: no texture, no noise, no gradient, no vignette, no shadow, no
grid lines. Pure green must not appear anywhere inside the icons.

No text, letters, numbers, labels, card frames or borders. Exactly 15 icons in the
3 x 5 grid, in the order above (left to right, top to bottom).
```

**Se o gerador errar a grade ou juntar ícones:** peça uma linha por vez (`canvas 2000x400, 1 row x 5 columns of 400x400 cells`), colando LAYOUT, STYLE, BACKGROUND e só a linha que falta.

**Depois de gerar:** salve como `art-source/novos/talismas.jpg` e me avise. Eu recorto, coloco cada ícone na carta e **encaixo dentro da janela da moldura** (hoje o ícone é dimensionado por uma caixa maior que a janela, por isso vazava).

**Já gerado e no jogo** (`art-source/novos/talismas.jpg`). Para trocar, gere de novo na mesma ordem e rode `python -I scripts/cut-talismans.py`.

---

## 23. O talismã que evolui (revelação do prêmio do minichefe, 5 raridades)

A revelação deixa de usar as molduras de carta. Na tela aparece um **talismã de verdade** (um amuleto) flutuando. A cada toque ele **evolui** para a raridade seguinte, ficando mais épico, até chegar à raridade sorteada. No último toque ele **racha e se abre**, e no lugar dele aparece o ícone do talismã ganho (folha da seção 22, `art-source/novos/talismas.jpg`) flutuando, com nome, raridade e descrição embaixo.

**Grade:** 2 linhas x 5 colunas (comum → lendário). Linha 1 = o talismã inteiro de cada raridade. Linha 2 = o mesmo talismã rachando, com luz saindo (o quadro antes de abrir). **Fundo magenta**: a pedra do incomum é verde e sumiria num fundo verde.

```text
Create ONE image: a pixel art sheet of a single magical TALISMAN (a demonic amulet / medallion)
shown in 5 evolution stages, for the reward screen of a dark gothic 16-bit survival game.
The SAME talisman evolves from humble to legendary: same core shape every time, each stage adds
ornaments, glow and drama. It is an object floating in the air, front view, perfectly
symmetrical left/right, no hand, no character, no scenery.

=== LAYOUT ===
Landscape canvas 2000x800. Invisible grid of exactly 2 ROWS x 5 COLUMNS of equal square cells
(400x400). No grid lines, no frames, no boxes, no labels.
Columns = rarity, left to right: COMMON, UNCOMMON, RARE, EPIC, LEGENDARY.
ROW 1 = the talisman whole and intact at that rarity.
ROW 2 = the SAME talisman as directly above it, at the moment it bursts open (see ROW 2).
THE CORE NEVER MOVES: in all 10 sprites the round central medallion with its gem is the same
size (about 40% of the cell width) and sits at exactly the same spot (center of the cell), so
the game can swap one stage for the next without the talisman jumping. Higher stages only add
things AROUND that core (frame, spikes, horns, wings, flames). Common fills about 50% of its
cell; each stage grows a little; the legendary, with spread wings, fills about 90% of the cell
width. Nothing touches or crosses into another cell, generous empty margin everywhere.

=== THE TALISMAN (shared by all stages) ===
A round medallion: a thick circular frame holding one big faceted gem in the center, a small
loop on top with a short chain (3 or 4 links) going up. The GEM COLOR is the rarity color and
must read instantly:
 COMMON gem: dull silver-grey (#cbd5e1), barely glowing.
 UNCOMMON gem: emerald green (#4ade80), soft glow.
 RARE gem: sky blue sapphire (#38bdf8), bright glow.
 EPIC gem: amethyst violet (#c084fc), strong pulsing glow.
 LEGENDARY gem: blazing gold (#ffd700) with a white-hot core and a tiny hellfire flicker inside.

=== ROW 1: EVOLUTION (intact) ===
 1 COMMON: plain dark iron frame, a few scratches, simple riveted rim, small iron chain.
   Humble and a bit worn. No wings, no flames.
 2 UNCOMMON: frame becomes aged bronze with small engraved runes around the rim, two short
   bone spikes on the left and right sides, chain in bronze.
 3 RARE: frame of dark blued steel with four sharp points (top, bottom, left, right) like a
   compass star, the runes on the rim now glow faint sky blue, two small curled bone horns
   on top beside the chain loop.
 4 EPIC: frame of black obsidian trimmed with antique gold (#f3d17a), two demonic horns curving
   up from the top, a pair of small bat wings spread at the sides, wisps of violet flame
   rising from the rim, tiny violet sparks around it.
 5 LEGENDARY: grand baroque antique gold frame with filigree and a small crown of horns on
   top, a pair of LARGE demon wings fully spread (feathered-and-bony, gold edges, dark crimson
   membrane), small rubies set in the frame, a ring of short golden light rays behind the
   medallion, floating embers. Majestic, the most detailed sprite of the sheet.

=== ROW 2: BURSTING OPEN (one per rarity, same design as the sprite above it) ===
The gem has cracked across with bright jagged cracks, and light of the gem's color is blasting
out: short straight beams radiating from the gem in all directions, a few gem shards
flying outward, the frame and ornaments unchanged and still in place. The beams stay inside
the cell. Common: a weak grey glow and 4 short beams. Each rarity stronger, until the
legendary: blinding gold-white light, many beams, embers everywhere.

=== STYLE (same for all 10) ===
16-bit pixel art, hand-placed pixels, big chunky pixels, crisp hard edges, NO anti-aliasing,
NO blur, NO soft gradients, NO painterly texture. Hard near-black outline (#12020a) around
every shape, then an outer WHITE outline about 3 pixels thick around the whole silhouette
(sticker style), the same thickness on all 10 sprites. Light from the upper left. Same pixel
density as a set of 64x64 game icons scaled up. Palette: the 5 gem colors above, antique gold
(#f3d17a), dark iron and bronze, bone white (#efe6d8), near-black purple (#1a0a1f),
crimson (#ff0055), ember orange (#ff7a1a), white-hot (#fff4d6). The glow around the gem is
drawn as solid pixel rings and beams, never as a soft blurry halo.

=== BACKGROUND ===
Fill the entire background with ONE solid flat color, pure magenta RGB (255, 0, 255) /
#FF00FF, perfectly uniform: no texture, no noise, no gradient, no vignette, no shadow, no grid
lines. Pure magenta and hot pink must not appear anywhere on the talismans.

No text, letters, numbers, labels or borders. Exactly 10 sprites in the 2 x 5 grid.
```

**Se o gerador errar a grade:** peça uma linha por vez (`canvas 2000x400, 1 row x 5 columns of 400x400 cells`), colando tudo menos a linha que não é a pedida. Se a linha 2 não sair boa, me mande só a linha 1: eu faço a explosão de luz por código.

**Depois de gerar:** salve como `art-source/novos/talisma-evolucao.png` (ou `.jpg`) e me avise.

**Já gerado e no jogo** (`art-source/novos/talisma-evolucao.jpg`, fundo magenta). Para trocar, gere de novo na mesma ordem e rode `python -I scripts/cut-talismans.py` (recorta esta folha e a dos ícones).

---

## 24. Tela de escolha de capítulo (10 painéis lado a lado)

A tela nova já está no jogo. Arte de fundo: Capítulos I e II prontos. Molduras e peças ainda desenhadas por código. São duas coisas para gerar:

- **A) A arte de fundo de cada capítulo** (você faz, uma por capítulo).
- **B) Uma folha de peças da interface** (moldura, cadeado, selo, placa do tempo), para trocar o que hoje é desenhado por código.

### A) Arte de fundo de cada capítulo

**Como a tela usa:** o painel aberto mostra a imagem inteira (cerca de 430 x 470 na tela); fechado, mostra só uma **faixa vertical do meio** (uns 18% da largura). Então:

- **Tamanho:** paisagem 16:9, como as dos Capítulos I e II (2000 x 1116 funciona bem). O jogo usa a mesma imagem no fundo da tela inteira e recortada dentro do painel.
- **O rosto e o tronco do chefe ficam na faixa central** (o meio da imagem, de cima a baixo). É o que aparece com o painel fechado.
- **Topo (10%) escuro e limpo:** ali entra o "CAPÍTULO II".
- **Metade de baixo mais escura e com menos detalhe:** ali entram nome, chefe, resumo e melhor tempo por cima.
- Sem texto, sem moldura (a moldura é da tela), fundo pintado (não transparente).
- Salve em `art-source/novos/capitulos/capitulo-01.png` ... `capitulo-10.png` (o número com 2 dígitos).

Prompt (troque o trecho em MAIÚSCULAS pelo chefe do capítulo):

```text
Pixel art key art for a chapter select screen of a dark gothic 16-bit survival game set in hell.
LANDSCAPE canvas 2000x1116 (16:9). One boss character, dramatic and menacing, shown from the waist or
knees up, facing the viewer, centered horizontally.

COMPOSITION (strict, the game crops this image):
- The boss's head and chest sit exactly in the MIDDLE VERTICAL STRIP of the image (the central
  20% of the width), between 15% and 55% of the height. Wings, arms, weapons and hair may spread
  to the sides, but the face is never off-center.
- Top 10% of the image: dark and empty (only sky / smoke / ceiling).
- Bottom 45%: darker and calmer (shadowed floor, fog, the lower body fading into darkness), with
  no bright details, because text is printed over it.
- Strong rim light from behind the boss in the chapter's signature color, dark vignette in the
  corners, a few floating embers or particles.

BOSS: DESCRIBE THE BOSS HERE (example: "Empress Rosalin, a succubus queen with long silver-violet
hair, curved horns, large bat wings in deep crimson, black and violet outfit, confident smirk,
pink-crimson rim light, gothic catacomb pillars behind her").

STYLE: 16-bit pixel art, hand-placed pixels, big readable pixels, crisp hard edges, NO
anti-aliasing, NO blur, NO soft airbrush gradients (use dithering and stepped shading instead),
limited palette: crimson (#ff0055), deep violet (#4b1673, #7b2cbf, #9b5de5), antique gold
(#f3d17a), bone white (#efe6d8), near-black purple (#12020a) and the chapter's accent color.
Painted background (not transparent). No text, no letters, no logo, no frame, no border.
```

Exemplos de trecho do chefe para os dois capítulos que já existem:

- **Capítulo I (Rosalin):** `Empress Rosalin, a succubus queen with long silver-violet hair, curved horns, large bat wings with crimson membranes, black and violet outfit, confident smirk, pink-crimson rim light, ruined gothic catacomb pillars and candles behind her`
- **Capítulo II (Azazel):** `Azazel the fallen angel, tall and gaunt, pale skeletal face with a crown of black horns, tattered dark robes and broken black-feathered wings, glowing violet eyes, a giant skeletal hand raised, violet and teal rim light, floating skulls and a pitch-black void behind him`

### B) Folha única com todas as peças da interface (16 peças)

As artes de fundo de cada capítulo já estão no jogo (`capitulo-01.jpg` e `capitulo-02.jpg`, formato paisagem, chefe no meio). Esta folha troca **tudo** que hoje é desenhado por código: molduras, placas, cadeado, selo, botões, setas e o fundo dos capítulos que ainda não saíram.

```text
Create ONE image: a professional pixel art UI kit sheet for the CHAPTER SELECT screen of a dark
gothic 16-bit survival game set in hell (same art direction as Castlevania / Blasphemous menus:
ornate, heavy, carved iron and antique gold, demonic details). Landscape canvas 2400x1600.
16 separate pieces in THREE ROWS. Every piece is separated from its neighbours by a WIDE empty gap
(at least 80 px of background). Nothing touches, nothing overlaps. NO TEXT, NO LETTERS, NO NUMBERS
anywhere: every plate and button is EMPTY (the game writes the text on top).

=== ROW 1 (top, five TALL pieces, each 320 wide x 880 tall, side by side) ===
 1. PANEL FRAME - NORMAL: a tall vertical frame, ONLY THE BORDER is drawn, the whole inside is
    EMPTY background green. Border 28 px thick: blackened iron with a deep violet (#4b1673) bevel and
    a thin lighter violet (#9b5de5) inner line. The 4 CORNERS have gothic ornaments (thorn curls and a
    tiny bat wing) that fit inside a 72x72 square at each corner. The 4 STRAIGHT EDGES between the
    corners are plain and identical all along (they will be stretched), no ornament in the middle.
 2. PANEL FRAME - SELECTED: exactly the same shape and thickness as piece 1, but polished antique
    gold (#f3d17a, #ffd60a) with small crimson (#ff0055) gems set in the 4 corner ornaments and a
    short crimson glow line just outside the border. Inside EMPTY. Plain straight edges.
 3. PANEL FRAME - LOCKED: same shape and thickness as piece 1, but rusted grey iron, cold and dull,
    with short broken chain links hanging from the 4 corners. Inside EMPTY. Plain straight edges.
 4. COMING SOON BACKGROUND: a fully painted (opaque) vertical panel 320x880: dark carved stone wall
    of a hell cathedral, a large faint engraved demonic sigil in the middle, cracks with very dim
    violet light, darker toward the bottom. No border (the frame goes on top).
 5. SEALED CHAINS: two heavy dark iron chains crossing in a big X from corner to corner of the
    320x880 area, with a large demonic padlock where they cross (in the upper middle). Only the
    chains and the padlock are drawn, the rest is background green.

=== ROW 2 (middle, four WIDE plates, all EMPTY inside) ===
 6. SCREEN TITLE PLAQUE: wide ornate horizontal plaque 760x150, dark violet stone with an antique gold
    border, a horned skull with small bat wings on top center, gothic points on the left and right
    ends. Empty middle.
 7. CHAPTER HEADING RIBBON: horizontal banner 520x110, crimson cloth (#8a0f2e, #ff0055 highlights)
    with folded ends and a thin gold trim; empty middle.
 8. BEST TIME PLATE: small horizontal plate 440x90, dark violet with thin gold border and a small gold
    hourglass with red sand on its LEFT end; rest empty.
 9. TEXT PANEL: wide dark translucent-looking plate 500x260 (paint it as solid very dark violet
    #12061b with a carved gothic gold top border and plain bottom), where the chapter summary sits.

=== ROW 3 (bottom, seven SMALL pieces) ===
10. BUTTON - NORMAL: hexagonal gothic button 380x100, dark violet with silver-violet border, empty.
11. BUTTON - SELECTED: same button, gold border, inner crimson glow, empty.
12. NUMERAL BADGE - UNLOCKED: small shield-shaped badge 130x130, antique gold border, dark crimson
    center, empty (a roman numeral goes on it).
13. NUMERAL BADGE - LOCKED: the same badge in dull grey iron with a dark grey center, empty.
14. PADLOCK: large demonic padlock 170x190, front view, blackened iron, a glowing violet keyhole
    shaped like an inverted drop, a small horned skull engraved on the body.
15. CLEARED SEAL: round crimson wax seal 160x160 stamped with a horned skull, gold rim, one wax drip.
16. ARROW: one ornate gold arrow pointing RIGHT, 90x130, gothic spear-tip shape with a small crimson
    gem (the game mirrors it for left).

STYLE (all pieces): 16-bit pixel art, hand-placed pixels, crisp hard edges, NO anti-aliasing,
NO blur, NO soft gradients (use dithering and stepped shading), hard near-black outline (#12020a)
around every piece, light from the upper left. Limited palette: deep violet (#4b1673, #7b2cbf,
#9b5de5), antique gold (#f3d17a, #ffd60a), crimson (#8a0f2e, #ff0055), iron greys, bone white
(#efe6d8), near-black purple (#12020a). All pieces share the same pixel size and the same light.

BACKGROUND: fill the entire background with ONE solid flat color, pure chroma green RGB (0, 255, 0)
/ #00FF00, perfectly uniform: no texture, no noise, no gradient, no shadow, no grid lines. Pure green
must not appear anywhere on the pieces (the insides of the three frames are background green).
```

**Se o gerador errar a grade ou juntar peças:** peça uma linha por vez (`canvas 2400x1000, only ROW 1` / `canvas 2400x500, only ROW 2` / `canvas 2400x400, only ROW 3`), colando a linha pedida, STYLE e BACKGROUND.

**Depois de gerar:** salve a folha como `art-source/novos/capitulos-ui.png` e as artes como `art-source/novos/capitulos/capitulo-NN.png`, e me avise. Eu recorto, troco as molduras desenhadas por código pelas peças (a moldura estica só pelas bordas retas) e ligo cada arte no seu capítulo em `src/config/chapterCatalog.ts`.

---

## 25. Prompt fixo: estilo visual novel (cenas e retratos) + aparência da Nixy

### O que as artes atuais têm em comum (análise)

Referências: as 6 cenas da abertura (`public/assets/scenes/intro/`), as 5 do fim do Capítulo 1 (`public/assets/scenes/chapter1/`) e os retratos (`public/assets/sprites/prologue/portrait-*.png`). Cópias para anexar ficam em `art-source/referencias/`.

- **Pixel art moderna em alta resolução**, não 16-bit de verdade: a grade é fina (cada pixel da arte vale 2 a 3 pixels da tela, desenho de uns 640 a 900 px de largura). Dá para ver os degraus nas bordas, mas o rosto tem bastante detalhe.
- **Sombra em blocos de cor** (3 a 5 tons por material) e **pontilhado (dithering)** só nas transições grandes: o cone de luz da lâmpada, o céu, a fumaça. Nada de degradê liso.
- **Contorno escuro colorido nos personagens** (roxo-escuro, vinho; nunca preto puro). O fundo quase não tem contorno, para o personagem saltar.
- **Rosto de anime** com olhos grandes e marcados, mas com um toque grotesco e de humor ácido (a Nixy de olho X e boca de abóbora).
- **Cabelo e pano em mechas grandes** com reflexos pontudos de 1 a 2 pixels.
- **Uma fonte de luz que manda na cena** (lâmpada âmbar no escritório; céu vermelho no inferno) e uma **luz de recorte** colorida na borda dos personagens.
- **O personagem é sempre a coisa mais saturada da imagem.** O cenário é dessaturado e escuro (azul-acinzentado ou vermelho queimado), e o magenta do cabelo da Nixy é o ponto de cor.
- **Enquadramento de cinema** em 16:9: close no terço esquerdo com o outro personagem ao fundo à direita, câmera baixa com objeto em primeiro plano, plano aberto mostrando o ambiente. O primeiro plano desfocado continua pixelado (Intro 3).
- **Os retratos de diálogo são um degrau mais simples** que as cenas: pixel mais grosso, contorno de 1 pixel bem fechado, sombra em 3 tons, recortados, da cintura para cima.

### Como usar

1. Cole o bloco **ART STYLE** (sempre igual).
2. Cole o bloco do **formato**: **CENA** (imagem de tela cheia) ou **RETRATO** (personagem recortado para o diálogo). Nunca os dois.
3. Se a Nixy aparece, cole o bloco **NIXY**. Outro personagem: escreva um bloco no mesmo formato (veja o fim desta seção).
4. Se for cena, cole **um clima** (inferno vermelho, escritório do inferno ou dimensão violeta) ou escreva o seu no mesmo formato.
5. Escreva a cena no fim.
6. Se o gerador aceitar imagem de referência, anexe `art-source/referencias/estilo-cena-01-closeup.jpg` e `estilo-cena-03-escritorio-perto.jpg` (cena) ou `public/assets/sprites/prologue/portrait-carlos.png` (retrato).

Salve em `art-source/novos/` e me avise. Eu corto, ajusto o tamanho e coloco no jogo.

```text
=== ART STYLE (fixed, always paste) ===
Modern high-resolution PIXEL ART illustration, like a cutscene / visual novel CG of a polished
indie pixel-art game. Built on a visible pixel grid: one art pixel = 2 to 3 screen pixels (art
about 640-900 px wide, upscaled with nearest neighbour), every edge a crisp stair-step.
NO anti-aliasing, NO smooth airbrush gradients, NO painterly brush strokes, NO photographic,
3D-render or vector look.
SHADING: flat clusters of color, 3 to 5 tones per material (base, shadow, deep shadow, highlight,
rim light). Ordered checkerboard / Bayer DITHERING only on large transitions: light cones, glows,
sky, smoke, fog. Hair and cloth as big readable clumps with sharp 1-2 pixel highlights.
LINES: characters have a clean dark COLORED outline (deep plum, wine or navy, never pure black),
with a thin colored rim light on the edge facing the light. Backgrounds have softer, sparse
outlines so the characters pop.
FACES: anime-influenced, large expressive eyes with heavy lashes, sharp chin, but slightly
grotesque and darkly comedic. Strong readable acting: clear emotion in eyebrows, eyes and hands.
LIGHT: ONE dominant motivated light source per scene, everything else falls into dark shadow.
COLOR: the background is desaturated, dark and low in contrast; the characters are the most
saturated and contrasted thing in the image. Saturated color only where the eye should go.
Depth of field, when used, stays pixel art: blocky, chunky out-of-focus shapes, never a smooth
photographic blur.
NEVER: text, letters, numbers, logos, watermark, signature, UI, speech bubbles, frames or borders,
extra or fused fingers, chibi proportions, glossy 3D look, smooth vector shading.
```

```text
=== FORMAT: SCENE (full-screen CG) ===
Widescreen 16:9 full scene, 1920x1080, edge to edge, cinematic composition. Use one of these
framings: close-up of the main character in the LEFT third with the other character smaller in
the RIGHT half in the background; low camera with a large foreground object (boots, desk, paper
stacks) partly cropped by the frame; medium shot centered; or a wide establishing shot showing
the room. Keep a clear foreground, middle ground and background. Leave the bottom 20% of the
image calm and not too busy (a dialogue box is drawn over it).
```

```text
=== FORMAT: PORTRAIT (dialogue sprite) ===
Single character dialogue portrait for a visual novel, waist up (or full body if the pose needs
it), 3/4 view turned toward the LEFT side of the image, clearly acting the requested emotion.
Slightly simpler than a cutscene: chunkier pixels (one art pixel = 3 screen pixels, character
about 300-400 px tall before upscaling), a closed 1-pixel dark colored outline around the whole
silhouette, 3 to 4 cel-shading tones, light from the upper LEFT, no dithering on the character.
Adult proportions, head a bit large for readability (about 3 heads tall from waist), NOT chibi.
Background: solid flat pure green #00FF00, one single color, no shadow, no glow, no ground,
no other objects. Nothing of the character touches the image edges. Do not use #00FF00 inside
the character.
```

```text
=== MOOD: HELL WASTELAND (red) ===
Burnt blood-red sky with thick dark smoke clouds and drifting black smoke columns, cracked
black volcanic ground with thin glowing lava veins and floating embers, jagged dark-red rocks.
Palette: crimson (#b3121b, #6e0b12), near-black red (#2a0608), ember orange (#ff5a1f) only on
lava and sparks. Everything red-tinted, the characters keep their own colors.
```

```text
=== MOOD: HELL OFFICE (dim corporate) ===
A cramped, dim office in hell: grey metal filing cabinets, shelves of binders, cardboard boxes,
towering stacks of paper. ONE hanging lamp casts a warm amber cone of light (#ffcf7a, dithered
edge) on the desk; the rest of the room sinks into cold navy and violet-grey shadow (#1c2033,
#2b2a3d, #3d3a52). Warm wood desk (#5a3a26). Cozy-depressing, darkly funny.
```

```text
=== MOOD: CORRUPTED DIMENSION (violet) ===
Dark violet sky with swirling black clouds, cracked obsidian ground, floating shattered crystal
shards with magenta inner glow, drifting black feathers. Palette: deep violet (#2a1238, #4b1673),
black, crimson accents (#ff0044), tarnished gold (#8a6a2a). Cold violet light from above.
```

```text
=== NIXY (fixed appearance, always exactly this) ===
Nixy, a young demon woman:
- HAIR: very long, thick, messy, voluminous magenta-purple hair (base #8a1b9a, highlights #b02ad0,
  shadows #3a0840), wild loose strands, one big curled ahoge on top of the head, bangs falling over
  the forehead and between the eyes.
- HORNS: two smooth, curved, ivory-white horns (#efe6f0 with lavender-grey shading) coming out of the
  top of the head and curving forward and outward.
- EARS: long pointed elf-like ears, pale lavender.
- SKIN: pale grey-lavender (#c9bccb, shadows #8f8199), with dark tired circles under the eyes.
- EYES: completely black eyes (black sclera, no iris) with a small white X-shaped pupil in each one.
- LOWER FACE: she has no normal mouth. The whole lower half of her face is a pure black void shaped
  like a huge wide grin, and its upper edge is a row of sharp white zigzag triangle teeth going from
  cheek to cheek (a jack-o-lantern grin). This black teeth grin is always visible, even when she is
  sad or tired.
- HANDS: white cloth gloves with wide folded cuffs, a bit wrinkled; long black claw nails can peek
  out at the fingertips.
- OUTFIT: glossy black high-collar bodysuit/jacket with a vertical center seam and two small round
  silver studs at the collar, plus a deep purple cape (#640f67 / #8a1b9a) with a tall stiff collar and
  sharp pointed spikes on the shoulders.
- BODY: adult proportions, slim, slightly slouched posture.
- ATTITUDE: sarcastic, burned-out, irreverent; expressive comedic body language.
Never give her: a normal human mouth or lips, colored or white eyes, short hair, a different hair
color, dark horns, bare hands, a different outfit unless the scene asks for it.

=== SCENE (write here what you want) ===
[[Who is in it, what they are doing, the emotion, the framing and the one light source.
Example: "Close-up of Nixy grabbing her head with both hands in despair at her desk, out-of-focus
paper stacks in the foreground, a faceless boss in a black suit standing in the dark behind her."]]
```

**Outro personagem no mesmo estilo:** preencha este molde e cole no lugar do bloco NIXY. Quanto mais exato, mais o personagem sai igual de uma imagem para a outra. Depois que um personagem tiver uma boa imagem, anexe-a como referência nas próximas.

```text
=== <NAME> (fixed appearance, always exactly this) ===
<Name>, <who they are in one line>:
- HAIR: <length, shape, color with hex if possible>.
- HORNS / EARS / TAIL / WINGS: <shape and color, or "none">.
- SKIN: <color>.
- EYES: <color, shape, anything unusual>.
- FACE: <mouth, nose, marks, expression they usually wear>.
- HANDS: <gloves, claws, rings>.
- OUTFIT: <each piece of clothing with color>.
- BODY: <height, build, posture>.
- ATTITUDE: <personality shown in body language>.
Never give <him/her/them>: <the mistakes the generator tends to make>.
```

**Exemplo pronto (retrato):** ART STYLE + PORTRAIT + NIXY + `SCENE: Nixy smirking with one hand on her hip, the other hand waving lazily, half-closed eyes, smug.` Salve como `art-source/novos/portrait-nixy-<emocao>.png`.

**Exemplo pronto (cena):** ART STYLE + SCENE + NIXY + HELL OFFICE + `SCENE: wide shot, Nixy asleep face down on her desk under the lamp, drool on a contract, a stamp still in her gloved hand, a tiny imp stacking more paper on her head.`

---

## 26. Prólogo: corredor do escritório (fuga do RH)

**Como o jogo usa (atualizado):** cada imagem é uma **sala** que ocupa a tela. A Nixy anda só pela faixa do chão e, ao chegar na ponta esquerda ou direita, a tela escurece e ela passa para a sala vizinha (indo e voltando). As imagens **não precisam se encaixar** umas nas outras: a parede pode ter outra altura, o carpete outro desenho. A pilastra nas bordas é opcional. Sala nova = gerar mais uma imagem com o mesmo prompt-base e medir o chão dela em `src/config/prologueData.ts`.

São **5 imagens**, todas com o mesmo prompt-base e o mesmo gerador. Se der, use a mesma *seed*, ou anexe a primeira imagem como referência nas outras:

| Arquivo | O que é |
|---|---|
| `corredor-inicio.png` | Começo: a porta do setor da Nixy, de onde ela sai |
| `corredor-meio-a.png`, `corredor-meio-b.png`, `corredor-meio-c.png` | Trechos do meio (o jogo repete e mistura) |
| `corredor-fim.png` | Fim: a porta de saída, grande e ameaçadora |

Salve em `art-source/novos/prologo/`.


### Prompt-base (cole sempre)

```text
TOP-DOWN 3/4 VIEW PIXEL ART GAME BACKGROUND: one SEGMENT of a long horizontal office corridor in
HELL, for a dark comedic 16-bit survival game. The player walks left-to-right along the floor in
the middle. Canvas EXACTLY 2048 x 1024 px (landscape 2:1). No characters, no creatures, no people.

FIXED LAYOUT (identical in every segment so the segments tile side by side, measure carefully):
- y 0-64: pure black (#000000), nothing drawn.
- y 64-512: the BACK WALL, seen straight on (front face). Its top edge is a dark crown molding
  at y 64-88. Its bottom edge is a dark wooden baseboard at y 488-512.
- y 512-944: the FLOOR, seen from above at a 3/4 angle: worn dark-crimson office carpet
  (#3a1420, #4a1a28) with a subtle repeating geometric pattern and a few scorch marks and coffee
  stains. The floor stays EMPTY and walkable: no objects in its middle 70%, only small things
  pushed against the walls.
- y 944-992: the top cap of the NEAR WALL (the wall closest to the camera), seen from above: a
  thin dark wooden ledge running the full width. Small tops of objects (plant leaves, the top of
  a filing cabinet) may peek over it.
- y 992-1024: pure black.
- LEFT EDGE (x 0-96) and RIGHT EDGE (x 1952-2048): a dark wooden wall PILASTER on the back wall,
  from crown molding to baseboard, exactly the same on both edges and in every segment.
  The carpet pattern touches both edges at the same height so it continues seamlessly.

CAMERA AND SCALE: top-down 3/4 view, about 45 degrees, the same as a classic 16-bit action RPG.
One art pixel = 4 screen pixels everywhere (chunky uniform pixel grid). A human-sized character
is 224 px tall in this image: doors are about 1.7x that, the back wall is 2x that.

LIGHT AND MOOD: a dim, oppressive corporate office in hell. Long fluorescent ceiling lights along
the crown molding cast cold pale-green pools of light on the wall, with darker gaps between them.
A faint red-orange hellish glow leaks from under every closed door. Light comes from the upper
left; right and bottom faces are darker.

PALETTE: muted and darker than the characters that walk on it (gameplay readability): desaturated
violet-gray and dark teal-gray walls (#2a2230, #3d3344, #2b3a3f), dark brown wood (#3a2418,
#5a3a26), the carpet crimsons above, old paper ivory (#cfc3a8) only as highlights, tarnished gold
(#8a6a2a), and small warm accents only on light sources (#ffb347, #ff5a1f). Hard dark outline on
objects, 3 to 4 shading steps per material, crisp clusters, NO anti-aliasing, NO blur, NO smooth
gradients (use dithering).

ABSOLUTELY NO TEXT: no letters, no numbers, no words on signs, posters, doors or papers (use
scribbles, icons and shapes instead). No UI, no frame, no border, no watermark.
```

### Trecho de cada imagem (cole depois do prompt-base)

**`corredor-inicio.png`**

```text
THIS SEGMENT - THE START: in the center of the back wall, a plain office door slightly ajar with
dim lamp light and a few flying papers spilling out (the hero's old department, she just
escaped). Beside it a broken office chair lying on its side and a kicked-over desk drawer with
papers scattered on the carpet near the wall. A wall clock with skull hands. A dead potted ficus
in the corner. A framed motivational poster of a smiling skull giving a thumbs up.
```

**`corredor-meio-a.png`**

```text
THIS SEGMENT - MIDDLE A: two closed wooden office doors with frosted glass panels on the back
wall (shadowy silhouettes behind the glass, red glow under the doors). Between them a bulletin
board covered in pinned scribble-papers and one wanted-style drawing of a horned woman. A water
cooler whose bottle holds bubbling orange lava, a stack of paper cups. A tall potted carnivorous
plant against the near wall, leaves peeking over the ledge.
```

**`corredor-meio-b.png`**

```text
THIS SEGMENT - MIDDLE B: a row of grey metal filing cabinets wrapped in rusty chains and
padlocks against the back wall, paper stacks piled on top of them almost touching the ceiling.
A framed portrait of a grinning demon in a suit with a gold star ribbon (the employee of the
millennium). A punch clock machine with a rack of time cards on the wall. A fire extinguisher
hanging on the wall, ironically scorched.
```

**`corredor-meio-c.png`**

```text
THIS SEGMENT - MIDDLE C: one closed double door with a small barred window (red glow, a pair of
glowing eyes peeking through). A coffee machine dripping black tar into a mug, a small table
with donuts covered in flies. A framed organization chart drawn as a pyramid of tiny stick
figures with a horned figure on top. Two framed landscape paintings of fire and brimstone.
A small potted cactus with skull-shaped flowers by the near wall.
```

**`corredor-fim.png`**

```text
THIS SEGMENT - THE END: the corridor ends at the RIGHT side with a large heavy EXIT door on the
back wall, the biggest door of the whole corridor: dark iron reinforced wood, red emergency
light above it, an exit icon of a little running figure (icon only, no letters), hellish orange
light and smoke leaking from all its edges. The fluorescent lights here flicker (some broken,
hanging). Warning stripes on the carpet before the door. A potted dead plant on each side.
The right edge pilaster is still there, the black frame continues.
```

### Os NPCs (para depois)

Quando for gerar os funcionários, cada um sai **parado, de corpo inteiro, de frente ou de 3/4, virado para baixo/esquerda**:

- Fundo verde liso (`#00FF00`), estilo do bloco ART STYLE da seção 25.
- Altura de uma pessoa nas salas do corredor: uns **200 px na imagem de 2000 px** (o jogo ajusta). Personagem baixinho, menos.
- Um por imagem: `art-source/novos/prologo/npc-<nome>.jpg`. Duas pessoas juntas numa imagem viram um NPC só, e cada uma fala em cima da própria cabeça.

Eu recorto (`scripts/cut-prologue-npcs.py`), coloco no corredor e ligo as falas. Já entraram Carlos, Lina e Gina, e Léo.

**Retrato de diálogo (um por NPC):** a conversa usa a tela de diálogo da história, então cada NPC também precisa de um retrato detalhado em fundo verde, de busto (da cintura para cima) ou de corpo inteiro, de preferência olhando para a esquerda, para a Nixy. Salve como `art-source/novos/prologo/retrato-<nome>.jpg`. Eu recorto com `scripts/cut-prologue-portraits.py`, e retrato olhando para o lado errado eu espelho.

### O cão do encontro (já salvo)

`art-source/novos/prologo/cao-encontro-parado.jpg` e `cao-encontro-latindo.jpg`. Recortados em `public/assets/sprites/prologue/prologue-dog-idle.png` / `-bark.png` por `scripts/cut-prologue-dog.py`, que usa a mesma janela nos dois para o cão não tremer ao latir.

---

## 27. Sprites pela API do PixelLab (Chefe do Capítulo 3: Seraphim Ensanguentada)

**Lição aprendida:** mandar a arte de conceito reduzida como referência (`reference_image`) deixa o sprite borrado, porque o desenho tem detalhe demais para 128 px. O que funciona é gerar **do zero, só pela descrição**, em 96 px com contorno preto: a IA simplifica o design do jeito certo para sprite. Pedir "sem efeitos" no fim de cada animação reduz (não zera) projéteis e vento desenhados junto.

**Custos medidos (plano de teste, 1 geração por vez):** personagem 96 px em 8 direções = 3 gerações; cada animação de 8 quadros = 3 gerações **por direção** (em 128 px eram 4). O oeste sai espelhando o leste.

**Ferramentas:** `scripts/pixellab/px.py` (cliente da API v2; a chave fica fora do repositório, em `D:\Downloads\pixlabapi.txt` ou no arquivo apontado por `PIXELLAB_KEY_FILE`) e `scripts/pixellab/fetch_anim.py` (baixa todos os quadros de um personagem). Tudo o que foi gerado, inclusive tentativas descartadas, fica em `art-source/referencias/Chefe Cap3/`.

**Personagem** (`POST /create-character-v3`, `image_size` 96x96, `view` "low top-down", `outline` "single color black outline", `detail` "medium detail", 8 direções; versão escolhida: seed 7):

```text
bloody seraphim boss, tall slender fallen angel woman, eerie and unsettling. Very long straight pure white hair falling down to her waist. Two curved black demon horns on top of her head. Eyes hidden by a white cloth blindfold soaked with blood, red blood tears running down her pale cheeks, blood dripping from her lips. Very pale white skin. Six wings behind her back: four white feathered angel wings with blood red stained feather tips, and two dark tattered black bat demon wings. Long torn white robe down to her bare feet, black vertical panels on the front of the robe, black high collar, thin gold chain necklace, red cloth sash around the waist, shredded robe hem soaked in dark red blood. Long thin pale arms with clawed bloody fingers. Barefoot. Palette: white, ivory, dark blood red, crimson, black, muted gold. Holy and corrupted gothic horror, clean readable game sprite
```

**Animações** (`POST /animate-character`, `mode` "v3", `frame_count` 8, `keep_first_frame` false, uma direção por chamada). Todas terminam com: `No visual effects, no particles, no wind, no slash trails, no projectiles drawn: only the character body moves.`

| Pasta no jogo | Direções | Ação pedida |
|---|---|---|
| `Walk` | south, east, north (+ west espelhado) | shambling zombie walk: limping and staggering forward unevenly, dragging one bare foot, head tilted and lolling to one side, arms hanging limp and swinging loosely, body swaying side to side, wings slowly flapping and twitching with each step. |
| `IdleLick` | east (+ west) | idle: stands still, slowly raises one bloody clawed hand up to her mouth, sticks out her tongue and licks the blood off her fingers, creepy smile, then slowly lowers the hand back down, wings gently breathing. |
| `Throw` | south, east (+ west) | attack: stands in place facing the same direction the whole time, pulls one clawed arm back behind her shoulder then whips it forward hard with an open hand as if throwing feathers, body leaning into the throw, then returns to standing. |
| `WingFlap` | south, east (+ west) | attack: stays in place facing the same direction the whole time, spreads all wings wide open, then beats all wings forward powerfully two times as if blowing a gust, long hair and torn robe pushed back, then folds wings back to rest. |
| `Kneel` | south | defeated: her strength fails, she staggers and slowly collapses down onto both knees, head hanging down, long hair falling over her face, arms limp at her sides, all wings drooping down to the ground, then stays kneeling motionless. (O jogo toca de trás para frente para ela levantar.) |

**Pena** (`POST /create-image-pixen`, 32x32, 1 geração): `a single long white angel feather projectile, pointing straight to the right, sharp quill tip, feather tip soaked in dark blood red, clean pixel art game projectile sprite, single color black outline, no background`. Veio apontando para cima-direita e com riscos soltos; o script de montagem limpa os riscos e o código gira a pena 45°.

Quadros limpos em `art-source/referencias/Chefe Cap3/frames_limpos/` (canvas único de 132x132). O `Throw` de lado veio com projétil azul e riscos: o azul e os pedaços soltos foram apagados por código e os 2 últimos quadros cortados (fica com 6). Depois de mexer nos quadros, rode `python scripts/pack-shylph.py` para refazer a folha do jogo (`public/assets/sprites/enemies/Shylph/`) e o mapa de quadros (`src/config/shylphSheet.ts`).

### Prompt: furacão animado da Shylph (Vendaval)

Salve como `art-source/novos/shylph/furacao.png`. No jogo ele fica com uns 60x80 px; eu reduzo e corto os quadros.

```text
PIXEL ART SPRITE SHEET of an animated magical HURRICANE / TORNADO for a dark gothic top-down
(3/4 view) action game boss attack. ONE horizontal row of 8 frames, each frame EXACTLY 128 px wide
and 160 px tall, total canvas 1024 x 160, frames side by side with no gaps and no borders.
The tornado is a tall funnel: narrow point touching the ground at the bottom center of each frame,
widening toward the top (about 110 px wide at the top, 140 px tall). Made of swirling pale wind
(white #ffffff, pale lavender #d8d4e8, cold grey #9a95ad) with WHITE ANGEL FEATHERS caught in
the spin and thin streaks of dark blood red (#8a0f2e, #c0123a) spiraling inside. A small dust and
feather ring spins at the base on the ground. The 8 frames are ONE seamless LOOP of the funnel
spinning: the wind bands and feathers move around the funnel a little each frame, frame 8 flows
back into frame 1. Same size, same position and same ground point in every frame (it must not
jump). Crisp hand-placed pixels, 1 px dark outline (#1a1024) on the outer silhouette, 3 to 4
shading tones, NO anti-aliasing, NO blur, NO glow halo, NO smooth gradients.
BACKGROUND: solid flat pure green #00FF00, perfectly uniform, no shadow; do not use green inside
the tornado. No text, no frame numbers, no grid lines.
```

### Prompt: Shylph em forma de Serafim (2 quadros de asas)

Salve como `art-source/novos/shylph/serafim.png`. Os dois quadros se alternam no jogo, como se ela batesse as asas.

```text
PIXEL ART SPRITE SHEET, 2 frames side by side, of a terrifying BIBLICAL SERAPH boss for a dark
gothic top-down (3/4 view) action game. Canvas 1024 x 512: frame 1 on the left half (512 x 512),
frame 2 on the right half (512 x 512), no gap, no border.
THE CREATURE: the fallen seraph SHYLPH in her true form. No human body. In the exact center
floats ONE HUGE EYE (about 140 px wide): white sclera with red veins, a crimson-red iris
(#c0123a) and a black slit pupil, blood dripping from the lower lid, the eye half wrapped by torn
white bandages soaked with blood. Two curved black demon horns rise from above the eye. Around
the eye, MANY WINGS in rings: six large white feathered angel wings with blood-red stained
feather tips (#8a0f2e) and two dark tattered black bat demon wings, arranged symmetrically like
a burning flower around the eye, plus a thin broken golden halo (#c9a14a) behind it. Long
strands of white hair drift between the wings. Palette: white, ivory, pale lavender shadows,
dark blood red, crimson, black, muted gold.
FRAME 1 = wings UP and spread wide (top wings raised high). FRAME 2 = wings DOWN (the same wings
pushed down and slightly folded inward, like the downstroke of a flap). The EYE, the horns and
the halo are IDENTICAL and in the SAME POSITION in both frames: only the wings move. The creature
fills about 80% of each frame, centered.
STYLE: crisp hand-placed pixels, 1-2 px dark outline (#1a1024), 3 to 5 shading tones per
material, NO anti-aliasing, NO blur, NO glow halos, NO smooth gradients, holy and corrupted horror.
BACKGROUND: solid flat pure green #00FF00, perfectly uniform, no shadow, no ground; do not use
green on the creature. No text, no frame numbers.
```

**Já no jogo (2026-11-27):** `art-source/novos/shylph/furacao.jpg` (11 quadros) e `serafim.jpg` (2 quadros). Cada pixel da arte veio ocupando 4 pixels da imagem; `python scripts/cut-shylph-fx.py` recorta, tira o verde e reduz 4x sem borrar, gerando `public/assets/sprites/enemies/Shylph/shylph-tornado.png` e `shylph-seraph.png`. Gerar de novo com outro tamanho de pixel: ajuste `ART_PIXEL` no script.

---

## 29. Monstros do Capítulo 3 pela API do PixelLab (Olho Alado e Guardião de Mármore)

**Só de lado, espelhado no jogo** (pedido do dono para gastar pouco). Gerados em 2026-11-28. Originais e quadros brutos em `art-source/novos/cap3-inimigos/`.

**Mudança na API:** `n_directions: 4` agora exige `reference_image`; sem referência, usar 8 direções (não cobra a chamada recusada).

**Custos medidos:** personagem 64 px em 8 direções = 2 gerações; 128 px = 3. Animação de 8 quadros em 1 direção: 64 px = 1 geração; 128 px = 4. Total destes dois monstros: 14 (sobraram 26 de 40).

**Olho Alado** (`/create-character-v3`, 64x64, `view` "low top-down", contorno preto, `detail` "medium detail"):

```text
small flying demon eyeball monster: one big round bloodshot eyeball with white sclera, thin red veins, a crimson red iris and a black slit pupil, two small white feathered angel wings with blood red stained feather tips sprouting from its sides, a few torn bloody bandage strips trailing below it, no body, no legs, no arms. Palette: white, ivory, dark blood red, crimson, black. Holy and corrupted gothic horror, clean readable tiny game enemy sprite
```

Voo (`/animate-character`, "east", 8 quadros): `flying fast forward: the eyeball hovers and bobs up and down while both small feathered wings flap rapidly, bandage strips fluttering behind, the eye stays wide open looking forward. No visual effects, no particles, no wind, no trails: only the creature moves.` O 4º quadro veio com o olho em branco e foi descartado (`--skip 3`).

**Guardião de Mármore** (128x128, mesmos ajustes):

```text
huge living ancient greek marble statue golem, a muscular bearded man carved in cracked pale white marble with grey veins, blank stone eyes without pupils, greek tunic and toga carved in stone draped over one shoulder, laurel wreath carved on the head, bare stone feet on a small broken marble plinth fragment, holding an enormous two-handed golden war hammer with a heavy ornate gold head resting over his shoulder, a few thin cracks with dried blood in them, heavy and rigid like stone. Palette: pale marble white, light grey, warm grey shadows, rich gold, dark gold, a little dried blood red. Clean readable game sprite
```

Andar ("east"): `slow heavy stone statue walk: stiff and rigid like carved marble, the whole body barely bends, lifts one heavy stone leg and stomps it down, then the other, torso stays upright and stiff, the golden hammer stays resting on his shoulder, small jolt on each heavy step. No visual effects...`
Martelo ("east"): `attack: stays in place facing the same direction the whole time, slowly raises the giant golden hammer high above his head with both hands, holds it up for a moment, then smashes it straight down hard into the ground in front of him... No visual effects...` Mesmo pedindo sem efeitos, os quadros 5 a 7 vieram com poeira e lascas; ficaram (ajudam a ler a batida).

**Versão sem pedestal (a que está no jogo):** o dono achou estranho a estátua andar com a base. O mesmo prompt começando com `huge living ancient greek marble statue golem walking on his own two bare stone feet directly on the ground, NO pedestal, NO plinth, NO base, NO platform under the feet, ...` (e sem a parte do plinth) resolveu; andar e martelo com as mesmas descrições. Custou 11 gerações (3 + 4 + 4). O martelo novo não tem quadro de "erguido": 0-3 no ombro, 4 batendo, 5-7 faíscas.

Montagem: `python scripts/pack-strip.py <pasta> <saída.png> [--skip N] --crop` (a mesma caixa de recorte para todos os quadros). Folhas no jogo: `WingedEye/winged-eye-fly.png` (7 x 41x62) e `StatueGuardian/statue-guardian.png` (16 x 99x121: andar 0-7, martelo 8-15). Mudou a arte? Atualize os tamanhos em `systems/Chapter3EnemyAssets.ts`.

---

## 28. Kits de cenário dos Capítulos 2 e 3 (prompts completos, prontos para colar)

Mesmo método da seção 12: cada capítulo tem **4 imagens** (piso, folha A de objetos grandes, folha B de detalhes de chão, altar). Cada prompt abaixo já está completo, é só colar. Gere as 4 imagens de um capítulo no mesmo gerador e, se der, com a mesma *seed*.

Salve em `art-source/novos/cenario/`: `floor-ch2`, `ch2-props`, `ch2-decals`, `ch2-altar` (e o mesmo com `ch3`).

**Já no jogo (2026-11-27):** `python scripts/cut-chapter-kits.py` recorta as 8 imagens. O gerador não respeita a escala pedida, então o script reduz cada peça para o tamanho do prompt (em alturas de personagem) usando a tabela `KITS` do próprio script; regerar uma peça = trocar a imagem e rodar de novo. Peças, luzes, pegadas e composições ficam em `src/config/sceneryCatalog.ts` (`CHAPTER_DECOR_KITS`).

A arte do menu do Capítulo 3 já está no jogo (`public/assets/sprites/chapters/chapter-03.jpg`; original em `art-source/novos/capitulos/capitulo-03.jpg`).

### Capítulo 2 — Domínio de Azazel, o Falso Deus

**Piso (`floor-ch2.png`)**

```text
Seamless tileable top-down floor texture for a dark gothic pixel art survival game: the floor of
a FALLEN CELESTIAL CATHEDRAL ruled by a false god. Large cracked marble slabs that went dark and
cold (violet-gray #1d1a2a to #2c2840), thin black mortar lines, a few black feathers pressed flat
into the cracks, very faint thin violet lightning cracks (#4b3f6b, barely visible), worn traces
of a gold inlay line (#4a3a1c) here and there. NO big landmarks, NO skulls, NO bright spots,
extremely low contrast so characters and enemies pop on top of it. Uniform chunky pixel grid
matching 4 screen pixels per art pixel, crisp pixels, no anti-aliasing, no blur. 512x512, tiles
perfectly on all four sides with no visible seams.
```

**Folha A — objetos grandes e fontes de luz (`ch2-props.png`)**

```text
TOP-DOWN 3/4 VIEW ENVIRONMENT SPRITE SHEET for a dark gothic pixel art survival game, art
style of a premium 16-bit era action RPG. Canvas 2048x2048 px, solid flat magenta background
(#FF00FF) everywhere outside the art. Invisible 4x4 grid of 512x512 cells, exactly ONE asset
per cell, centered horizontally, standing on an invisible ground line at 85% of the cell
height, never touching or crossing another cell, at least 32 px of pure magenta margin.
No text, no letters, no UI, no characters, no creatures, no frames around the cells.

CRITICAL SCALE RULE: every asset uses the SAME pixel density, as if one art pixel equals
4 screen pixels everywhere (chunky, uniform pixel grid, no mixed resolutions). Sizes are given
relative to ONE HUMAN-SIZED CHARACTER HEIGHT (1 CH). Respect the stated size of each asset
exactly; smaller assets must look small in the cell, do not stretch them to fill.

CAMERA: top-down 3/4 view, about 45 degrees, the same angle for every asset: we see the top
surface AND the front face of objects. Light comes from the upper-left, so the right and
bottom faces are darker. Every grounded asset has a small, solid, dark purple-black contact
shadow (#0e0a16) directly under its base, slightly offset to the lower-right, inside its cell.

PALETTE AND VALUE HIERARCHY (gameplay readability): the environment must be MUTED and DARKER
than the characters. Desaturated cold violet-gray marble (#1d1a2a, #2c2840, #4b3f6b), pale
stone only as highlights (#8f86b5, #bdb6cc, never pure white), black feathers (#120e18),
tarnished gold (#8a6a2a), and bright color ONLY on light sources: cold violet flame (#9d7bff
with a #d4c4ff core). No neon, no saturated reds. Hard 1-pixel dark outline (#0b0712) on every
asset, 3 to 4 shading steps per material, crisp clusters, no anti-aliasing, no blur, no
gradients, no dithering noise.

THEME: the domain of AZAZEL, THE FALSE GOD, a fallen angel who crowned himself god: a ruined
celestial cathedral, shattered pale marble, black feathers, broken golden halos, cold violet
fire, angel statues missing their heads, violet soul crystals, floating skulls, thin violet
lightning cracks.

Row 1 - large blockers (things the player walks around):
 Cell 1 - FALLEN CATHEDRAL COLUMN: a fluted marble column snapped at mid-height, the top piece
   lying beside the base, blackened and scorched at the bottom, a few black feathers stuck to
   it. Height 2.2 CH, base about 0.9 CH wide.
 Cell 2 - HEADLESS ANGEL STATUE: a winged angel statue on a square plinth, the head broken
   off, holding a snapped stone sword downward, tarnished gold trims on the robe. Height 2.4 CH.
 Cell 3 - GIANT FALLEN STONE WING: one enormous broken marble angel wing lying on the ground,
   feathers carved in stone, cracked in two pieces. Length 1.9 CH, height 0.8 CH.
 Cell 4 - SOUL CRYSTAL: a tall jagged violet crystal growing from the floor with the faint
   dark silhouette of a trapped soul inside, small shards around its base, inner violet glow.
   Height 1.8 CH.

Row 2 - marble rubble, the SAME material in four sizes (so they can be mixed):
 Cell 5 - MARBLE BLOCK LARGE: a big cracked cut marble block with a worn gold trim line and
   one black feather on top. Height 1.0 CH, width 1.4 CH.
 Cell 6 - MARBLE BLOCKS MEDIUM: two medium marble blocks leaning together. Height 0.7 CH.
 Cell 7 - MARBLE CHUNKS SMALL: a cluster of 4 small marble chunks. Height 0.3 CH, width 0.8 CH.
 Cell 8 - RUBBLE WITH HALO: broken carved stone fragments with a cracked stone halo ring lying
   among them. Height 0.4 CH, width 1.2 CH.

Row 3 - light sources (the game adds the glow, keep flames compact):
 Cell 9 - COLD FIRE BRAZIER: a tall wrought-iron brazier with a spiked bowl holding a compact
   cold violet flame. Height 1.5 CH.
 Cell 10 - BROKEN CANDELABRA: a tall gothic candelabra bent to one side, five black candles
   with small violet flames. Height 1.3 CH.
 Cell 11 - CANDLE CLUSTER: seven black candles of different heights on the floor, wax pooled
   together, tiny violet flames. Height 0.4 CH, width 0.8 CH.
 Cell 12 - SKULL LANTERN: an iron pole with a hanging horned skull, violet fire burning inside
   its eyes and mouth. Height 1.3 CH.

Row 4 - set dressing with personality:
 Cell 13 - BROKEN GOLDEN HALO: a large tarnished golden halo half buried in the floor, cracked,
   faint violet glow on the break. Height 0.5 CH, width 1.2 CH.
 Cell 14 - BLACK FEATHER HEAP: a knee-high heap of black feathers with a few small violet
   embers. Height 0.4 CH, width 0.9 CH.
 Cell 15 - SHATTERED STAINED GLASS: a large broken stained glass window piece leaning on a
   stone frame, violet and gold glass showing half of an angel. Height 1.4 CH.
 Cell 16 - BROKEN PEW: a cathedral pew bench split in the middle, dark wood with gold
   carvings. Height 0.6 CH, width 1.4 CH.
```

**Folha B — detalhes de chão e entulho pequeno (`ch2-decals.png`)**

```text
TOP-DOWN ENVIRONMENT SPRITE SHEET for a dark gothic pixel art survival game, art style of a
premium 16-bit era action RPG. Canvas 2048x2048 px, solid flat magenta background (#FF00FF)
everywhere outside the art. Invisible 4x4 grid of 512x512 cells, exactly ONE asset per cell,
centered, never touching or crossing another cell, at least 32 px of pure magenta margin.
No text, no letters, no UI, no characters, no creatures, no frames around the cells.

CRITICAL SCALE RULE: every asset uses the SAME pixel density, as if one art pixel equals
4 screen pixels everywhere. Sizes are relative to ONE HUMAN-SIZED CHARACTER HEIGHT (1 CH);
respect them exactly, do not stretch small assets to fill the cell.

CAMERA FOR ROWS 1 AND 2 (DECALS): perfectly flat top-down decals painted ON the floor, no
height, no front face, no contact shadow, semi-irregular silhouettes, slightly darker than a
dark violet-gray marble floor (#1d1a2a to #2c2840).
CAMERA FOR ROWS 3 AND 4 (SMALL CLUTTER): top-down 3/4 view, about 45 degrees, light from the
upper-left, a small dark contact shadow (#0e0a16) under each object.

PALETTE: muted and dark, cold violet-gray stone (#1d1a2a, #2c2840, #4b3f6b), pale highlights
(#8f86b5), black feathers (#120e18), tarnished gold (#8a6a2a); bright only where stated
(violet #9d7bff, magenta void glow #c23bff). Hard 1-pixel dark outline (#0b0712) on clutter,
3 to 4 shading steps, crisp clusters, no anti-aliasing, no blur, no gradients.

THEME: the ruined celestial cathedral of AZAZEL, THE FALSE GOD.

Row 1 - large floor decals:
 Cell 1 - CRACKED MARBLE PATCH: broken marble slabs with dark deep cracks spreading out, 2.0 CH wide.
 Cell 2 - LIGHTNING SCORCH: a burned black star-shaped mark with thin violet lightning lines
   branching from it, 1.6 CH wide.
 Cell 3 - FADED FALSE-GOD SIGIL: an old circle drawn in ash on the floor, a crowned eye inside
   a broken halo, partly erased, very low contrast, 2.4 CH wide.
 Cell 4 - VOID CRACK: a jagged crack in the floor with a thin glowing magenta void line inside,
   the only bright decal, 1.8 CH long.

Row 2 - medium floor decals:
 Cell 5 - SCATTERED BLACK FEATHERS: a loose trail of flat black feathers, 1.0 CH wide.
 Cell 6 - DARK HOLY WATER PUDDLE: a small still puddle reflecting faint violet, 1.0 CH wide.
 Cell 7 - STAINED GLASS SHARDS: tiny violet and gold glass shards scattered flat, 0.8 CH wide.
 Cell 8 - ASH PILE STAIN: a gray ash spill with burned feather bits, 0.9 CH wide.

Row 3 - small clutter:
 Cell 9 - FALLEN ANGEL STONE HEAD: a cracked marble angel head lying on its side. 0.25 CH.
 Cell 10 - BROKEN CHAIN with an open shackle lying on the floor. 0.7 CH long.
 Cell 11 - FALLEN SWORD: a rusted holy sword with a tarnished gold guard, lying diagonally. 0.9 CH long.
 Cell 12 - BURNED PRAYER BOOK: an open scorched book with torn pages. 0.3 CH.

Row 4 - small clutter:
 Cell 13 - CANDLE STUB: a single melted black candle with a tiny violet flame. 0.2 CH.
 Cell 14 - SKULL WITH EMBER EYES: a single skull with faint violet embers in the eye sockets. 0.2 CH.
 Cell 15 - CRYSTAL SHARD: a small violet crystal shard stuck in the floor, faint inner glow. 0.3 CH.
 Cell 16 - SPIDER WEB stretched in a corner shape (to place at the base of walls). 0.8 CH.
```

**Altar de Invocação (`ch2-altar.png`)**

```text
TOP-DOWN 3/4 VIEW PIXEL ART SPRITE SHEET, 2 frames side by side, canvas 1024x512, each frame
512x512, solid flat magenta background (#FF00FF), no text. The same object in both frames,
same size and same position: a circular SUMMONING ALTAR for the boss AZAZEL, THE FALSE GOD,
a round raised dais of cracked pale marble (diameter 2.2 CH, where 1 CH is one human height),
a broken golden halo standing upright at the back like a throne, a crowned-eye sigil carved in
the floor of the dais, four short black candles at the edges.
FRAME 1 (DORMANT): cold and dark, candles unlit, sigil barely visible.
FRAME 2 (AWAKENED): the sigil glows cold violet (#9d7bff with #d4c4ff core), violet lightning
crawls around the halo, candles burn with violet flames.
One art pixel = 4 screen pixels, top-down 3/4 view, light from the upper-left, small dark
contact shadow, hard 1-pixel dark outline (#0b0712), muted violet-gray stone, crisp pixels,
no anti-aliasing, no blur, no gradients.
```

### Capítulo 3 — Templo de Shylph, a Serafim Caída

Clima tirado da arte do menu: templo de pedra escura, braseiros pendurados em correntes, pilares rachados com lava, escadas, auréolas douradas quebradas, sangue no mármore branco, penas brancas com ponta vermelha, vendas e olhos.

**Piso (`floor-ch3.png`)**

```text
Seamless tileable top-down floor texture for a dark gothic pixel art survival game: the floor of
a DESECRATED BLOOD TEMPLE of blindfolded angels. Worn warm dark-gray marble tiles (#231c1e to
#34292b) laid in a large diamond pattern, thin dark mortar lines, old dried blood that seeped
into the grout lines (#3a0a12, low contrast), a few faint worn gold inlay lines (#4a3a1c), a
couple of flat white feathers with red tips pressed into the cracks. NO big landmarks, NO
skulls, NO bright spots, NO lava, extremely low contrast so characters and enemies pop on top of
it. Uniform chunky pixel grid matching 4 screen pixels per art pixel, crisp pixels, no
anti-aliasing, no blur. 512x512, tiles perfectly on all four sides with no visible seams.
```

**Folha A — objetos grandes e fontes de luz (`ch3-props.png`)**

```text
TOP-DOWN 3/4 VIEW ENVIRONMENT SPRITE SHEET for a dark gothic pixel art survival game, art
style of a premium 16-bit era action RPG. Canvas 2048x2048 px, solid flat magenta background
(#FF00FF) everywhere outside the art. Invisible 4x4 grid of 512x512 cells, exactly ONE asset
per cell, centered horizontally, standing on an invisible ground line at 85% of the cell
height, never touching or crossing another cell, at least 32 px of pure magenta margin.
No text, no letters, no UI, no characters, no creatures, no frames around the cells.

CRITICAL SCALE RULE: every asset uses the SAME pixel density, as if one art pixel equals
4 screen pixels everywhere (chunky, uniform pixel grid, no mixed resolutions). Sizes are given
relative to ONE HUMAN-SIZED CHARACTER HEIGHT (1 CH). Respect the stated size of each asset
exactly; smaller assets must look small in the cell, do not stretch them to fill.

CAMERA: top-down 3/4 view, about 45 degrees, the same angle for every asset: we see the top
surface AND the front face of objects. Light comes from the upper-left, so the right and
bottom faces are darker. Every grounded asset has a small, solid, dark red-black contact
shadow (#120608) directly under its base, slightly offset to the lower-right, inside its cell.

PALETTE AND VALUE HIERARCHY (gameplay readability): the environment must be MUTED and DARKER
than the characters. Warm dark stone (#231c1e, #34292b, #4a3b3c), ivory marble only as
highlights (#cfc3b0, never pure white), dried blood (#3a0a12, #5a0f1c), fresh blood (#8a0f2e)
used sparingly, tarnished gold (#8a6a2a, brighter #c9a14a only on halos), black iron (#16110f),
and bright color ONLY on light sources: orange fire (#ff7a1f with #ffb347 core) and lava
(#ff5a1f). No neon, no pink, no violet. Hard 1-pixel dark outline (#0c0606) on every asset,
3 to 4 shading steps per material, crisp clusters, no anti-aliasing, no blur, no gradients,
no dithering noise.

THEME: the temple of SHYLPH, THE FALLEN SERAPH, a blood-soaked sanctuary where angels pray
with bandaged eyes: dark stone and stained white marble, iron chains and hanging fire bowls,
cracked pillars with glowing lava veins, broken golden halos, white feathers with blood-red
tips, bloody bandages, carved eyes, bleeding white candles.

Row 1 - large blockers (things the player walks around):
 Cell 1 - HANGING FIRE BOWL POST: a tall black iron post with an arm from which an iron fire
   bowl hangs on three chains, compact orange flame in the bowl. Height 2.0 CH.
 Cell 2 - BLINDFOLDED ANGEL STATUE: a kneeling praying angel statue in stained white marble on
   a low plinth, its eyes wrapped in a carved stone bandage with real dried blood running down
   from under it, wings folded. Height 2.2 CH.
 Cell 3 - LAVA-VEINED PILLAR: a square dark stone pillar, cracked down the front, a glowing
   orange lava fissure running vertically inside the crack, broken top. Height 2.5 CH.
 Cell 4 - BLOOD FONT: a round stone baptismal font on a carved pedestal, filled to the brim with
   dark blood that drips over the rim, two white feathers floating on it. Height 1.0 CH.

Row 2 - stained marble rubble, the SAME material in four sizes (so they can be mixed):
 Cell 5 - MARBLE BLOCK LARGE: a big cracked block of dark stone with an ivory marble face, a
   bloody handprint smeared on it. Height 1.0 CH, width 1.4 CH.
 Cell 6 - MARBLE BLOCKS MEDIUM: two medium stained blocks leaning together. Height 0.7 CH.
 Cell 7 - MARBLE CHUNKS SMALL: a cluster of 4 small chunks with a few blood spots. Height 0.3 CH,
   width 0.8 CH.
 Cell 8 - BROKEN STAIRS: a short broken flight of three dark stone steps going nowhere, cracked,
   blood in the corners. Height 0.6 CH, width 1.4 CH.

Row 3 - light sources (the game adds the glow, keep flames compact):
 Cell 9 - FLOOR FIRE BOWL: a low black iron bowl on three clawed legs with embers and a small
   orange flame. Height 0.9 CH.
 Cell 10 - BLEEDING CANDLE STAND: a tall iron candle stand with five white candles whose wax
   runs down blood-red, small orange flames. Height 1.4 CH.
 Cell 11 - CANDLE CLUSTER: seven white candles of different heights on the floor, red wax pooled
   together like blood, tiny flames. Height 0.4 CH, width 0.8 CH.
 Cell 12 - STANDING BROKEN HALO: a large cracked golden halo standing upright on a stone base
   like a monument, faint warm glow along the cracks. Height 1.6 CH.

Row 4 - set dressing with personality:
 Cell 13 - BANDAGES AND FEATHERS: a knee-high heap of bloody white bandages and white feathers
   with red tips. Height 0.4 CH, width 0.9 CH.
 Cell 14 - ANGEL CAGE: an empty black iron cage, door torn open, loose white feathers and
   bloody bandage strips inside. Height 1.3 CH.
 Cell 15 - CHOIR LECTERN: a carved stone lectern with an open hymn book whose pages drip blood
   onto the floor. Height 1.1 CH.
 Cell 16 - TABLET OF EYES: an upright stone tablet carved with many closed eyes in rows and one
   single open eye painted in blood in the middle. Height 1.5 CH.
```

**Folha B — detalhes de chão e entulho pequeno (`ch3-decals.png`)**

```text
TOP-DOWN ENVIRONMENT SPRITE SHEET for a dark gothic pixel art survival game, art style of a
premium 16-bit era action RPG. Canvas 2048x2048 px, solid flat magenta background (#FF00FF)
everywhere outside the art. Invisible 4x4 grid of 512x512 cells, exactly ONE asset per cell,
centered, never touching or crossing another cell, at least 32 px of pure magenta margin.
No text, no letters, no UI, no characters, no creatures, no frames around the cells.

CRITICAL SCALE RULE: every asset uses the SAME pixel density, as if one art pixel equals
4 screen pixels everywhere. Sizes are relative to ONE HUMAN-SIZED CHARACTER HEIGHT (1 CH);
respect them exactly, do not stretch small assets to fill the cell.

CAMERA FOR ROWS 1 AND 2 (DECALS): perfectly flat top-down decals painted ON the floor, no
height, no front face, no contact shadow, semi-irregular silhouettes, slightly darker than a
warm dark-gray marble floor (#231c1e to #34292b).
CAMERA FOR ROWS 3 AND 4 (SMALL CLUTTER): top-down 3/4 view, about 45 degrees, light from the
upper-left, a small dark contact shadow (#120608) under each object.

PALETTE: muted and dark, warm dark stone (#231c1e, #34292b, #4a3b3c), ivory highlights
(#cfc3b0), dried blood (#3a0a12, #5a0f1c), fresh blood (#8a0f2e) sparingly, tarnished gold
(#8a6a2a); bright only where stated (lava orange #ff5a1f). Hard 1-pixel dark outline (#0c0606)
on clutter, 3 to 4 shading steps, crisp clusters, no anti-aliasing, no blur, no gradients.

THEME: the blood temple of SHYLPH, THE FALLEN SERAPH (blindfolded angels, white feathers with
red tips, bandages, eyes, golden halos, chains, lava cracks).

Row 1 - large floor decals:
 Cell 1 - CRACKED MARBLE PATCH: broken tiles with dried blood filling the cracks, 2.0 CH wide.
 Cell 2 - BLOOD POOL WITH DRAG MARKS: a dark dried blood pool with two long drag smears
   leading out of it, 1.6 CH wide.
 Cell 3 - SERAPH SIGIL: a circle painted in old blood on the floor, six wings around a single
   open eye in the middle, partly worn away, very low contrast, 2.4 CH wide.
 Cell 4 - LAVA FISSURE: a jagged crack in the floor with a thin glowing orange lava line
   inside, the only bright decal, 1.8 CH long.

Row 2 - medium floor decals:
 Cell 5 - SCATTERED FEATHERS: a loose trail of flat white feathers with blood-red tips, 1.0 CH wide.
 Cell 6 - RED WAX DRIPS: hardened blood-red candle wax splashes, 0.8 CH wide.
 Cell 7 - BLOODY FOOTPRINTS: a short trail of bare bloody footprints walking unevenly
   (staggering), 1.2 CH long.
 Cell 8 - SCORCH MARK: a burned black star-shaped mark with ember specks, 1.2 CH wide.

Row 3 - small clutter:
 Cell 9 - DISCARDED BLINDFOLD: a long white bandage strip soaked in blood, lying curled on the
   floor. 0.15 CH tall, 0.6 CH wide.
 Cell 10 - HALO SHARD: a broken piece of a golden halo lying on the floor. 0.4 CH.
 Cell 11 - SNAPPED CHAIN with an open shackle lying on the floor. 0.7 CH long.
 Cell 12 - SHATTERED STONE HAND: a broken marble angel hand, palm up, a little blood in it. 0.3 CH.

Row 4 - small clutter:
 Cell 13 - SKULL WITH FEATHER: a single skull with a white red-tipped feather stuck in its eye
   socket. 0.2 CH.
 Cell 14 - OFFERING BOWL: a small spilled stone bowl with blood running out of it. 0.3 CH.
 Cell 15 - CARVED STONE EYE: a small round stone carved as a closed eye, a blood tear under it. 0.25 CH.
 Cell 16 - EMBER PILE: a small pile of glowing coals and ash. 0.3 CH.
```

**Altar de Invocação (`ch3-altar.png`)**

```text
TOP-DOWN 3/4 VIEW PIXEL ART SPRITE SHEET, 2 frames side by side, canvas 1024x512, each frame
512x512, solid flat magenta background (#FF00FF), no text. The same object in both frames,
same size and same position: a circular SUMMONING ALTAR for the boss SHYLPH, THE FALLEN SERAPH,
a round raised dais of dark stone with an ivory marble rim (diameter 2.2 CH, where 1 CH is one
human height), three short steps at the front, a seraph sigil (six wings around one eye) carved
in the floor of the dais, a cracked golden halo floating low above the center, four iron posts
at the edges with fire bowls hanging on chains.
FRAME 1 (DORMANT): dark and cold, fire bowls unlit, the carved eye closed, dried blood in the grooves.
FRAME 2 (AWAKENED): the carved eye is OPEN, fresh blood fills the sigil grooves and glows
crimson (#c0123a), the halo shines gold (#c9a14a), the fire bowls burn orange (#ff7a1f).
One art pixel = 4 screen pixels, top-down 3/4 view, light from the upper-left, small dark
contact shadow, hard 1-pixel dark outline (#0c0606), muted warm dark stone, crisp pixels,
no anti-aliasing, no blur, no gradients.
```

## 30. Travessia das pedras (minigame da abertura do Capítulo 2)

Gerados em 2026-11-28 pela API do PixelLab. Brutos em `art-source/novos/capitulo2-travessia/brutos/`; os do jogo em `public/assets/sprites/crossing/` (pontos de apoio dos pés e das mãos em `src/scenes/CrossingScene.ts`, constantes `NIXY` e `ROCKS`).

**Custos medidos:** `/generate-image-v2` (Pro, 32 px, 64 variações) = **10 gerações por chamada** (e o `px.py` antigo não salvava as imagens: use `scripts/pixellab/px_save.py`). `/create-image-pixen` e `/edit-image-pixen` = 1 geração cada. Total desta leva: 20 (sobraram 10 de 40).

**Nixy chibi** (`/create-image-pixen`, 48x48, `view` side, `direction` east, contorno preto, `detail` medium, seed 21). Em 32 px saiu borrada; 48 px ficou boa:
`cute chibi platformer game sprite of a small demon girl, full body standing still, side view facing right. Clean simple retro pixel art, crisp readable shapes, like Celeste or Shovel Knight, 2-head-tall chibi proportions. Purple hair down to the shoulders with one curled antenna strand on top, two small white horns, a white mask face with black X eyes and a jagged grin, black bodysuit, short purple cape behind her back, white gloves, black boots, thin purple devil tail with an arrow tip. Bold dark outline, flat colors, transparent background`

**Outras poses** (`/edit-image-pixen` sobre a parada, 48x48): pulo (seed 5) `same character jumping forward to the right: knees tucked up, both arms raised up and forward, hair and cape flowing upward behind her, tail curled. Keep the same design, colors and size` (veio com uma sombra solta embaixo, apagada por código); pendurada (seed 17) `same girl, same size, now hanging by her hands: both arms raised straight up above her head, white gloved hands at the very top of the image as if gripping an invisible ledge, her body dangling below, feet hanging down and slightly swinging, struggling face. Character only, no wall, no rock, no ledge, no background, nothing else drawn` (sem o "no wall" veio com uma parede e ela pequena). A segunda pose de respirar veio com defeito (braço solto); o jogo faz a respiração encolhendo a parada 1 px.

**Pedras** (`/create-image-pixen`, 64x48, side, seeds 4 e 9): `a single floating rock platform for a 2D platformer, side view. Flat walkable top covered in dark green moss, heavy dark slate grey stone body with cracks, the bottom narrows into jagged hanging rocky points with a few small pebbles crumbling off. Dark moody palette: charcoal grey, deep blue-grey, mossy dark green, subtle cold teal rim light on the top edge. Retro pixel art, chunky readable shapes, transparent background`

**Versão 2 (depois da edição do dono):** o dono redesenhou a parada (`art-source/novos/capitulo2-travessia/editados-pelo-dono/nixy-parada.png`). Pulo e pendurada refeitos com `/edit-image-pixen` sobre ela (seeds 5 e 17, mesmas descrições + "Keep her design: black face with white X eye and jagged white grin..."; limite de 500 letras na descrição). A respiração gerada mudou o rosto e não foi usada.

**Versão 3 (a do jogo):** o dono desenhou tudo em 16 px (parada, segurando, pulando, pedra), fez o fundo e o título fora. Fontes em `art-source/novos/capitulo2-travessia/v3-dono/`. O título veio sobre roxo (159,0,204): recortado por distância de cor (transparente abaixo de 90, borda suave até 170), cortado no contorno, 1100 px de largura e 96 cores. As versões geradas no PixelLab (brutos/) não são mais usadas.


## 31. Asas da Nixy (esquiva liberada no fim do Capítulo 3)

As asas são uma **camada separada**, desenhada por trás da Nixy (na direção Norte, de costas, ela fica por cima). Assim servem para parada, corrida, sprint e dano sem refazer nenhuma folha dela. Referência do visual: a última imagem da derrota da Shylph (`art-source/novos/shylph-derrota/19.jpg`), asas de anjo brancas com sombra cinza-lilás.

**Anexe junto com o prompt:** `art-source/novos/shylph-derrota/19.jpg` (as asas) e `public/assets/sprites/nixy/Idle/rotations/south.png` + `east.png` + `north.png` (tamanho e ângulo da Nixy no jogo).

**Folha:** 6 colunas × 5 linhas, células de 128×128, fundo verde puro `#00FF00`, total 768×640. Linhas de cima para baixo: **Sul, Sudeste, Leste, Nordeste, Norte** (as outras 3 direções eu espelho no código). Colunas 1–4: asas paradas batendo de leve (respiração). Colunas 5–6: a esquiva (asas abrem de uma vez e jogam para trás).

```
Pixel art sprite sheet of ONLY a pair of small feathered angel wings, with NO character drawn,
for a top-down 3/4 view action game. The wings belong to a tiny 64-pixel-tall demon girl
(attached image: purple hair, horns, black cloak) and must attach to her upper back between
the shoulder blades; leave the space where her body would be EMPTY (green), so the wings can
be layered behind her in the game.

Wing design copied from the attached illustration: pure white feathers, soft lilac-grey shading
on the underside, three rows of feathers (small coverts on top, long primaries at the tips),
rounded silhouette, slightly upswept tips, clean 1-pixel dark purple outline (#2a1035),
no blood, no glow, no gradients, limited palette (white, 3 lilac-greys, outline).

Grid: 6 columns x 5 rows, each cell exactly 128x128 pixels, total image 768x640.
Solid pure green background #00FF00 everywhere, no grid lines, no text, no shadows on the floor.
Same wing size in every cell: total wingspan about 110 pixels when spread, wing root at the
center of the cell, about 52 pixels from the top.

Rows (camera angle of the girl the wings attach to), top to bottom:
1. South: girl facing the camera, wings seen from the front peeking out from behind her
   shoulders on both sides, mostly the upper edges and tips visible.
2. South-east: girl facing down-right, near wing (left on screen) smaller and lower,
   far wing (right on screen) more visible above her shoulder.
3. East: girl facing right in profile, wings seen from the side, one wing visible in full,
   the other wing barely peeking behind it.
4. North-east: girl facing up-right, seen from behind at an angle, both wings visible with
   their feathered back side, far wing slightly smaller.
5. North: girl facing away from the camera, wings seen fully from behind, symmetrical,
   the whole feathered back side visible.

Columns, left to right:
1-4. Idle loop: wings half-folded, gently rising and lowering (frame 1 low, 2 mid, 3 high,
     4 mid), the motion is subtle, only 2-4 pixels of difference.
5. Dash start: wings snap fully open and wide, feathers spread.
6. Dash push: wings swept sharply backward and slightly down, long primaries trailing,
   2-3 loose white feathers flying off behind.

Crisp pixel art, consistent design in every cell, the wings must look identical between
rows apart from the angle. Do not draw the girl.
```

**Se a IA errar a grade:** peça uma linha (uma direção) por vez, 6 quadros numa faixa de 768×128, repetindo o mesmo texto e trocando "Rows" pela direção daquela linha.

**PixelLab (alternativa):** `/create-image-pixen` 128×128, fundo transparente, um pedido por direção e quadro, com o mesmo texto encurtado; gere primeiro o Sul parado (coluna 1) e use ele como referência (`/edit-image-pixen`) para todas as outras células, senão o desenho muda de uma para outra.