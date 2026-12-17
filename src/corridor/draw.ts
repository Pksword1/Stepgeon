/**
 * Draws one frame of the corridor with Skia: a square stone corridor seen
 * from just behind the hero, the enemy ahead, and the hero over the shoulder.
 * Vector art made of paths, ovals and gradients (no images): each biome
 * dresses the corridor in its own texture, light and drifting motes, and each
 * enemy type has its own figure.
 */
import { Skia, TileMode, type SkCanvas, type SkPaint } from '@shopify/react-native-skia';

import {
  biomePalette,
  enemyLook,
  heroLook,
  type BiomePalette,
  type ChestLook,
  type EnemyFigure,
  type EnemyLook,
  type HeroLook,
  type PieceLook,
  type RGB,
} from './looks';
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
  const tex = pal.texture;

  for (let i = Math.ceil(FAR); i >= 0; i--) {
    const z0 = Math.max(NEAR, i - off);
    const z1 = i + 1 - off;
    if (z1 <= NEAR) continue;
    const zm = (z0 + z1) / 2;
    const k = depth(zm);
    const n = i + base;
    const odd = ((n % 2) + 2) % 2 === 1;
    const seam = tex === 'void' ? stroke(rgb(pal.accent, 1, 0.55 * k), Math.max(1, (F * 0.012) / zm)) : stroke(rgb(pal.seam, k), 1);
    poly(canvas, [P(-HW, -HB, z0), P(0, -HB, z0), P(0, -HB, z1), P(-HW, -HB, z1)], fill(rgb(odd ? pal.floor : pal.floor2, k)), seam);
    poly(canvas, [P(0, -HB, z0), P(HW, -HB, z0), P(HW, -HB, z1), P(0, -HB, z1)], fill(rgb(odd ? pal.floor2 : pal.floor, k)), seam);
    // The Abyss has no ceiling: the walls rise into the dark.
    if (tex !== 'void') poly(canvas, [P(-HW, HT, z0), P(HW, HT, z0), P(HW, HT, z1), P(-HW, HT, z1)], fill(rgb(pal.ceil, k)), seam);
    const mid = (HT - HB) / 2;
    const wallSeam = tex === 'void' ? undefined : seam;
    for (const side of [-1, 1]) {
      [
        [-HB, mid],
        [mid, HT],
      ].forEach(([ya, yb], row) => {
        const alt = (((n + row + (side > 0 ? 1 : 0)) % 2) + 2) % 2 === 1;
        const dim = tex === 'void' && row === 1 ? 0.45 : 1;
        poly(
          canvas,
          [P(side * HW, ya, z0), P(side * HW, yb, z0), P(side * HW, yb, z1), P(side * HW, ya, z1)],
          fill(rgb(alt ? pal.wall : pal.wall2, k * dim)),
          wallSeam,
        );
      });
    }
    dressBlock(canvas, P, F, pal, n, i - off, z0, z1, k, time);
    for (const side of [-1, 1]) drawLamp(canvas, P, F, pal, side, n, i - off, z0, time);
  }
  // Darkness at the far end.
  const [ex0, ey0] = P(-HW, HT, FAR);
  const [ex1, ey1] = P(HW, -HB, FAR);
  canvas.drawRect(Skia.XYWHRect(ex0, ey0, ex1 - ex0, ey1 - ey0), fill(BG));
  if (tex === 'void') {
    // The walls fade into the dark above.
    const top = Skia.Paint();
    top.setShader(
      Skia.Shader.MakeLinearGradient({ x: 0, y: 0 }, { x: 0, y: H * 0.38 }, [Skia.Color(BG), Skia.Color('rgba(7,5,11,0)')], null, TileMode.Clamp),
    );
    canvas.drawRect(Skia.XYWHRect(0, 0, W, H * 0.38), top);
  }
  if (pal.lamp === 'lava') {
    // Heat from the lava channel, strongest near the hero.
    const heat = Skia.Paint();
    const [lr, lg, lb] = pal.accent;
    const pulse = 0.85 + 0.15 * Math.sin(time * 2.2);
    heat.setShader(
      Skia.Shader.MakeLinearGradient(
        { x: 0, y: H },
        { x: 0, y: H * 0.45 },
        [Skia.Color(`rgba(${lr},${lg},${lb},${0.22 * pulse})`), Skia.Color(`rgba(${lr},${lg},${lb},0)`)],
        null,
        TileMode.Clamp,
      ),
    );
    canvas.drawRect(Skia.XYWHRect(0, H * 0.45, W, H * 0.55), heat);
  }

  if (v.enemy && v.enemy.dist < FAR - 0.5 && v.enemy.gone < 1) drawEnemy(canvas, P, F, v.enemy, time, pal);
  if (pal.motes) drawMotes(canvas, P, F, pal, time);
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

