import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  LatheGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';

const v = (x: number, y: number) => new Vector2(x, y);
type Ctrl = [number, number, number?];

/** Smooth filleted lathe profile resampled evenly by arc length. */
export function profile(ctrl: Ctrl[], density: number): Vector2[] {
  const pts: Vector3[] = [];
  for (let i = 0; i < ctrl.length; i++) {
    const [x, y, r = 0] = ctrl[i];
    const p = new Vector3(x, y, 0);
    if (i === 0 || i === ctrl.length - 1) {
      pts.push(p);
      continue;
    }
    const a = new Vector3(ctrl[i - 1][0], ctrl[i - 1][1], 0);
    const b = new Vector3(ctrl[i + 1][0], ctrl[i + 1][1], 0);
    const toA = a.clone().sub(p);
    const toB = b.clone().sub(p);
    const d = Math.min(Math.max(r, 0.012), toA.length() * 0.45, toB.length() * 0.45);
    const pa = p.clone().addScaledVector(toA.normalize(), d);
    const pb = p.clone().addScaledVector(toB.normalize(), d);
    const mid = pa
      .clone()
      .multiplyScalar(0.25)
      .addScaledVector(p, 0.5)
      .addScaledVector(pb, 0.25);
    pts.push(pa, mid, pb);
  }
  const curve = new CatmullRomCurve3(pts, false, 'centripetal');
  const n = Math.max(12, Math.ceil((curve.getLength() / 1.6) * density));
  return curve.getSpacedPoints(n).map((p) => v(p.x, p.y));
}

function offsetIn(pts: Vector2[], d: number): Vector2[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return v(Math.max(0, p.x - (dy / len) * d), p.y + (dx / len) * d);
  });
}

