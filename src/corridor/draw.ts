/**
 * Draws one frame of the corridor with Skia: a square stone corridor seen
 * from just behind the hero, the enemy ahead, and the hero over the shoulder.
 * Placeholder vector art made of paths, ovals and gradients (no images), so
 * gear sprites (V2) and biome textures (V3) can replace parts later.
 */
import { Skia, TileMode, type SkCanvas, type SkPaint } from '@shopify/react-native-skia';

import { biomePalette, enemyLook, heroLook, type BiomePalette, type HeroLook, type PieceLook, type RGB } from './looks';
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
  drawHero(canvas, W, H, v, heroLook(v.gear), time);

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

const CLOTH: RGB = [108, 60, 170];
const CLOTH_DARK: RGB = [80, 42, 128];
const HOOD: RGB = [84, 46, 136];
const TUNIC: RGB = [96, 74, 62];
const TROUSERS: RGB = [52, 44, 62];
const SKIN: RGB = [214, 170, 130];
const WRAPS: RGB = [128, 108, 84];
const HAFT: RGB = [110, 80, 48];

/** The hero from behind, feet at the bottom of the view, in the gear they wear. */
function drawHero(canvas: SkCanvas, W: number, H: number, v: View, look: HeroLook, time: number) {
  const s = H * 0.54;
  const lunge = v.lunge;
  const x = W * 0.23 + lunge * s * 0.05;
  const y = H - H * 0.015 - v.heroBob * s * 0.03 - lunge * s * 0.02;
  const hurt = v.hurt;
  const tone = (q: RGB): RGB => [q[0] * (1 - hurt) + 220 * hurt, q[1] * (1 - hurt) + 40 * hurt, q[2] * (1 - hurt) + 40 * hurt];
  const c = (q: RGB, k = 1, a = 1) => rgb(tone(q), k, a);
  const pulse = 0.75 + 0.25 * Math.sin(time * 5);

  /** A soft glow behind an Epic piece (or runes / embers on the material). */
  const glow = (gx: number, gy: number, r: number, col: RGB, a: number) => {
    const g = Skia.Paint();
    g.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: gx, y: gy },
        r,
        [Skia.Color(rgb(col, 1, a)), Skia.Color(rgb(col, 1, 0))],
        null,
        TileMode.Clamp,
      ),
    );
    canvas.drawRect(Skia.XYWHRect(gx - r, gy - r, 2 * r, 2 * r), g);
  };
  const aura = (p: PieceLook | null, gx: number, gy: number, r: number) => {
    if (p?.epic && p.trim) glow(gx, gy, r, p.trim, 0.45 * pulse);
  };
  const edge = (p: PieceLook) => (p.trim ? stroke(c(p.trim), s * 0.012) : stroke(c(p.material.shine), s * 0.008));

  canvas.save();
  canvas.translate(x, y);
  canvas.scale(1 - lunge * 0.03, 1 - lunge * 0.03);

  // Legs: one lifts on each step, left and right in turn.
  for (const side of [-1, 1]) {
    const lift = Math.max(0, side * v.stride) * s * 0.05;
    const lx = side * s * 0.1;
    canvas.save();
    canvas.translate(lx, -lift);
    canvas.drawRect(Skia.XYWHRect(-s * 0.045, -s * 0.38, s * 0.09, s * 0.28), fill(c(TROUSERS)));
    const boots = look.feet;
    if (boots) {
      aura(boots, 0, -s * 0.07, s * 0.14);
      const m = boots.material;
      poly(canvas, [[-s * 0.055, -s * 0.16], [s * 0.055, -s * 0.16], [s * 0.06, 0], [-s * 0.06, 0]], fill(c(m.base)));
      canvas.drawRect(Skia.XYWHRect(-s * 0.06, -s * 0.17, s * 0.12, s * 0.035), fill(c(m.shine)));
      canvas.drawRect(Skia.XYWHRect(-s * 0.06, -s * 0.02, s * 0.12, s * 0.02), fill(c([30, 24, 30])));
      if (m.glow) canvas.drawRect(Skia.XYWHRect(-s * 0.01, -s * 0.13, s * 0.02, s * 0.09), fill(rgb(m.glow, 1, 0.85)));
      if (boots.trim) canvas.drawRect(Skia.XYWHRect(-s * 0.06, -s * 0.15, s * 0.12, s * 0.012), fill(c(boots.trim)));
    } else {
      poly(canvas, [[-s * 0.045, -s * 0.1], [s * 0.045, -s * 0.1], [s * 0.05, 0], [-s * 0.05, 0]], fill(c(WRAPS)));
      const bands = Skia.PathBuilder.Make();
      bands.moveTo(-s * 0.045, -s * 0.07);
      bands.lineTo(s * 0.045, -s * 0.05);
      bands.moveTo(-s * 0.045, -s * 0.035);
      bands.lineTo(s * 0.045, -s * 0.015);
      canvas.drawPath(bands.build(), stroke(c([90, 74, 58]), s * 0.008));
    }
    canvas.restore();
  }

  // Arms at the sides: mail sleeves or a cloth tunic.
  const mail = look.body;
  const sleeve = mail ? mail.material.base : TUNIC;
  for (const side of [-1, 1]) {
    oval(canvas, side * s * 0.27, -s * 0.58, s * 0.055, s * 0.15, fill(c(sleeve)));
    if (mail) {
      const rings = stroke(c(mail.material.shine, 0.9), s * 0.006);
      for (let r = 0; r < 4; r++) {
        const ry = -s * (0.68 - r * 0.06);
        const arc = Skia.PathBuilder.Make();
        arc.moveTo(side * s * 0.23, ry);
        arc.quadTo(side * s * 0.27, ry + s * 0.025, side * s * 0.31, ry);
        canvas.drawPath(arc.build(), rings);
      }
    }
    canvas.drawCircle(side * s * 0.27, -s * 0.44, s * 0.04, fill(c(SKIN)));
  }

  // Cape, with the set's emblem.
  const cape = Skia.PathBuilder.Make();
  cape.moveTo(-s * 0.3, -s * 0.3);
  cape.quadTo(0, -s * 0.27, s * 0.3, -s * 0.3);
  cape.lineTo(s * 0.22, -s * 0.76);
  cape.quadTo(0, -s * 0.8, -s * 0.22, -s * 0.76);
  cape.close();
  canvas.drawPath(cape.build(), fill(c(CLOTH)));
  const folds = Skia.PathBuilder.Make();
  folds.moveTo(-s * 0.08, -s * 0.74);
  folds.lineTo(-s * 0.12, -s * 0.3);
  folds.moveTo(s * 0.08, -s * 0.74);
  folds.lineTo(s * 0.12, -s * 0.3);
  canvas.drawPath(folds.build(), stroke(c(CLOTH_DARK), s * 0.01));
  if (look.set) {
    const bright = look.set.pieces >= 3;
    if (bright) glow(0, -s * 0.52, s * 0.12, look.set.colour, 0.5);
    poly(
      canvas,
      [[0, -s * 0.6], [s * 0.05, -s * 0.52], [0, -s * 0.44], [-s * 0.05, -s * 0.52]],
      fill(c(look.set.colour, bright ? 1 : 0.6)),
      stroke(c([40, 24, 60]), s * 0.008),
    );
  }

  // Pauldrons: only with mail.
  if (mail) {
    aura(mail, 0, -s * 0.72, s * 0.4);
    for (const side of [-1, 1]) {
      oval(canvas, side * s * 0.25, -s * 0.74, s * 0.11, s * 0.065, fill(c(mail.material.base)));
      oval(canvas, side * s * 0.25, -s * 0.76, s * 0.07, s * 0.025, fill(c(mail.material.shine)));
      if (mail.material.glow) canvas.drawCircle(side * s * 0.25, -s * 0.73, s * 0.015, fill(rgb(mail.material.glow, 1, 0.9)));
      if (mail.trim) oval(canvas, side * s * 0.25, -s * 0.74, s * 0.11, s * 0.065, edge(mail));
    }
  }

  // Head: a hood, or the helm over it.
  const helm = look.head;
  if (helm) {
    aura(helm, 0, -s * 0.88, s * 0.22);
    const m = helm.material;
    if (helm.epic && helm.trim) {
      const plume = Skia.PathBuilder.Make();
      plume.moveTo(-s * 0.02, -s * 0.98);
      plume.quadTo(s * 0.02, -s * 1.12, s * 0.12, -s * 1.06);
      plume.quadTo(s * 0.06, -s * 1.02, s * 0.03, -s * 0.96);
      plume.close();
      canvas.drawPath(plume.build(), fill(c(helm.trim)));
    }
    oval(canvas, 0, -s * 0.87, s * 0.125, s * 0.13, fill(c(m.base)));
    const ridge = Skia.PathBuilder.Make();
    ridge.moveTo(0, -s * 0.995);
    ridge.lineTo(0, -s * 0.79);
    canvas.drawPath(ridge.build(), stroke(c(m.shine), s * 0.018));
    canvas.drawRect(Skia.XYWHRect(-s * 0.13, -s * 0.81, s * 0.26, s * 0.035), fill(c(helm.trim ?? m.shine)));
    if (m.glow) {
      canvas.drawCircle(-s * 0.06, -s * 0.88, s * 0.012, fill(rgb(m.glow, 1, 0.9)));
      canvas.drawCircle(s * 0.06, -s * 0.88, s * 0.012, fill(rgb(m.glow, 1, 0.9)));
    }
  } else {
    oval(canvas, 0, -s * 0.86, s * 0.12, s * 0.135, fill(c(HOOD)));
    const tip = Skia.PathBuilder.Make();
    tip.moveTo(-s * 0.05, -s * 0.97);
    tip.quadTo(0, -s * 1.04, s * 0.05, -s * 0.97);
    tip.lineTo(0, -s * 0.9);
    tip.close();
    canvas.drawPath(tip.build(), fill(c([60, 32, 100])));
  }

  // Weapon in the right hand, raised over the shoulder; it swings forward on a lunge.
  const weapon = look.weapon;
  canvas.save();
  canvas.translate(s * 0.31, -s * 0.66);
  if (!weapon) {
    // Bare hands: a fist that punches forward.
    canvas.drawCircle(lunge * s * 0.04, -lunge * s * 0.1, s * 0.045, fill(c(SKIN)));
  } else if (weapon.kind === 'maul') {
    canvas.rotate((0.45 - lunge * 1.1) * (180 / Math.PI), 0, 0);
    const m = weapon.material;
    aura(weapon, 0, -s * 0.5, s * 0.22);
    canvas.drawRect(Skia.XYWHRect(-s * 0.018, -s * 0.5, s * 0.036, s * 0.6), fill(c(HAFT)));
    canvas.drawRect(Skia.XYWHRect(-s * 0.11, -s * 0.6, s * 0.22, s * 0.13), fill(c(m.base)));
    canvas.drawRect(Skia.XYWHRect(-s * 0.11, -s * 0.6, s * 0.22, s * 0.03), fill(c(m.shine)));
    canvas.drawRect(Skia.XYWHRect(-s * 0.11, -s * 0.6, s * 0.22, s * 0.13), edge(weapon));
    if (m.glow) canvas.drawRect(Skia.XYWHRect(-s * 0.07, -s * 0.54, s * 0.14, s * 0.015), fill(rgb(m.glow, 1, 0.9)));
    if (weapon.trim) canvas.drawCircle(0, -s * 0.535, s * 0.025, fill(c(weapon.trim)));
    canvas.drawCircle(0, 0, s * 0.04, fill(c(SKIN)));
  } else {
    canvas.rotate((0.35 - lunge * 0.6) * (180 / Math.PI), 0, 0);
    const m = weapon.material;
    aura(weapon, 0, -s * 0.3, s * 0.24);
    const blade: [number, number][] = [
      [-s * 0.025, 0],
      [s * 0.025, 0],
      [s * 0.02, -s * 0.46],
      [0, -s * 0.52],
      [-s * 0.02, -s * 0.46],
    ];
    poly(canvas, blade, fill(c(m.base)), edge(weapon));
    const fuller = Skia.PathBuilder.Make();
    fuller.moveTo(0, -s * 0.02);
    fuller.lineTo(0, -s * 0.44);
    canvas.drawPath(fuller.build(), stroke(m.glow ? rgb(m.glow, 1, 0.9) : c(m.shine), s * 0.01));
    const hilt = fill(c(HAFT));
    canvas.drawRect(Skia.XYWHRect(-s * 0.075, -s * 0.01, s * 0.15, s * 0.03), fill(c(m.shine, 0.8)));
    canvas.drawRect(Skia.XYWHRect(-s * 0.018, 0.02 * s, s * 0.036, s * 0.09), hilt);
    canvas.drawCircle(0, s * 0.12, s * 0.025, fill(c(weapon.trim ?? m.shine)));
    canvas.drawCircle(0, s * 0.06, s * 0.04, fill(c(SKIN)));
  }
  canvas.restore();
  // New gear going on: a bright flash over the hero.
  if (v.shine > 0) {
    glow(0, -s * 0.55, s * 0.7, [255, 236, 170], v.shine);
    // A ring of light that widens as the gear goes on.
    canvas.drawCircle(0, -s * 0.55, s * (0.25 + 0.35 * (1 - v.shine)), stroke(`rgba(255,246,210,${0.9 * v.shine})`, s * 0.025));
  }
  canvas.restore();
}