/** A stable 0..1 number for corridor block n and detail k, so the dressing stays put as the hero walks. */
function hash(n: number, k: number): number {
  let h = Math.imul(n | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A soft round glow. */
function glowAt(canvas: SkCanvas, x: number, y: number, r: number, c: RGB, a: number) {
  if (r <= 0 || a <= 0) return;
  const g = Skia.Paint();
  g.setShader(
    Skia.Shader.MakeRadialGradient({ x, y }, r, [Skia.Color(rgb(c, 1, a)), Skia.Color(rgb(c, 1, 0))], null, TileMode.Clamp),
  );
  canvas.drawRect(Skia.XYWHRect(x - r, y - r, 2 * r, 2 * r), g);
}

/** A line along the wall between two (y, z) points, clipped to what is in front of the camera. */
function wallLine(path: ReturnType<typeof Skia.PathBuilder.Make>, P: Project, side: number, y0: number, z0: number, y1: number, z1: number, zMin: number) {
  if (Math.max(z0, z1) <= zMin) return;
  if (z0 < zMin) {
    y0 = y0 + ((y1 - y0) * (zMin - z0)) / (z1 - z0);
    z0 = zMin;
  } else if (z1 < zMin) {
    y1 = y1 + ((y0 - y1) * (zMin - z1)) / (z0 - z1);
    z1 = zMin;
  }
  const [ax, ay] = P(side * HW, y0, z0);
  const [bx, by] = P(side * HW, y1, z1);
  path.moveTo(ax, ay);
  path.lineTo(bx, by);
}

/** The biome's texture on one corridor block: brick, rock, crypt stone, basalt or the void. zs is the block's unclipped start. */
function dressBlock(canvas: SkCanvas, P: Project, F: number, pal: BiomePalette, n: number, zs: number, z0: number, z1: number, k: number, time: number) {
  const zm = (z0 + z1) / 2;
  const line = (w: number) => Math.max(0.7, (F * w) / zm);
  const zMin = z0 + 0.001;
  /** Mortar or seam lines: courses of height h with joints at the given offsets, alternating by course. */
  const courses = (h: number, joints: readonly (readonly number[])[], col: RGB, width: number) => {
    const path = Skia.PathBuilder.Make();
    for (const side of [-1, 1]) {
      const rows = Math.round((HT + HB) / h);
      for (let c = 0; c < rows; c++) {
        const y = -HB + c * h;
        if (c > 0) wallLine(path, P, side, y, zs, y, zs + 1, zMin);
        for (const o of joints[c % joints.length]) wallLine(path, P, side, y, zs + o, y + h, zs + o, zMin);
      }
    }
    canvas.drawPath(path.build(), stroke(rgb(col, k), line(width)));
  };

  switch (pal.texture) {
    case 'brick': {
      // A few darker bricks, mortar courses, and a ceiling beam at each block.
      for (const side of [-1, 1]) {
        for (let j = 0; j < 2; j++) {
          const c = Math.floor(hash(n, side * 10 + j) * 9);
          const odd = c % 2 === 1;
          const o = odd ? (hash(n, side * 20 + j) < 0.5 ? 0.25 : -0.25) : 0;
          const za = Math.max(zMin, zs + 0.5 * (hash(n, side * 30 + j) < 0.5 ? 0 : 1) + o);
          const zb = Math.min(zs + 1, za + 0.5);
          if (zb <= za) continue;
          const ya = -HB + c * 0.25;
          poly(canvas, [P(side * HW, ya, za), P(side * HW, ya + 0.25, za), P(side * HW, ya + 0.25, zb), P(side * HW, ya, zb)], fill(rgb(pal.seam, k, 0.35)));
        }
      }
      courses(0.25, [[0.5], [0.25, 0.75]], pal.seam, 0.008);
      if (zs > NEAR) {
        const beam = fill(rgb(pal.accent, k));
        poly(canvas, [P(-HW, HT, zs), P(HW, HT, zs), P(HW, HT, zs + 0.16), P(-HW, HT, zs + 0.16)], beam, stroke(rgb(pal.seam, k), 1));
        for (const side of [-1, 1])
          poly(canvas, [P(side * HW, HT, zs), P(side * HW, HT - 0.12, zs), P(side * HW, HT - 0.12, zs + 0.16), P(side * HW, HT, zs + 0.16)], fill(rgb(pal.accent, k * 0.8)));
      }
      break;
    }
    case 'rock': {
      // Lumpy rock, moss along the foot of the walls, stalactites overhead.
      for (const side of [-1, 1]) {
        for (let j = 0; j < 2; j++) {
          const cyy = -0.5 + hash(n, side * 7 + j) * 1.4;
          const czz = zs + 0.25 + hash(n, side * 9 + j) * 0.5;
          const r = 0.16 + hash(n, side * 11 + j) * 0.14;
          if (czz - r < zMin) continue;
          const pts: [number, number][] = [];
          for (let a = 0; a < 8; a++) {
            const t = (a / 8) * Math.PI * 2;
            const rr = r * (0.75 + 0.35 * hash(n * 8 + a, side * 13 + j));
            pts.push(P(side * HW, cyy + Math.sin(t) * rr * 0.9, czz + Math.cos(t) * rr));
          }
          poly(canvas, pts, fill(rgb(pal.wall2, k * 0.82)), stroke(rgb(pal.wall, k * 1.25), line(0.006)));
        }
        const moss: [number, number][] = [P(side * HW, -HB, Math.max(zMin, zs))];
        for (let q = 0; q <= 4; q++) {
          const z = Math.max(zMin, zs + q * 0.25);
          moss.push(P(side * HW, -HB + 0.05 + 0.08 * hash(n * 5 + q, side), z));
        }
        moss.push(P(side * HW, -HB, zs + 1));
        poly(canvas, moss, fill(rgb(pal.accent, k)));
      }
      for (let j = 0; j < 2; j++) {
        const x = -0.8 + hash(n, 40 + j) * 1.6;
        const z = zs + hash(n, 50 + j);
        if (z < NEAR + 0.15) continue;
        const len = 0.18 + hash(n, 60 + j) * 0.25;
        poly(canvas, [P(x - 0.07, HT, z), P(x + 0.07, HT, z), P(x, HT - len, z)], fill(rgb(pal.wall2, k * 0.9)));
      }
      break;
    }
    case 'crypt': {
      // Big stone blocks, burial niches with a skull, shallow water on the floor.
      courses(0.45, [[0.5], [0.25, 0.75]], pal.seam, 0.01);
      for (const side of [-1, 1]) {
        const m = ((n % 3) + 3) % 3;
        if (m !== (side > 0 ? 0 : 1) || zs + 0.25 < zMin) continue;
        const arch: [number, number][] = [P(side * HW, -0.05, zs + 0.3), P(side * HW, -0.05, zs + 0.7)];
        for (let a = 0; a <= 6; a++) {
          const t = (a / 6) * Math.PI;
          arch.push(P(side * HW, 0.32 + Math.sin(t) * 0.16, zs + 0.5 + Math.cos(t) * 0.2));
        }
        poly(canvas, arch, fill(rgb(pal.seam, k * 0.7)), stroke(rgb(pal.wall, k * 1.2), line(0.01)));
        const [sx, sy] = P(side * (HW - 0.05), 0.1, zs + 0.5);
        const r = (F / (zs + 0.5)) * 0.065;
        const bone: RGB = [214, 208, 190];
        canvas.drawCircle(sx, sy - r * 0.2, r, fill(rgb(bone, k)));
        canvas.drawRect(Skia.XYWHRect(sx - r * 0.55, sy + r * 0.5, r * 1.1, r * 0.5), fill(rgb(bone, k)));
        const hole = fill(rgb(pal.seam, k * 0.5));
        canvas.drawCircle(sx - r * 0.38, sy - r * 0.2, r * 0.26, hole);
        canvas.drawCircle(sx + r * 0.38, sy - r * 0.2, r * 0.26, hole);
      }
      // Water: a dark sheen over the floor and slow ripples.
      poly(canvas, [P(-HW, -HB, z0), P(HW, -HB, z0), P(HW, -HB, z1), P(-HW, -HB, z1)], fill(rgb(pal.accent, 1, 0.38 * k + 0.1)));
      const rz = zs + 0.5;
      if (rz > NEAR + 0.2) {
        const phase = (time * 0.5 + hash(n, 70)) % 1;
        const r = 0.08 + 0.3 * phase;
        const [rx, ry] = P(-0.6 + hash(n, 71) * 1.2, -HB, rz);
        const sx = (F * r) / rz;
        const sy = (F * HB * r) / (rz * rz);
        canvas.drawOval(Skia.XYWHRect(rx - sx, ry - sy, sx * 2, sy * 2), stroke(rgb(pal.light, k, 0.35 * (1 - phase)), line(0.006)));
      }
      break;
    }
    case 'basalt': {
      // Basalt columns, glowing cracks, and a lava channel down the middle of the floor.
      // Rough basalt blocks of uneven length.
      courses(0.375, [[0.35, 0.7], [0.15, 0.55, 0.85], [0.45], [0.25, 0.65]], pal.seam, 0.012);
      const pulse = 0.7 + 0.3 * Math.sin(time * 3 + n);
      for (const side of [-1, 1]) {
        if (hash(n, side * 3) > 0.7) continue;
        const path = Skia.PathBuilder.Make();
        let y = -0.9 + hash(n, side * 5) * 1.2;
        let z = zs + 0.2 + hash(n, side * 6) * 0.6;
        for (let q = 0; q < 4; q++) {
          const ny = y + 0.12 + hash(n * 4 + q, side * 8) * 0.18;
          const nz = z + (hash(n * 4 + q, side * 9) - 0.5) * 0.2;
          wallLine(path, P, side, y, z, ny, nz, zMin);
          y = ny;
          z = nz;
        }
        const shape = path.build();
        canvas.drawPath(shape, stroke(rgb(pal.accent, 1, 0.3 * pulse * k + 0.05), line(0.04)));
        canvas.drawPath(shape, stroke(rgb([255, 210, 120], 1, pulse * Math.min(1, k + 0.3)), line(0.01)));
      }
      const hot = 0.65 + 0.35 * pulse;
      const glowK = Math.max(0.35, k);
      poly(
        canvas,
        [P(-0.24, -HB, z0), P(0.24, -HB, z0), P(0.24, -HB, z1), P(-0.24, -HB, z1)],
        fill(rgb(pal.accent, glowK * hot)),
        stroke(rgb(pal.seam, k), line(0.02)),
      );
      // A soft glow over the banks, and bright streaks flowing toward the hero.
      poly(canvas, [P(-0.38, -HB, z0), P(0.38, -HB, z0), P(0.38, -HB, z1), P(-0.38, -HB, z1)], fill(rgb(pal.accent, 1, 0.12 * glowK)));
      for (let q = 0; q < 2; q++) {
        const sz = zs + ((((hash(n, 90 + q) - time * 0.6) % 1) + 1) % 1);
        if (sz < zMin || sz + 0.25 > zs + 1) continue;
        const sx = -0.14 + hash(n, 92 + q) * 0.28;
        const [ax, ay] = P(sx, -HB, sz);
        const [bx, by] = P(sx, -HB, sz + 0.25);
        const streak = Skia.PathBuilder.Make();
        streak.moveTo(ax, ay);
        streak.lineTo(bx, by);
        canvas.drawPath(streak.build(), stroke(rgb([255, 220, 140], 1, 0.8 * glowK), line(0.012)));
      }
      // A floating crust on the lava.
      const cz = zs + hash(n, 80);
      if (cz > zMin + 0.05 && cz < zs + 0.85) {
        const cxx = -0.15 + hash(n, 81) * 0.3;
        poly(canvas, [P(cxx - 0.06, -HB, cz), P(cxx + 0.06, -HB, cz), P(cxx + 0.05, -HB, cz + 0.12), P(cxx - 0.05, -HB, cz + 0.12)], fill(rgb(pal.seam, k * 1.5)));
      }
      break;
    }
    case 'void': {
      // Runes glowing on the walls.
      const pulse = 0.6 + 0.4 * Math.sin(time * 2 + n * 1.7);
      for (const side of [-1, 1]) {
        if (hash(n, side * 4) > 0.45) continue;
        const ry = 0.05 + hash(n, side * 6) * 0.45;
        const rz = zs + 0.5;
        if (rz - 0.15 < zMin) continue;
        const path = Skia.PathBuilder.Make();
        const ring: [number, number][] = [];
        for (let a = 0; a <= 10; a++) {
          const t = (a / 10) * Math.PI * 2;
          ring.push(P(side * HW, ry + Math.sin(t) * 0.13, rz + Math.cos(t) * 0.13));
        }
        ring.forEach(([x, y], a) => (a === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
        const glyph = Math.floor(hash(n, side * 12) * 3);
        wallLine(path, P, side, ry - 0.13, rz, ry + 0.13, rz, zMin);
        if (glyph > 0) wallLine(path, P, side, ry - 0.08, rz - 0.1, ry + 0.08, rz + 0.1, zMin);
        if (glyph > 1) wallLine(path, P, side, ry + 0.08, rz - 0.1, ry - 0.08, rz + 0.1, zMin);
        const [gx, gy] = P(side * HW, ry, rz);
        glowAt(canvas, gx, gy, (F / rz) * 0.25, pal.accent, 0.35 * pulse * k);
        canvas.drawPath(path.build(), stroke(rgb(pal.accent, 1, Math.min(1, pulse * (k + 0.2))), line(0.012)));
      }
      break;
    }
  }
}

/** What lights the biome: a torch, glowing mushrooms, a brazier or a floating wisp (the Magma Deep is lit by its lava). */
function drawLamp(canvas: SkCanvas, P: Project, F: number, pal: BiomePalette, side: number, n: number, zs: number, z0: number, time: number) {
  const m4 = ((n % 4) + 4) % 4;
  const m3 = ((n % 3) + 3) % 3;
  const z = zs + 0.5;
  switch (pal.lamp) {
    case 'torch':
    case 'brazier':
      // One every 4 blocks, alternating sides.
      if (m4 === (side > 0 ? 0 : 2) && z0 > NEAR + 0.2) drawTorch(canvas, P, F, side, z, n, time, pal);
      return;
    case 'mushroom': {
      if (m3 !== (side > 0 ? 0 : 1) || z < NEAR + 0.3) return;
      const s = F / z;
      const near = Math.max(0, 1 - z / FAR);
      const k = depth(z);
      const [bx, by] = P(side * 0.86, -HB, z);
      const pulse = 0.85 + 0.15 * Math.sin(time * 1.5 + n);
      glowAt(canvas, bx, by - s * 0.15, s * 0.55, pal.light, 0.32 * near * pulse);
      const caps: [number, number, number][] = [
        [0, 0.2, 0.09],
        [-side * 0.09, 0.12, 0.06],
        [side * 0.06, 0.08, 0.045],
      ];
      for (const [dx, h, r] of caps) {
        const x = bx + dx * s;
        canvas.drawRect(Skia.XYWHRect(x - s * r * 0.18, by - s * h, s * r * 0.36, s * h), fill(rgb([200, 210, 190], k)));
        const cap = Skia.PathBuilder.Make();
        cap.moveTo(x - s * r, by - s * h);
        cap.quadTo(x, by - s * (h + r * 1.4), x + s * r, by - s * h);
        cap.close();
        const hotc = (q: number) => Math.round(q + (255 - q) * 0.25 * near);
        canvas.drawPath(cap.build(), fill(`rgba(${hotc(pal.light[0])},${hotc(pal.light[1])},${hotc(pal.light[2])},${0.45 + 0.55 * near})`));
      }
      return;
    }
    case 'wisp': {
      if (m3 !== (side > 0 ? 0 : 1) || z < NEAR + 0.3) return;
      const s = F / z;
      const near = Math.max(0, 1 - z / FAR);
      const [wx, wy] = P(side * 0.62, 0.45 + 0.08 * Math.sin(time * 2 + n), z);
      glowAt(canvas, wx, wy, s * 0.5, pal.light, 0.4 * near + 0.08);
      canvas.drawCircle(wx, wy, s * 0.035, fill(`rgba(255,220,255,${0.5 + 0.5 * near})`));
      return;
    }
    case 'lava':
      return;
  }
}

/** Spores, embers or motes drifting through the air near the hero. */
function drawMotes(canvas: SkCanvas, P: Project, F: number, pal: BiomePalette, time: number) {
  const kind = pal.motes;
  const rise = kind === 'embers' ? 0.22 : kind === 'spores' ? 0.04 : -0.03;
  const col: RGB = kind === 'embers' ? [255, 190, 90] : kind === 'spores' ? [200, 255, 210] : pal.accent;
  for (let j = 0; j < 16; j++) {
    const z = 2 + hash(j, 1) * 5.5;
    const x = -0.9 + hash(j, 2) * 1.8 + 0.05 * Math.sin(time * 0.7 + j);
    const t = (((hash(j, 3) + time * rise) % 1) + 1) % 1;
    const y = -HB + t * (HB + HT);
    const [px, py] = P(x, y, z);
    const a = Math.sin(t * Math.PI) * depth(z) * (kind === 'motes' ? 0.7 : 0.9);
    canvas.drawCircle(px, py, Math.max(0.8, (F / z) * (kind === 'embers' ? 0.012 : 0.01)), fill(rgb(col, 1, a)));
  }
}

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
  const flicker = 1 + 0.15 * Math.sin(time * 13 + n);
  const hot = (q: number) => Math.round(q + (255 - q) * 0.35 * near);
  if (pal.lamp === 'brazier') {
    // A bronze bowl on a bracket, with a taller flame.
    const k = depth(z);
    canvas.drawRect(Skia.XYWHRect(tx - s * 0.01, ty - s * 0.02, s * 0.02, s * 0.12), fill(rgb([90, 80, 60], k)));
    const bowl = Skia.PathBuilder.Make();
    bowl.moveTo(tx - s * 0.07, ty - s * 0.08);
    bowl.quadTo(tx, ty + s * 0.03, tx + s * 0.07, ty - s * 0.08);
    bowl.close();
    canvas.drawPath(bowl.build(), fill(rgb([170, 140, 70], k)));
    oval(canvas, tx, ty - s * 0.17, s * 0.05, s * 0.1 * flicker, fill(`rgba(${hot(lr)},${hot(lg)},${hot(lb)},${0.5 + 0.5 * near})`));
    return;
  }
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
  // Flame: the biome's light, whiter close up.
  oval(canvas, tx, ty - s * 0.16, s * 0.035, s * 0.07 * flicker, fill(`rgba(${hot(lr)},${hot(lg)},${hot(lb)},${0.5 + 0.5 * near})`));
}

const SHAPE_WIDTH: Record<string, number> = { critter: 0.3, humanoid: 0.3, brute: 0.5, chest: 0.4 };

/** What every enemy figure is drawn with. */
interface Brush {
  canvas: SkCanvas;
  s: number;
  bob: number;
  time: number;
  alpha: number;
  /** Shaded and hit-flashed colour. */
  t: (c: RGB, k?: number) => string;
  /** Eyes keep their own glow. */
  eye: (c: RGB) => SkPaint;
}

function drawEnemy(canvas: SkCanvas, P: Project, F: number, e: NonNullable<View['enemy']>, time: number, pal: BiomePalette) {
  const z = Math.max(0.9, e.dist);
  const s = F / z;
  const [x, y] = P(0.12, -HB, z);
  const k = Math.max(0.15, 1 - (z - 1) / 8);
  const flash = Math.min(1, e.flash + e.gone * 0.5);
  const alpha = 1 - e.gone;
  const tint = (c: RGB, kk = 1) =>
    `rgba(${c.map((q, i) => Math.round(Math.min(255, q * kk) * k * (1 - flash) + (i === 0 ? 255 : 230) * flash)).join(',')},${alpha})`;
  const bob = Math.sin(time * 4) * s * 0.01;
  const recoil = e.flash > 0 ? s * 0.05 : 0;
  const look = e.type === 'chest' ? null : enemyLook(e.type);
  const eyeOf = (c: RGB) => fill(`rgba(${c[0]},${c[1]},${c[2]},${alpha})`);

  canvas.save();
  canvas.translate(x + recoil, y);
  oval(canvas, 0, 0, s * (SHAPE_WIDTH[look?.shape ?? 'chest'] ?? 0.3) * 0.6, s * 0.05, fill(`rgba(0,0,0,${0.35 * alpha})`));
  const brush: Brush = { canvas, s, bob, time, alpha, t: tint, eye: eyeOf };
  if (!look) drawChest(brush, pal.chest, e.gone);
  else FIGURES[look.figure](brush, look);
  canvas.restore();
}

/** A treasure chest in the biome's materials: a domed lid, metal bands and a lock. The lid tips back and light spills out as it opens. */
function drawChest(b: Brush, look: ChestLook, gone: number) {
  const { canvas, s, t, alpha } = b;
  const w = s * 0.25;
  const h = s * 0.19;
  const body = fill(t(look.body));
  const dark = fill(t(look.body, 0.7));
  const metal = fill(t(look.metal));
  const open = Math.min(1, gone * 3);
  // Box with planks, corner bands, a middle band and the lock plate.
  canvas.drawRect(Skia.XYWHRect(-w, -h, 2 * w, h), body);
  const planks = Skia.PathBuilder.Make();
  planks.moveTo(-w, -h * 0.66);
  planks.lineTo(w, -h * 0.66);
  planks.moveTo(-w, -h * 0.33);
  planks.lineTo(w, -h * 0.33);
  canvas.drawPath(planks.build(), stroke(t(look.body, 0.6), s * 0.006));
  canvas.drawRect(Skia.XYWHRect(-w, -h, s * 0.035, h), metal);
  canvas.drawRect(Skia.XYWHRect(w - s * 0.035, -h, s * 0.035, h), metal);
  canvas.drawRect(Skia.XYWHRect(-w, -s * 0.02, 2 * w, s * 0.02), dark);
  if (open > 0) {
    // Light and coins from inside.
    const glow = Skia.Paint();
    glow.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: 0, y: -h },
        s * 0.5,
        [Skia.Color(rgb(look.glow, 1, 0.75 * alpha)), Skia.Color(rgb(look.glow, 1, 0))],
        null,
        TileMode.Clamp,
      ),
    );
    canvas.drawRect(Skia.XYWHRect(-s * 0.55, -h - s * 0.55, s * 1.1, s * 0.7), glow);
    oval(canvas, 0, -h, w * 0.95, s * 0.035, fill(t([30, 20, 14])));
    const gold = fill(t([250, 205, 80]));
    for (let q = 0; q < 5; q++) canvas.drawCircle(-w * 0.6 + q * w * 0.3, -h - s * 0.01 - (q % 2) * s * 0.015, s * 0.022, gold);
    for (let q = 0; q < 3; q++) {
      const sy = -h - s * (0.08 + 0.25 * open + q * 0.06);
      canvas.drawCircle((q - 1) * w * 0.5, sy, s * 0.012, fill(`rgba(255,250,220,${alpha * (1 - q * 0.25)})`));
    }
  }
  // Domed lid; it tips back (and so looks shorter) as it opens.
  const lift = open * s * 0.1;
  const dome = s * 0.13 * (1 - 0.6 * open);
  const lid = Skia.PathBuilder.Make();
  lid.moveTo(-w, -h - lift);
  lid.lineTo(w, -h - lift);
  lid.quadTo(w, -h - lift - dome * 1.3, 0, -h - lift - dome * 1.3);
  lid.quadTo(-w, -h - lift - dome * 1.3, -w, -h - lift);
  lid.close();
  canvas.drawPath(lid.build(), fill(t(look.body, 1.12)));
  canvas.drawRect(Skia.XYWHRect(-w, -h - lift - s * 0.02, 2 * w, s * 0.03), metal);
  canvas.drawRect(Skia.XYWHRect(-s * 0.02, -h - lift - dome * 1.25, s * 0.04, dome * 1.25), metal);
  if (open < 0.5) {
    canvas.drawRect(Skia.XYWHRect(-s * 0.04, -h - s * 0.02, s * 0.08, s * 0.08), metal);
    canvas.drawCircle(0, -h + s * 0.02, s * 0.012, fill(t([20, 14, 10])));
  }
}

