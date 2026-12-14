/**
 * Draws one frame of the corridor with Skia: a square stone corridor seen
 * from just behind the hero, the enemy ahead, and the hero over the shoulder.
 * Placeholder vector art made of paths, ovals and gradients (no images), so
 * gear sprites (V2) and biome textures (V3) can replace parts later.
 */
import { Skia, TileMode, type SkCanvas, type SkPaint } from '@shopify/react-native-skia';

import { biomePalette, enemyLook, type BiomePalette, type RGB } from './looks';
import type { View } from './playback';

const BG = '#07050b';

/** Corridor geometry in camera units: half width, ceiling height, floor depth; near and far clip. */
const HW = 1;
const HT = 1.25;
const HB = 1;
const NEAR = 0.35;
const FAR = 9;

const rgb = (c: RGB, k = 1, a = 1) =>
  `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${a})`;

function fill(color: string): SkPaint {
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setColor(Skia.Color(color));
  return p;
}

function stroke(color: string, width: number): SkPaint {
  const p = fill(color);
  p.setStyle(1); // stroke
  p.setStrokeWidth(width);
  return p;
}

function poly(canvas: SkCanvas, pts: readonly (readonly [number, number])[], paint: SkPaint, edge?: SkPaint) {
  const path = Skia.PathBuilder.Make();
  pts.forEach(([x, y], i) => (i === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
  path.close();
  const shape = path.build();
  canvas.drawPath(shape, paint);
  if (edge) canvas.drawPath(shape, edge);
}

const oval = (canvas: SkCanvas, cx: number, cy: number, rx: number, ry: number, paint: SkPaint) =>
  canvas.drawOval(Skia.XYWHRect(cx - rx, cy - ry, rx * 2, ry * 2), paint);

/** Distance shading: full colour near, fading into the dark. */
const depth = (z: number) => {
  const k = Math.max(0, 1 - (z - NEAR) / (FAR - 1.5));
  return 0.12 + 0.88 * k * k;
};

export function drawCorridor(canvas: SkCanvas, W: number, H: number, v: View, time: number) {
  const cx = W / 2;
  const cy = H * 0.42 + v.shake;
  const F = W * 0.62;
  const P = (x: number, y: number, z: number): [number, number] => [cx + (x * F) / z, cy - (y * F) / z];

  canvas.drawRect(Skia.XYWHRect(0, 0, W, H), fill(BG));
  const pal = biomePalette(v.floor);
  const off = ((v.cam % 1) + 1) % 1;
  const base = Math.floor(v.cam);

  for (let i = Math.ceil(FAR); i >= 0; i--) {
    const z0 = Math.max(NEAR, i - off);
    const z1 = i + 1 - off;
    if (z1 <= NEAR) continue;
    const zm = (z0 + z1) / 2;
    const k = depth(zm);
    const n = i + base;
    const odd = ((n % 2) + 2) % 2 === 1;
    const seam = stroke(rgb(pal.seam, k), 1);
    poly(canvas, [P(-HW, -HB, z0), P(0, -HB, z0), P(0, -HB, z1), P(-HW, -HB, z1)], fill(rgb(odd ? pal.floor : pal.floor2, k)), seam);
    poly(canvas, [P(0, -HB, z0), P(HW, -HB, z0), P(HW, -HB, z1), P(0, -HB, z1)], fill(rgb(odd ? pal.floor2 : pal.floor, k)), seam);
    poly(canvas, [P(-HW, HT, z0), P(HW, HT, z0), P(HW, HT, z1), P(-HW, HT, z1)], fill(rgb(pal.ceil, k)), seam);
    const mid = (HT - HB) / 2;
    for (const side of [-1, 1]) {
      [
        [-HB, mid],
        [mid, HT],
      ].forEach(([ya, yb], row) => {
        const alt = (((n + row + (side > 0 ? 1 : 0)) % 2) + 2) % 2 === 1;
        poly(
          canvas,
          [P(side * HW, ya, z0), P(side * HW, yb, z0), P(side * HW, yb, z1), P(side * HW, ya, z1)],
          fill(rgb(alt ? pal.wall : pal.wall2, k)),
          seam,
        );
      });
      // A torch every 4 blocks, alternating sides.
      if ((((n % 4) + 4) % 4) === (side > 0 ? 0 : 2) && z0 > NEAR + 0.2) drawTorch(canvas, P, F, side, zm, n, time, pal);
    }
  }
  // Darkness at the far end.
  const [ex0, ey0] = P(-HW, HT, FAR);
  const [ex1, ey1] = P(HW, -HB, FAR);
  canvas.drawRect(Skia.XYWHRect(ex0, ey0, ex1 - ex0, ey1 - ey0), fill(BG));

  if (v.enemy && v.enemy.dist < FAR - 0.5 && v.enemy.gone < 1) drawEnemy(canvas, P, F, v.enemy, time);
  drawHero(canvas, W, H, v);

  const vignette = Skia.Paint();
  vignette.setShader(
    Skia.Shader.MakeRadialGradient(
      { x: W / 2, y: H * 0.48 },
      H * 0.85,
      [Skia.Color('rgba(0,0,0,0)'), Skia.Color('rgba(0,0,0,0)'), Skia.Color('rgba(0,0,0,0.55)')],
      [0, 0.3, 1],
      TileMode.Clamp,
    ),
  );
  canvas.drawRect(Skia.XYWHRect(0, 0, W, H), vignette);
  if (v.fade > 0) canvas.drawRect(Skia.XYWHRect(0, 0, W, H), fill(`rgba(0,0,0,${Math.min(1, v.fade)})`));
}

type Project = (x: number, y: number, z: number) => [number, number];

function drawTorch(canvas: SkCanvas, P: Project, F: number, side: number, z: number, n: number, time: number, pal: BiomePalette) {
  const [lr, lg, lb] = pal.light;
  const [tx, ty] = P(side * HW * 0.97, 0.35, z);
  const s = F / z;
  const near = Math.max(0, 1 - z / FAR);
  const glow = Skia.Paint();
  glow.setShader(
    Skia.Shader.MakeRadialGradient(
      { x: tx, y: ty - s * 0.12 },
      s * 0.7,
      [Skia.Color(`rgba(${lr},${lg},${lb},${0.35 * near})`), Skia.Color(`rgba(${lr},${lg},${lb},0)`)],
      null,
      TileMode.Clamp,
    ),
  );
  canvas.drawRect(Skia.XYWHRect(tx - s, ty - s, 2 * s, 2 * s), glow);
  poly(
    canvas,
    [
      [tx - s * 0.025, ty],
      [tx + s * 0.025, ty],
      [tx + s * 0.015, ty - s * 0.1],
      [tx - s * 0.015, ty - s * 0.1],
    ],
    fill(rgb([70, 50, 30], depth(z))),
  );
  const flicker = 1 + 0.15 * Math.sin(time * 13 + n);
  // Flame: the biome's light, whiter close up.
  const hot = (q: number) => Math.round(q + (255 - q) * 0.35 * near);
  oval(canvas, tx, ty - s * 0.16, s * 0.035, s * 0.07 * flicker, fill(`rgba(${hot(lr)},${hot(lg)},${hot(lb)},${0.5 + 0.5 * near})`));
}

const SHAPE_WIDTH: Record<string, number> = { critter: 0.3, humanoid: 0.3, brute: 0.5, chest: 0.4 };

function drawEnemy(canvas: SkCanvas, P: Project, F: number, e: NonNullable<View['enemy']>, time: number) {
  const z = Math.max(0.9, e.dist);
  const s = F / z;
  const [x, y] = P(0.12, -HB, z);
  const k = Math.max(0.15, 1 - (z - 1) / 8);
  const flash = Math.min(1, e.flash + e.gone * 0.5);
  const alpha = 1 - e.gone;
  const tint = (c: RGB) =>
    `rgba(${c.map((q, i) => Math.round(q * k * (1 - flash) + (i === 0 ? 255 : 230) * flash)).join(',')},${alpha})`;
  const bob = Math.sin(time * 4) * s * 0.01;
  const recoil = e.flash > 0 ? s * 0.05 : 0;
  const look = e.type === 'chest' ? null : enemyLook(e.type);
  const eyeOf = (c: RGB) => fill(`rgba(${c[0]},${c[1]},${c[2]},${alpha})`);

  canvas.save();
  canvas.translate(x + recoil, y);
  oval(canvas, 0, 0, s * (SHAPE_WIDTH[look?.shape ?? 'chest'] ?? 0.3) * 0.6, s * 0.05, fill(`rgba(0,0,0,${0.35 * alpha})`));
  if (!look) {
    // Placeholder chest (V3 draws a proper one): a wooden box with gold bands; the lid tips back as it opens.
    const wood = fill(tint([120, 78, 40]));
    const band = fill(tint([230, 180, 70]));
    const w = s * 0.24;
    const h = s * 0.2;
    canvas.drawRect(Skia.XYWHRect(-w, -h, 2 * w, h), wood);
    canvas.drawRect(Skia.XYWHRect(-w, -h * 0.62, 2 * w, h * 0.14), band);
    canvas.drawRect(Skia.XYWHRect(-s * 0.025, -h * 0.75, s * 0.05, h * 0.3), band);
    const open = Math.min(1, e.gone * 3);
    if (open > 0) {
      const glow = Skia.Paint();
      glow.setShader(
        Skia.Shader.MakeRadialGradient(
          { x: 0, y: -h },
          s * 0.45,
          [Skia.Color(`rgba(255,215,110,${0.7 * alpha})`), Skia.Color('rgba(255,215,110,0)')],
          null,
          TileMode.Clamp,
        ),
      );
      canvas.drawRect(Skia.XYWHRect(-s * 0.5, -h - s * 0.5, s, s * 0.6), glow);
    }
    const lidTop = -h - s * 0.1 - open * s * 0.12;
    poly(canvas, [[-w, -h], [w, -h], [w * (1 - 0.15 * open), lidTop], [-w * (1 - 0.15 * open), lidTop]], wood);
    canvas.drawRect(Skia.XYWHRect(-w, -h - s * 0.02, 2 * w, s * 0.03), band);
  } else if (look.shape === 'critter') {
    canvas.scale(1.5, 1.5);
    const body = fill(tint(look.body));
    oval(canvas, 0, -s * 0.1 + bob, s * 0.2, s * 0.1, body);
    oval(canvas, -s * 0.16, -s * 0.13 + bob, s * 0.09, s * 0.07, body);
    const tail = Skia.PathBuilder.Make();
    tail.moveTo(s * 0.18, -s * 0.08);
    tail.quadTo(s * 0.35, -s * 0.02, s * 0.3, -s * 0.2);
    canvas.drawPath(tail.build(), stroke(tint(look.trim), s * 0.02));
    canvas.drawCircle(-s * 0.2, -s * 0.15 + bob, s * 0.015, eyeOf(look.eye));
  } else if (look.shape === 'humanoid') {
    const skin = fill(tint(look.body));
    poly(canvas, [[-s * 0.13, 0], [s * 0.13, 0], [s * 0.1, -s * 0.42 + bob], [-s * 0.1, -s * 0.42 + bob]], skin);
    canvas.drawCircle(0, -s * 0.52 + bob, s * 0.11, skin);
    poly(canvas, [[-s * 0.09, -s * 0.55 + bob], [-s * 0.24, -s * 0.62 + bob], [-s * 0.08, -s * 0.5 + bob]], skin);
    poly(canvas, [[s * 0.09, -s * 0.55 + bob], [s * 0.24, -s * 0.62 + bob], [s * 0.08, -s * 0.5 + bob]], skin);
    canvas.drawRect(Skia.XYWHRect(-s * 0.135, -s * 0.22 + bob, s * 0.27, s * 0.08), fill(tint(look.trim)));
    const eye = eyeOf(look.eye);
    canvas.drawCircle(-s * 0.04, -s * 0.53 + bob, s * 0.017, eye);
    canvas.drawCircle(s * 0.04, -s * 0.53 + bob, s * 0.017, eye);
    const knife = Skia.PathBuilder.Make();
    knife.moveTo(s * 0.15, -s * 0.25);
    knife.lineTo(s * 0.28, -s * 0.48);
    canvas.drawPath(knife.build(), stroke(tint(look.weapon), s * 0.025));
  } else {
    const skin = fill(tint(look.body));
    poly(canvas, [[-s * 0.3, 0], [s * 0.3, 0], [s * 0.36, -s * 0.85 + bob], [-s * 0.36, -s * 0.85 + bob]], skin);
    canvas.drawCircle(0, -s * 0.97 + bob, s * 0.16, skin);
    oval(canvas, -s * 0.42, -s * 0.55 + bob, s * 0.08, s * 0.25, skin);
    oval(canvas, s * 0.42, -s * 0.55 + bob, s * 0.08, s * 0.25, skin);
    canvas.drawRect(Skia.XYWHRect(-s * 0.3, -s * 0.38 + bob, s * 0.6, s * 0.12), fill(tint(look.trim)));
    const eye = eyeOf(look.eye);
    canvas.drawCircle(-s * 0.06, -s * 0.99 + bob, s * 0.022, eye);
    canvas.drawCircle(s * 0.06, -s * 0.99 + bob, s * 0.022, eye);
    const club = fill(tint(look.weapon));
    canvas.drawRect(Skia.XYWHRect(s * 0.42, -s * 0.95 + bob, s * 0.08, s * 0.55), club);
    canvas.drawCircle(s * 0.46, -s * 0.95 + bob, s * 0.12, club);
  }
  canvas.restore();
}

function drawHero(canvas: SkCanvas, W: number, H: number, v: View) {
  const s = H * 0.44;
  const lunge = v.lunge;
  const x = W * 0.27 + lunge * s * 0.06;
  const y = H + s * 0.12 - v.heroBob * s * 0.06 - lunge * s * 0.03;
  const c = (q: RGB) => rgb([q[0] * (1 - v.hurt) + 220 * v.hurt, q[1] * (1 - v.hurt) + 40 * v.hurt, q[2] * (1 - v.hurt) + 40 * v.hurt]);

  canvas.save();
  canvas.translate(x, y);
  canvas.scale(1 - lunge * 0.04, 1 - lunge * 0.04);
  // Cape
  const cape = Skia.PathBuilder.Make();
  cape.moveTo(-s * 0.42, 0);
  cape.lineTo(s * 0.42, 0);
  cape.lineTo(s * 0.3, -s * 0.62);
  cape.quadTo(0, -s * 0.7, -s * 0.3, -s * 0.62);
  cape.close();
  canvas.drawPath(cape.build(), fill(c([108, 60, 170])));
  const folds = Skia.PathBuilder.Make();
  folds.moveTo(-s * 0.1, -s * 0.6);
  folds.lineTo(-s * 0.14, 0);
  folds.moveTo(s * 0.1, -s * 0.6);
  folds.lineTo(s * 0.14, 0);
  canvas.drawPath(folds.build(), stroke(c([80, 42, 128]), s * 0.012));
  // Shoulders
  const steel = fill(c([140, 130, 150]));
  oval(canvas, -s * 0.3, -s * 0.6, s * 0.13, s * 0.08, steel);
  oval(canvas, s * 0.3, -s * 0.6, s * 0.13, s * 0.08, steel);
  // Sword over the right shoulder; swings forward on a lunge
  canvas.save();
  canvas.translate(s * 0.36, -s * 0.55);
  canvas.rotate((0.35 - lunge * 0.6) * (180 / Math.PI), 0, 0);
  poly(
    canvas,
    [
      [-s * 0.025, 0],
      [s * 0.025, 0],
      [s * 0.02, -s * 0.5],
      [0, -s * 0.56],
      [-s * 0.02, -s * 0.5],
    ],
    fill('#cfd3dc'),
  );
  const hilt = fill('#8a6a3a');
  canvas.drawRect(Skia.XYWHRect(-s * 0.08, -s * 0.01, s * 0.16, s * 0.035), hilt);
  canvas.drawRect(Skia.XYWHRect(-s * 0.02, 0, s * 0.04, s * 0.12), hilt);
  canvas.restore();
  // Hood
  oval(canvas, 0, -s * 0.76, s * 0.15, s * 0.17, fill(c([84, 46, 136])));
  const tip = Skia.PathBuilder.Make();
  tip.moveTo(-s * 0.06, -s * 0.9);
  tip.quadTo(0, -s * 0.98, s * 0.06, -s * 0.9);
  tip.lineTo(0, -s * 0.8);
  tip.close();
  canvas.drawPath(tip.build(), fill(c([60, 32, 100])));
  canvas.restore();
}