function arcPts(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  steps: number,
  skipEnds = false
) {
  const out: Vector2[] = [];
  for (let i = skipEnds ? 1 : 0; i <= (skipEnds ? steps - 1 : steps); i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    out.push(v(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return out;
}

function linePts(a: Vector2, b: Vector2, steps: number) {
  const out: Vector2[] = [];
  for (let i = 1; i <= steps; i++) out.push(a.clone().lerp(b, i / steps));
  return out;
}

export const GLASS_WALL = 0.038;
const FLOOR_Y = 0.145;
const POLISH_GAP = 0.004;
const POLISH_LEVEL = 1.08;

/** Outer couture flacon silhouette: punt dome, heavy base, straight architectural waist, shoulder & neck. */
function outerGlass(density: number) {
  return profile(
    [
      [0, 0.025],
      [0.11, 0.024],
      [0.4, 0.006, 0.06],
      [0.64, 0, 0.085],
      [0.64, 0.24],
      [0.64, 1.0, 0.0],
      [0.645, 1.35, 0.24],
      [0.255, 1.42, 0.035],
      [0.248, 1.48],
      [0.248, 1.61],
    ],
    density
  );
}

function innerGlass(outer: Vector2[]) {
  const wall = offsetIn(
    outer.filter((p) => p.y >= 0.22),
    GLASS_WALL
  );
  const x0 = wall[0].x;
  const rc = 0.06;
  const floor = [v(0, FLOOR_Y), ...linePts(v(0, FLOOR_Y), v(x0 - rc, FLOOR_Y), 8)];
  const corner = arcPts(x0 - rc, FLOOR_Y + rc, rc, -Math.PI / 2, 0, 8, true);
  return [...floor, ...corner, v(x0, FLOOR_Y + rc), ...wall];
}

/** Closed solid crystal glass flacon (outer skin + rolled lip + inner wall & heavy floor). */
export function glassGeometry(segments: number, density: number) {
  const outer = outerGlass(density);
  const inner = innerGlass(outer);
  const top = outer[outer.length - 1];
  const innerTop = inner[inner.length - 1];
  const r = (top.x - innerTop.x) / 2;
  const lip = arcPts(top.x - r, top.y, r, 0, Math.PI, 8, true);
  const pts = [...outer, ...lip, ...inner.slice().reverse()];
  return new LatheGeometry(pts, segments);
}

/** Inner nail lacquer core with realistic concave meniscus. */
export function polishGeometry(segments: number, density: number) {
  const inner = innerGlass(outerGlass(density));
  const body = offsetIn(inner, POLISH_GAP).filter((p) => p.y <= POLISH_LEVEL);
  body[0].x = 0;
  const last = body[body.length - 1];
  const meniscus: Vector2[] = [];
  const c = v(last.x - 0.02, POLISH_LEVEL + 0.036);
  const end = v(last.x - 0.11, POLISH_LEVEL + 0.042);
  for (let i = 1; i <= 8; i++) {
    const t = i / 8;
    const it = 1 - t;
    meniscus.push(
      v(
        it * it * last.x + 2 * it * t * c.x + t * t * end.x,
        it * it * last.y + 2 * it * t * c.y + t * t * end.y
      )
    );
  }
  const surface = linePts(end, v(0, end.y), 10);
  return new LatheGeometry([...body, ...meniscus, ...surface], segments);
}

/** Tall sculpted couture cap with slight waist & beveled crown. */
export function capGeometry(segments: number, density: number) {
  const pts = profile(
    [
      [0, 1.56],
      [0.12, 1.56],
      [0.292, 1.56, 0.03],
      [0.292, 1.76],
      [0.268, 2.12],
      [0.278, 2.58, 0.065],
      [0.12, 2.58],
      [0, 2.58],
    ],
    density
  );
  return new LatheGeometry(pts, segments);
}

/** Turned brushed-champagne neck collar ring just under the couture cap. */
export function collarGeometry(segments: number) {
  const pts = profile(
    [
      [0.252, 1.525],
      [0.252, 1.485, 0.007],
      [0.285, 1.485, 0.005],
      [0.285, 1.552, 0.005],
      [0.252, 1.552, 0.007],
      [0.252, 1.525],
    ],
    520
  );
  return new LatheGeometry(pts, segments);
}

/** Champagne crown medallion ring atop the couture cap. */
export function crownRingGeometry() {
  const t = new TorusGeometry(0.22, 0.012, 12, 56);
  t.rotateX(Math.PI / 2);
  t.translate(0, 2.585, 0);
  return t;
}

/** Brush stem descending from cap interior into the bottle. */
export function stemGeometry(segments: number) {
  const pts = profile(
    [
      [0, 0.98],
      [0.03, 0.98],
      [0.04, 1.0, 0.012],
      [0.036, 1.56],
      [0, 1.56],
    ],
    120
  );
  return new LatheGeometry(pts, Math.max(16, Math.round(segments / 3)));
}

/** Tapered lacquer brush bristle tip. */
export function bristleGeometry(segments: number) {
  const pts = profile(
    [
      [0, 0.72],
      [0.03, 0.722],
      [0.058, 0.76, 0.03],
      [0.068, 0.84],
      [0.05, 0.96],
      [0.03, 1.0],
      [0, 1.0],
    ],
    140
  );
  return new LatheGeometry(pts, Math.max(16, Math.round(segments / 2)));
}

/** Double-coil brushed champagne split ring for the almond nail swatch fan. */
export function splitRingGeometry(radius: number) {
  const parts = [0.01, -0.01].map((y, i) => {
    const t = new TorusGeometry(radius, 0.0085, 10, 56, Math.PI * 2 * 0.985);
    t.rotateX(Math.PI / 2);
    t.rotateY(i * 0.9);
    t.translate(0, y, 0);
    return t;
  });
  const g = new BufferGeometry();
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  let base = 0;
  for (const p of parts) {
    pos.push(...(p.attributes.position.array as Float32Array));
    nor.push(...(p.attributes.normal.array as Float32Array));
    const index = p.index!.array;
    for (let i = 0; i < index.length; i++) idx.push(index[i] + base);
    base += p.attributes.position.count;
    p.dispose();
  }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/* ---------------------------------------------------------------- Almond Nail Swatch */

export const SWATCH_L = 0.62;
export const SWATCH_HOLE_Y = 0.075;

const W = 0.34;
const T = 0.015;
const EXP = 2.6;
const Y0 = -0.035;
const Y_LEN = SWATCH_L - Y0;

function widthShape(s: number) {
  const s0 = 0.12;
  if (s < s0) return Math.sqrt(Math.max(0, 1 - Math.pow((s0 - s) / s0, 2))) * 0.94;
  if (s < 0.45) return 0.94 + 0.06 * Math.sin(((s - s0) / (0.45 - s0)) * (Math.PI / 2));
  const k = (s - 0.45) / 0.55;
  return Math.sqrt(Math.max(0, 1 - Math.pow(k, 2.1)));
}

const spow = (c: number, e: number) => Math.sign(c) * Math.pow(Math.abs(c), e);

function swatchPoint(s: number, a: number, out: Vector3) {
  const shape = widthShape(s);
  const hw = (W / 2) * shape;
  const ht = Math.max(0.004 * Math.sqrt(shape), T * (1 - 0.4 * s) * Math.sqrt(shape));
  const x = hw * spow(Math.cos(a), 2 / EXP);
  const zOff = ht * spow(Math.sin(a), 2 / EXP);
  const y = Y0 + s * Y_LEN;
  const curve = -1.0 * x * x + 0.05 * s * s;
  return out.set(x, y, curve + zOff);
}

/** Closed parametric almond nail swatch with smooth analytical normals. */
export function swatchGeometry(around: number, along: number) {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const p = new Vector3();
  const ps0 = new Vector3();
  const ps1 = new Vector3();
  const pa0 = new Vector3();
  const pa1 = new Vector3();
  const ds = new Vector3();
  const da = new Vector3();
  const e = 1e-4;

  for (let j = 0; j <= along; j++) {
    const t = j / along;
    const s = 0.5 - 0.5 * Math.cos(Math.PI * t);
    const sn = Math.min(1 - 2e-3, Math.max(2e-3, s));
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2;
      swatchPoint(s, a, p);
      positions.push(p.x, p.y, p.z);
      swatchPoint(sn + e, a, ps1);
      swatchPoint(sn - e, a, ps0);
      swatchPoint(sn, a + e, pa1);
      swatchPoint(sn, a - e, pa0);
      ds.subVectors(ps1, ps0);
      da.subVectors(pa1, pa0);
      const n = ds.cross(da).normalize();
      if (!Number.isFinite(n.x) || n.lengthSq() < 0.5) n.set(0, j === 0 ? -1 : 1, 0);
      normals.push(n.x, n.y, n.z);
    }
  }
  const row = around + 1;
  for (let j = 0; j < along; j++) {
    for (let i = 0; i < around; i++) {
      const a = j * row + i;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setIndex(indices);
  return g;
}

/* ---------------------------------------------------------------- Pouring Lacquer Ribbons */

/** Parallel-transport twisted elliptical ribbon with growth front attributes (aCenter, aT). */
export function ribbonGeometry(
  ctrl: [number, number, number][],
  o: {
    width: number;
    thick: number;
    twist: number;
    along: number;
    around: number;
    start?: number;
    end?: number;
  }
) {
  const curve = new CatmullRomCurve3(
    ctrl.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'centripetal'
  );
  const n = o.along;
  const around = o.around;
  const startTaper = o.start ?? 0.12;
  const endTaper = o.end ?? 0.18;
  const pts = curve.getSpacedPoints(n);
  const tangents = pts.map((_, i) => curve.getTangentAt(i / n).normalize());

  const N = new Vector3(0, 1, 0);
  N.addScaledVector(tangents[0], -N.dot(tangents[0]));
  if (N.lengthSq() < 1e-4) N.set(1, 0, 0);
  N.normalize();

  const positions: number[] = [];
  const normals: number[] = [];
  const centers: number[] = [];
  const ts: number[] = [];
  const indices: number[] = [];
  const B = new Vector3();
  const axisA = new Vector3();
  const axisB = new Vector3();
  const p = new Vector3();
  const nn = new Vector3();

  for (let i = 0; i <= n; i++) {
    const T = tangents[i];
    if (i > 0) {
      N.addScaledVector(T, -N.dot(T)).normalize();
    }
    B.crossVectors(T, N).normalize();
    const t = i / n;
    const tw = o.twist * t * Math.PI * 2;
    axisA.copy(B).multiplyScalar(Math.cos(tw)).addScaledVector(N, Math.sin(tw));
    axisB.copy(N).multiplyScalar(Math.cos(tw)).addScaledVector(B, -Math.sin(tw));
    const taper = Math.min(
      1,
      Math.sqrt(Math.min(1, t / startTaper)),
      Math.sqrt(Math.min(1, (1 - t) / endTaper))
    );
    const w = Math.max(0.002, (o.width / 2) * taper);
    const th = Math.max(0.002, (o.thick / 2) * Math.max(0.35, taper));
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      p.copy(pts[i]).addScaledVector(axisA, c * w).addScaledVector(axisB, s * th);
      nn.copy(axisA).multiplyScalar(c / w).addScaledVector(axisB, s / th).normalize();
      positions.push(p.x, p.y, p.z);
      normals.push(nn.x, nn.y, nn.z);
      centers.push(pts[i].x, pts[i].y, pts[i].z);
      ts.push(t);
    }
  }
  const row = around + 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * row + j;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setAttribute('aCenter', new Float32BufferAttribute(centers, 3));
  g.setAttribute('aT', new Float32BufferAttribute(ts, 1));
  g.setIndex(indices);
  return g;
}

/** Cupped velvet silk petal geometry for atmospheric instanced bloom. */
export function petalGeometry() {
  const cols = 6;
  const rows = 8;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const L = 0.21;
  const PW = 0.14;

  const f = (u: number, s: number, out: Vector3) => {
    const width =
      (PW / 2) *
      Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.92 + 0.08)), 0.7) *
      (0.55 + 0.45 * s);
    const x = u * width;
    const y = s * L;
    const z = 0.05 * u * u + 0.035 * Math.sin(Math.PI * s) - 0.03 * s * s;
    return out.set(x, y, z);
  };

  const p = new Vector3();
  const pu = new Vector3();
  const ps = new Vector3();
  for (let r = 0; r <= rows; r++) {
    const s = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = (c / cols) * 2 - 1;
      f(u, s, p);
      f(Math.min(1, u + 0.01), s, pu).sub(f(Math.max(-1, u - 0.01), s, ps));
      const du = pu.clone();
      f(u, Math.min(1, s + 0.01), pu).sub(f(u, Math.max(0, s - 0.01), ps));
      const n = du.cross(pu).normalize();
      if (!Number.isFinite(n.x)) n.set(0, 0, 1);
      positions.push(p.x, p.y, p.z);
      normals.push(n.x, n.y, n.z);
      uvs.push(c / cols, s);
    }
  }
  const row = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * row + c;
      indices.push(a, a + 1, a + row + 1, a, a + row + 1, a + row);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}

/** Curved cylindrical front label strip conforming cleanly to the glass bottle front. */
export function curvedLabelGeometry(radius = 0.646, height = 0.56, arcRad = 0.94) {
  const segX = 24;
  const segY = 2;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const vCoord = iy / segY;
    const y = (vCoord - 0.5) * height;
    for (let ix = 0; ix <= segX; ix++) {
      const uCoord = ix / segX;
      const angle = (uCoord - 0.5) * arcRad;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;
      positions.push(x, y, z);
      normals.push(Math.sin(angle), 0, Math.cos(angle));
      uvs.push(uCoord, vCoord);
    }
  }

  const row = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}