const path = () => Skia.PathBuilder.Make();

/** One drawing per enemy type, feet at (0, 0), facing the hero. */
const FIGURES: Record<EnemyFigure, (b: Brush, look: EnemyLook) => void> = {
  rat({ canvas, s, bob, t, eye }, look) {
    canvas.save();
    canvas.scale(1.5, 1.5);
    const body = fill(t(look.body));
    oval(canvas, 0, -s * 0.1 + bob, s * 0.2, s * 0.1, body);
    oval(canvas, -s * 0.16, -s * 0.13 + bob, s * 0.09, s * 0.07, body);
    canvas.drawCircle(-s * 0.13, -s * 0.2 + bob, s * 0.035, fill(t(look.trim)));
    canvas.drawCircle(-s * 0.2, -s * 0.19 + bob, s * 0.03, fill(t(look.trim)));
    const tail = path();
    tail.moveTo(s * 0.18, -s * 0.08);
    tail.quadTo(s * 0.35, -s * 0.02, s * 0.3, -s * 0.2);
    canvas.drawPath(tail.build(), stroke(t(look.trim), s * 0.02));
    canvas.drawCircle(-s * 0.2, -s * 0.15 + bob, s * 0.015, eye(look.eye));
    canvas.restore();
  },
  bat({ canvas, s, time, t, eye }, look) {
    // Hovers at head height, wings beating.
    const hy = -s * 0.42 + Math.sin(time * 6) * s * 0.03;
    const flap = Math.sin(time * 16);
    const body = fill(t(look.body));
    for (const side of [-1, 1]) {
      const tip = hy - s * (0.12 + 0.1 * flap);
      poly(
        canvas,
        [
          [side * s * 0.05, hy - s * 0.03],
          [side * s * 0.2, tip],
          [side * s * 0.36, hy - s * 0.02 - flap * s * 0.06],
          [side * s * 0.28, hy + s * 0.03],
          [side * s * 0.2, hy],
          [side * s * 0.12, hy + s * 0.05],
        ],
        fill(t(look.trim, 0.8)),
      );
    }
    oval(canvas, 0, hy, s * 0.07, s * 0.09, body);
    canvas.drawCircle(0, hy - s * 0.09, s * 0.055, body);
    poly(canvas, [[-s * 0.05, hy - s * 0.11], [-s * 0.035, hy - s * 0.19], [-s * 0.015, hy - s * 0.12]], body);
    poly(canvas, [[s * 0.05, hy - s * 0.11], [s * 0.035, hy - s * 0.19], [s * 0.015, hy - s * 0.12]], body);
    canvas.drawCircle(-s * 0.02, hy - s * 0.09, s * 0.012, eye(look.eye));
    canvas.drawCircle(s * 0.02, hy - s * 0.09, s * 0.012, eye(look.eye));
  },
  skeleton({ canvas, s, bob, t, eye }, look) {
    const bone = stroke(t(look.body), s * 0.03);
    const thin = stroke(t(look.trim), s * 0.02);
    const legs = path();
    legs.moveTo(-s * 0.07, 0);
    legs.lineTo(-s * 0.04, -s * 0.26);
    legs.moveTo(s * 0.07, 0);
    legs.lineTo(s * 0.04, -s * 0.26);
    canvas.drawPath(legs.build(), bone);
    oval(canvas, 0, -s * 0.27 + bob, s * 0.07, s * 0.03, fill(t(look.body)));
    const spine = path();
    spine.moveTo(0, -s * 0.27 + bob);
    spine.lineTo(0, -s * 0.5 + bob);
    canvas.drawPath(spine.build(), bone);
    const ribs = path();
    for (let r = 0; r < 3; r++) {
      const ry = -s * (0.46 - r * 0.05) + bob;
      ribs.moveTo(-s * 0.08, ry + s * 0.02);
      ribs.quadTo(0, ry - s * 0.02, s * 0.08, ry + s * 0.02);
    }
    canvas.drawPath(ribs.build(), thin);
    const arms = path();
    arms.moveTo(-s * 0.08, -s * 0.48 + bob);
    arms.lineTo(-s * 0.13, -s * 0.3 + bob);
    arms.moveTo(s * 0.08, -s * 0.48 + bob);
    arms.lineTo(s * 0.15, -s * 0.36 + bob);
    canvas.drawPath(arms.build(), thin);
    const blade = path();
    blade.moveTo(s * 0.15, -s * 0.36 + bob);
    blade.lineTo(s * 0.3, -s * 0.62 + bob);
    canvas.drawPath(blade.build(), stroke(t(look.weapon), s * 0.025));
    canvas.drawCircle(0, -s * 0.6 + bob, s * 0.08, fill(t(look.body)));
    canvas.drawRect(Skia.XYWHRect(-s * 0.045, -s * 0.55 + bob, s * 0.09, s * 0.04), fill(t(look.body)));
    const hole = fill(t([30, 30, 40]));
    canvas.drawCircle(-s * 0.03, -s * 0.61 + bob, s * 0.022, hole);
    canvas.drawCircle(s * 0.03, -s * 0.61 + bob, s * 0.022, hole);
    canvas.drawCircle(-s * 0.03, -s * 0.61 + bob, s * 0.008, eye(look.eye));
    canvas.drawCircle(s * 0.03, -s * 0.61 + bob, s * 0.008, eye(look.eye));
  },
  imp({ canvas, s, time, t, eye }, look) {
    const hy = -s * 0.32 + Math.sin(time * 7) * s * 0.03;
    const flap = Math.sin(time * 14);
    for (const side of [-1, 1])
      poly(canvas, [[side * s * 0.04, hy - s * 0.06], [side * s * (0.22 + 0.03 * flap), hy - s * 0.16], [side * s * 0.16, hy + s * 0.02]], fill(t(look.trim, 0.85)));
    const tail = path();
    tail.moveTo(s * 0.03, hy + s * 0.06);
    tail.quadTo(s * 0.2, hy + s * 0.18, s * 0.22, hy + s * 0.04);
    canvas.drawPath(tail.build(), stroke(t(look.body), s * 0.018));
    poly(canvas, [[s * 0.2, hy + s * 0.02], [s * 0.26, hy + s * 0.02], [s * 0.23, hy - s * 0.03]], fill(t(look.body)));
    const body = fill(t(look.body));
    oval(canvas, 0, hy, s * 0.07, s * 0.09, body);
    canvas.drawCircle(0, hy - s * 0.12, s * 0.065, body);
    const horn = fill(t(look.trim));
    poly(canvas, [[-s * 0.05, hy - s * 0.16], [-s * 0.08, hy - s * 0.24], [-s * 0.02, hy - s * 0.17]], horn);
    poly(canvas, [[s * 0.05, hy - s * 0.16], [s * 0.08, hy - s * 0.24], [s * 0.02, hy - s * 0.17]], horn);
    canvas.drawCircle(-s * 0.025, hy - s * 0.12, s * 0.013, eye(look.eye));
    canvas.drawCircle(s * 0.025, hy - s * 0.12, s * 0.013, eye(look.eye));
  },
  shade({ canvas, s, time, t, eye, alpha }, look) {
    // A drifting shadow: a teardrop of smoke with two eyes.
    const sway = Math.sin(time * 2) * s * 0.03;
    const body = path();
    body.moveTo(sway, -s * 0.62);
    body.quadTo(s * 0.2 + sway, -s * 0.5, s * 0.14, -s * 0.2);
    body.quadTo(s * 0.1, -s * 0.05, s * 0.04, -s * 0.02);
    body.quadTo(0, -s * 0.1, -s * 0.05, -s * 0.03);
    body.quadTo(-s * 0.12, -s * 0.06, -s * 0.14, -s * 0.2);
    body.quadTo(-s * 0.2 + sway, -s * 0.5, sway, -s * 0.62);
    body.close();
    glowAt(canvas, sway, -s * 0.4, s * 0.35, look.trim, 0.25 * alpha);
    canvas.drawPath(body.build(), fill(t(look.body)));
    oval(canvas, sway, -s * 0.38, s * 0.08, s * 0.12, fill(t(look.body, 0.6)));
    canvas.drawCircle(sway - s * 0.035, -s * 0.44, s * 0.018, eye(look.eye));
    canvas.drawCircle(sway + s * 0.035, -s * 0.44, s * 0.018, eye(look.eye));
  },
  goblin({ canvas, s, bob, t, eye }, look) {
    const skin = fill(t(look.body));
    poly(canvas, [[-s * 0.13, 0], [s * 0.13, 0], [s * 0.1, -s * 0.42 + bob], [-s * 0.1, -s * 0.42 + bob]], skin);
    canvas.drawCircle(0, -s * 0.52 + bob, s * 0.11, skin);
    poly(canvas, [[-s * 0.09, -s * 0.55 + bob], [-s * 0.24, -s * 0.62 + bob], [-s * 0.08, -s * 0.5 + bob]], skin);
    poly(canvas, [[s * 0.09, -s * 0.55 + bob], [s * 0.24, -s * 0.62 + bob], [s * 0.08, -s * 0.5 + bob]], skin);
    canvas.drawRect(Skia.XYWHRect(-s * 0.135, -s * 0.22 + bob, s * 0.27, s * 0.08), fill(t(look.trim)));
    canvas.drawCircle(-s * 0.04, -s * 0.53 + bob, s * 0.017, eye(look.eye));
    canvas.drawCircle(s * 0.04, -s * 0.53 + bob, s * 0.017, eye(look.eye));
    const knife = path();
    knife.moveTo(s * 0.15, -s * 0.25);
    knife.lineTo(s * 0.28, -s * 0.48);
    canvas.drawPath(knife.build(), stroke(t(look.weapon), s * 0.025));
  },
  myconid({ canvas, s, bob, t, eye }, look) {
    // A walking mushroom: a pale stalk body under a wide spotted cap.
    const stalk = fill(t(look.trim));
    poly(canvas, [[-s * 0.13, 0], [s * 0.13, 0], [s * 0.09, -s * 0.46 + bob], [-s * 0.09, -s * 0.46 + bob]], stalk);
    oval(canvas, -s * 0.15, -s * 0.28 + bob, s * 0.04, s * 0.1, stalk);
    oval(canvas, s * 0.15, -s * 0.28 + bob, s * 0.04, s * 0.1, stalk);
    const cap = path();
    cap.moveTo(-s * 0.3, -s * 0.46 + bob);
    cap.quadTo(-s * 0.28, -s * 0.78 + bob, 0, -s * 0.8 + bob);
    cap.quadTo(s * 0.28, -s * 0.78 + bob, s * 0.3, -s * 0.46 + bob);
    cap.close();
    canvas.drawPath(cap.build(), fill(t(look.body)));
    const spot = fill(t(look.trim));
    canvas.drawCircle(-s * 0.13, -s * 0.62 + bob, s * 0.035, spot);
    canvas.drawCircle(s * 0.08, -s * 0.7 + bob, s * 0.03, spot);
    canvas.drawCircle(s * 0.18, -s * 0.55 + bob, s * 0.025, spot);
    canvas.drawCircle(-s * 0.04, -s * 0.38 + bob, s * 0.017, eye(look.eye));
    canvas.drawCircle(s * 0.04, -s * 0.38 + bob, s * 0.017, eye(look.eye));
  },
  ghoul({ canvas, s, bob, t, eye }, look) {
    // Hunched forward, long arms ending in claws.
    const skin = fill(t(look.body));
    poly(canvas, [[-s * 0.12, 0], [s * 0.12, 0], [s * 0.14, -s * 0.34 + bob], [-s * 0.06, -s * 0.4 + bob]], skin);
    canvas.drawRect(Skia.XYWHRect(-s * 0.12, -s * 0.2 + bob, s * 0.24, s * 0.1), fill(t(look.trim)));
    canvas.drawCircle(-s * 0.02, -s * 0.42 + bob, s * 0.09, skin);
    const arms = path();
    arms.moveTo(-s * 0.06, -s * 0.34 + bob);
    arms.quadTo(-s * 0.2, -s * 0.25 + bob, -s * 0.2, -s * 0.1 + bob);
    arms.moveTo(s * 0.12, -s * 0.32 + bob);
    arms.quadTo(s * 0.24, -s * 0.24 + bob, s * 0.22, -s * 0.1 + bob);
    canvas.drawPath(arms.build(), stroke(t(look.body), s * 0.04));
    const claws = path();
    for (const [hx, dir] of [[-s * 0.2, -1], [s * 0.22, 1]] as const)
      for (let c = -1; c <= 1; c++) {
        claws.moveTo(hx, -s * 0.1 + bob);
        claws.lineTo(hx + dir * s * 0.02 + c * s * 0.02, -s * 0.03 + bob);
      }
    canvas.drawPath(claws.build(), stroke(t([220, 220, 200]), s * 0.012));
    canvas.drawCircle(-s * 0.05, -s * 0.43 + bob, s * 0.017, eye(look.eye));
    canvas.drawCircle(s * 0.02, -s * 0.43 + bob, s * 0.017, eye(look.eye));
  },
  salamander({ canvas, s, bob, time, t, eye }, look) {
    // An upright lizard with a spiked back and a lashing tail.
    const lash = Math.sin(time * 5) * s * 0.04;
    const tail = path();
    tail.moveTo(s * 0.05, -s * 0.08);
    tail.quadTo(s * 0.3, -s * 0.02, s * 0.32 + lash, -s * 0.22);
    canvas.drawPath(tail.build(), stroke(t(look.body), s * 0.05));
    const skin = fill(t(look.body));
    oval(canvas, 0, -s * 0.28 + bob, s * 0.11, s * 0.24, skin);
    oval(canvas, 0, -s * 0.25 + bob, s * 0.06, s * 0.17, fill(t([250, 200, 120])));
    for (let q = 0; q < 4; q++) {
      const sy = -s * (0.15 + q * 0.1) + bob;
      poly(canvas, [[s * 0.09, sy], [s * 0.17, sy - s * 0.04], [s * 0.1, sy - s * 0.06]], fill(t(look.trim)));
    }
    oval(canvas, -s * 0.04, -s * 0.56 + bob, s * 0.1, s * 0.065, skin);
    canvas.drawCircle(-s * 0.08, -s * 0.58 + bob, s * 0.017, eye(look.eye));
    canvas.drawCircle(s * 0.0, -s * 0.59 + bob, s * 0.017, eye(look.eye));
    oval(canvas, -s * 0.16, -s * 0.54 + bob, s * 0.03, s * 0.015, fill(t([255, 200, 80])));
  },
  horror({ canvas, s, bob, time, t, eye }, look) {
    // Tentacles for legs, a crown of eyes.
    const skin = fill(t(look.body));
    const tent = stroke(t(look.body, 0.85), s * 0.04);
    for (let q = 0; q < 4; q++) {
      const bx = -s * 0.09 + q * s * 0.06;
      const wave = Math.sin(time * 3 + q * 1.5) * s * 0.05;
      const p = path();
      p.moveTo(bx, -s * 0.25 + bob);
      p.quadTo(bx + wave, -s * 0.12, bx + (q - 1.5) * s * 0.07 - wave, 0);
      canvas.drawPath(p.build(), tent);
    }
    poly(canvas, [[-s * 0.13, -s * 0.22 + bob], [s * 0.13, -s * 0.22 + bob], [s * 0.11, -s * 0.48 + bob], [-s * 0.11, -s * 0.48 + bob]], skin);
    canvas.drawCircle(0, -s * 0.58 + bob, s * 0.13, skin);
    const maw = path();
    maw.moveTo(-s * 0.07, -s * 0.52 + bob);
    maw.quadTo(0, -s * 0.47 + bob, s * 0.07, -s * 0.52 + bob);
    canvas.drawPath(maw.build(), stroke(t(look.trim), s * 0.02));
    const eyes: [number, number][] = [[-0.06, 0.6], [0.06, 0.6], [0, 0.65], [-0.09, 0.66], [0.09, 0.66]];
    for (const [ex, ey] of eyes) canvas.drawCircle(s * ex, -s * ey + bob, s * 0.016, eye(look.eye));
  },
  ogre({ canvas, s, bob, t, eye }, look) {
    const skin = fill(t(look.body));
    poly(canvas, [[-s * 0.3, 0], [s * 0.3, 0], [s * 0.36, -s * 0.85 + bob], [-s * 0.36, -s * 0.85 + bob]], skin);
    canvas.drawCircle(0, -s * 0.97 + bob, s * 0.16, skin);
    oval(canvas, -s * 0.42, -s * 0.55 + bob, s * 0.08, s * 0.25, skin);
    oval(canvas, s * 0.42, -s * 0.55 + bob, s * 0.08, s * 0.25, skin);
    canvas.drawRect(Skia.XYWHRect(-s * 0.3, -s * 0.38 + bob, s * 0.6, s * 0.12), fill(t(look.trim)));
    canvas.drawCircle(-s * 0.06, -s * 0.99 + bob, s * 0.022, eye(look.eye));
    canvas.drawCircle(s * 0.06, -s * 0.99 + bob, s * 0.022, eye(look.eye));
    const club = fill(t(look.weapon));
    canvas.drawRect(Skia.XYWHRect(s * 0.42, -s * 0.95 + bob, s * 0.08, s * 0.55), club);
    canvas.drawCircle(s * 0.46, -s * 0.95 + bob, s * 0.12, club);
  },
  troll({ canvas, s, bob, t, eye, alpha }, look) {
    // Stooped, arms to the floor, tusks and moss on the shoulders; a faint glow behind so it stands out from the cave wall.
    glowAt(canvas, 0, -s * 0.45, s * 0.75, [150, 255, 220], 0.18 * alpha);
    const skin = fill(t(look.body));
    poly(canvas, [[-s * 0.28, 0], [s * 0.28, 0], [s * 0.4, -s * 0.7 + bob], [-s * 0.3, -s * 0.76 + bob]], skin);
    canvas.drawCircle(-s * 0.02, -s * 0.74 + bob, s * 0.15, skin);
    oval(canvas, -s * 0.44, -s * 0.38 + bob, s * 0.08, s * 0.36, skin);
    oval(canvas, s * 0.48, -s * 0.36 + bob, s * 0.08, s * 0.36, skin);
    oval(canvas, -s * 0.44, -s * 0.04, s * 0.1, s * 0.05, skin);
    oval(canvas, s * 0.48, -s * 0.03, s * 0.1, s * 0.05, skin);
    const moss = fill(t([90, 140, 70]));
    oval(canvas, -s * 0.26, -s * 0.72 + bob, s * 0.12, s * 0.05, moss);
    oval(canvas, s * 0.3, -s * 0.68 + bob, s * 0.1, s * 0.045, moss);
    canvas.drawRect(Skia.XYWHRect(-s * 0.28, -s * 0.3 + bob, s * 0.56, s * 0.1), fill(t(look.trim)));
    const tusk = fill(t([235, 228, 200]));
    poly(canvas, [[-s * 0.07, -s * 0.68 + bob], [-s * 0.04, -s * 0.68 + bob], [-s * 0.08, -s * 0.78 + bob]], tusk);
    poly(canvas, [[s * 0.03, -s * 0.68 + bob], [s * 0.06, -s * 0.68 + bob], [s * 0.07, -s * 0.78 + bob]], tusk);
    canvas.drawCircle(-s * 0.07, -s * 0.77 + bob, s * 0.022, eye(look.eye));
    canvas.drawCircle(s * 0.04, -s * 0.77 + bob, s * 0.022, eye(look.eye));
  },
  wraith({ canvas, s, time, t, eye, alpha }, look) {
    // A tall hooded ghost, ragged below, floating.
    const fy = -s * 0.08 + Math.sin(time * 2.5) * s * 0.03;
    glowAt(canvas, 0, fy - s * 0.6, s * 0.6, look.eye, 0.15 * alpha);
    const robe = path();
    robe.moveTo(0, fy - s * 1.1);
    robe.quadTo(s * 0.3, fy - s * 1.05, s * 0.34, fy - s * 0.5);
    for (let q = 0; q <= 6; q++) {
      const rx = s * (0.34 - q * 0.113);
      robe.lineTo(rx, fy - (q % 2 === 0 ? 0 : s * 0.12) + Math.sin(time * 4 + q) * s * 0.02);
    }
    robe.quadTo(-s * 0.3, fy - s * 1.05, 0, fy - s * 1.1);
    robe.close();
    canvas.drawPath(robe.build(), fill(t(look.body)));
    oval(canvas, 0, fy - s * 0.9, s * 0.12, s * 0.13, fill(t([10, 10, 20])));
    for (const side of [-1, 1]) {
      const arm = path();
      arm.moveTo(side * s * 0.24, fy - s * 0.8);
      arm.quadTo(side * s * 0.45, fy - s * 0.75, side * s * 0.48, fy - s * 0.95);
      canvas.drawPath(arm.build(), stroke(t(look.trim), s * 0.07));
    }
    canvas.drawCircle(-s * 0.045, fy - s * 0.9, s * 0.022, eye(look.eye));
    canvas.drawCircle(s * 0.045, fy - s * 0.9, s * 0.022, eye(look.eye));
  },
  golem({ canvas, s, bob, time, t, eye, alpha }, look) {
    // Stacked blocks of rock with lava in the cracks, glowing from within.
    glowAt(canvas, 0, -s * 0.55, s * 0.8, look.trim, 0.25 * alpha);
    const rock = (x: number, y: number, w: number, h: number, kk = 1) =>
      canvas.drawRect(Skia.XYWHRect(s * x, s * y + bob, s * w, s * h), fill(t(look.body, kk)));
    rock(-0.22, -0.3, 0.16, 0.3);
    rock(0.06, -0.3, 0.16, 0.3);
    rock(-0.34, -0.86, 0.68, 0.58, 1.15);
    rock(-0.13, -1.06, 0.26, 0.22, 1.2);
    rock(-0.52, -0.84, 0.18, 0.5, 0.95);
    rock(0.34, -0.84, 0.18, 0.5, 0.95);
    const pulse = 0.7 + 0.3 * Math.sin(time * 3);
    const cracks = path();
    cracks.moveTo(-s * 0.2, -s * 0.84 + bob);
    cracks.lineTo(-s * 0.05, -s * 0.6 + bob);
    cracks.lineTo(-s * 0.15, -s * 0.36 + bob);
    cracks.moveTo(s * 0.18, -s * 0.8 + bob);
    cracks.lineTo(s * 0.08, -s * 0.55 + bob);
    cracks.lineTo(s * 0.2, -s * 0.32 + bob);
    const c = cracks.build();
    canvas.drawPath(c, stroke(rgb(look.trim, 1, 0.35 * alpha * pulse), s * 0.05));
    canvas.drawPath(c, stroke(rgb([255, 200, 110], 1, alpha * pulse), s * 0.015));
    canvas.drawRect(Skia.XYWHRect(-s * 0.08, -s * 0.97 + bob, s * 0.05, s * 0.025), eye(look.eye));
    canvas.drawRect(Skia.XYWHRect(s * 0.03, -s * 0.97 + bob, s * 0.05, s * 0.025), eye(look.eye));
  },
  devourer({ canvas, s, bob, time, t, eye }, look) {
    // A great round maw on stubby claws, ringed with eyes.
    const gape = 0.6 + 0.4 * Math.abs(Math.sin(time * 2));
    const skin = fill(t(look.body));
    for (const side of [-1, 1]) oval(canvas, side * s * 0.25, -s * 0.06, s * 0.1, s * 0.07, fill(t(look.trim)));
    canvas.drawCircle(0, -s * 0.5 + bob, s * 0.44, skin);
    oval(canvas, 0, -s * 0.45 + bob, s * 0.3, s * 0.17 * gape, fill(t([20, 6, 20])));
    const tooth = fill(t([235, 225, 210]));
    for (let q = 0; q < 6; q++) {
      const tx = -s * 0.25 + q * s * 0.1;
      const top = -s * 0.45 + bob - s * 0.15 * gape * Math.sqrt(Math.max(0, 1 - (tx / (s * 0.3)) ** 2));
      poly(canvas, [[tx - s * 0.035, top], [tx + s * 0.035, top], [tx, top + s * 0.07]], tooth);
      const bot = -s * 0.45 + bob + s * 0.15 * gape * Math.sqrt(Math.max(0, 1 - (tx / (s * 0.3)) ** 2));
      poly(canvas, [[tx - s * 0.035, bot], [tx + s * 0.035, bot], [tx, bot - s * 0.07]], tooth);
    }
    const eyes: [number, number][] = [[-0.2, 0.75], [0, 0.82], [0.2, 0.75], [-0.32, 0.62], [0.32, 0.62]];
    for (const [ex, ey] of eyes) {
      canvas.drawCircle(s * ex, -s * ey + bob, s * 0.035, fill(t([240, 230, 230])));
      canvas.drawCircle(s * ex, -s * ey + bob, s * 0.018, eye(look.eye));
    }
  },
};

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
