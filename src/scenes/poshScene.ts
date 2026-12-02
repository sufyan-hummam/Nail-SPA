import {
  AdditiveBlending,
  BackSide,
  CanvasTexture,
  Color,
  DoubleSide,
  FrontSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector4,
  type BufferGeometry,
  type Material,
  type Side,
  type Texture,
} from 'three';
import {
  DEFAULT_COUTURE_SHADE,
  FINISH_UNIFORMS,
  type FinishUniforms,
  type LacquerFinish,
} from '../data/poshShades';
import {
  GLASS_WALL,
  SWATCH_HOLE_Y,
  SWATCH_L,
  bristleGeometry,
  capGeometry,
  collarGeometry,
  crownRingGeometry,
  curvedLabelGeometry,
  glassGeometry,
  petalGeometry,
  polishGeometry,
  ribbonGeometry,
  splitRingGeometry,
  stemGeometry,
  swatchGeometry,
} from './poshGeometry';
import {
  filmFragment,
  filmVertex,
  glassFragment,
  glassVertex,
  glowFragment,
  metalFragment,
  petalFragment,
  petalVertex,
  planeVertex,
  shadowFragment,
} from './poshShaders';
import type { QualitySettings } from './poshQuality';

export interface SpinInput {
  target: number;
  velocity: number;
  dragging: boolean;
  scroll: number;
  pointerX: number;
  pointerY: number;
}

export interface UpdateFlags {
  sway: boolean;
  reduced: boolean;
}

type EnvUniforms = { uLights: { value: Vector2 }; uSweep: { value: number } };

type FilmUniforms = EnvUniforms & {
  uBase: { value: Color };
  uBare: { value: Color };
  uFilm: { value: number };
  uThickness: { value: number };
  uMetal: { value: number };
  uSparkle: { value: number };
  uRough: { value: number };
  uTime: { value: number };
  uSwirlScale: { value: number };
  uSeedShade: { value: number };
  uPaint: { value: number };
  uGrow: { value: number };
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const seg = (u: number, a: number, b: number) => ease(clamp01((u - a) / (b - a)));

const TWEEN_SECONDS = 0.72;
const INTRO_SECONDS = 1.15;

/*
  Camera chapters framed for Posh Nail Spa's editorial Hero composition:
  Desktop shifts lookX left (-0.98) so the couture bottle + almond swatch fan + lacquer ribbons
  frame majestically on the right half while "The Art of Nail Beauty" breathes cleanly on the left.
*/
const CAM_KEYS_DESKTOP = [
  [0.0, 8.2, -1.05, 1.24, -0.18, 0.08, 30],
  [0.35, 7.6, -0.92, 1.72, 0.06, 0.16, 29],
  [0.7, 7.1, -0.58, 1.02, 0.44, 0.34, 28],
  [1.0, 8.4, -0.78, 1.18, 0.22, 0.24, 30],
] as const;

const CAM_KEYS_COMPACT = [
  [0.0, 9.6, 0.12, 0.52, -0.14, 0.1, 32],
  [0.4, 8.8, 0.08, 1.08, 0.12, 0.18, 30],
  [1.0, 9.4, 0.12, 0.72, 0.28, 0.26, 32],
] as const;

const CAM_SCRATCH = new Float32Array(6);

// Pouring sculptural liquid lacquer ribbons cradling the bottle & fan
const SWIRL_MAIN: [number, number, number][] = [
  [-1.35, 0.12, 0.55],
  [-1.48, 0.86, -0.22],
  [-1.08, 1.72, -0.94],
  [-0.08, 2.38, -1.08],
  [0.95, 2.52, -0.66],
  [1.56, 2.02, -0.02],
  [1.36, 1.44, 0.56],
  [0.78, 1.28, 0.86],
];

const SWIRL_GOLD: [number, number, number][] = [
  [0.25, 0.08, -1.02],
  [1.24, 0.48, -0.95],
  [1.88, 1.08, -0.34],
  [1.84, 1.54, 0.44],
  [1.38, 1.32, 0.94],
];

const RING_R = 0.15;
const STACK_DZ = 0.04;
const FAN_CENTER = -0.18;
const PIVOT = { x: 0.98, y: RING_R * 2 + 0.06, z: 0.36 };
const BOTTLE_X = -0.28;
const SHADOW_POS = { x: 0.22, z: 0.08 };

function createPoshLabelTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 1024, 768);
    const padX = 48;
    const padY = 48;
    const w = 1024 - padX * 2;
    const h = 768 - padY * 2;

    // Warm ivory satin label stock
    const grad = ctx.createLinearGradient(padX, padY, padX + w, padY + h);
    grad.addColorStop(0, 'rgba(246, 240, 231, 0.96)');
    grad.addColorStop(0.5, 'rgba(239, 229, 216, 0.96)');
    grad.addColorStop(1, 'rgba(230, 216, 199, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(padX, padY, w, h);

    // Double champagne hairline border
    ctx.strokeStyle = '#B99A68';
    ctx.lineWidth = 4;
    ctx.strokeRect(padX + 24, padY + 24, w - 48, h - 48);

    ctx.strokeStyle = 'rgba(185, 154, 104, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padX + 40, padY + 40, w - 80, h - 80);

    ctx.textAlign = 'center';

    ctx.fillStyle = '#8E7347';
    ctx.font = '500 28px Georgia, serif';
    ctx.fillText('L E   V E R N I S', 512, padY + 132);

    ctx.fillStyle = '#B99A68';
    ctx.fillRect(422, padY + 162, 180, 2);

    ctx.fillStyle = '#211B1A';
    ctx.font = '500 144px Georgia, serif';
    ctx.fillText('POSH', 512, padY + 340);

    ctx.fillStyle = '#551E2C';
    ctx.font = '400 38px Georgia, serif';
    ctx.fillText('N A I L   S P A', 512, padY + 416);

    ctx.fillStyle = 'rgba(185, 154, 104, 0.72)';
    ctx.fillRect(442, padY + 464, 140, 1.5);

    ctx.fillStyle = '#6E5A4F';
    ctx.font = 'italic 32px Georgia, serif';
    ctx.fillText('N° 01  ·  Couture Lacquer', 512, padY + 528);

    ctx.fillStyle = '#8E7347';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('G A R N E R  ·  N C', 512, padY + 596);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export const yieldToMain = () =>
  new Promise<void>((resolve) => {
    const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) s.yield().then(resolve, () => setTimeout(resolve, 0));
    else setTimeout(resolve, 0);
  });

type BuiltGeometries = {
  polish: BufferGeometry;
  cap: BufferGeometry;
  crown: BufferGeometry;
  stem: BufferGeometry;
  bristles: BufferGeometry;
  collar: BufferGeometry;
  glass: BufferGeometry;
  label: BufferGeometry;
  swatch: BufferGeometry;
  ring: BufferGeometry;
  swirl: BufferGeometry;
  swirl2: BufferGeometry | null;
  petal: BufferGeometry;
};

async function buildGeometries(t: QualitySettings): Promise<BuiltGeometries> {
  const s = t.segments;
  const pts = t.profilePoints;
  const polish = polishGeometry(s, pts);
  await yieldToMain();
  const glass = glassGeometry(s, pts);
  const label = curvedLabelGeometry();
  await yieldToMain();
  const cap = capGeometry(s, pts);
  const crown = crownRingGeometry();
  const stem = stemGeometry(s);
  const bristles = bristleGeometry(s);
  const collar = collarGeometry(s);
  await yieldToMain();
  const swatch = swatchGeometry(s >= 64 ? 38 : 26, s >= 64 ? 44 : 28);
  const ring = splitRingGeometry(RING_R);
  await yieldToMain();
  const around = s >= 64 ? 14 : 10;
  const swirl = ribbonGeometry(SWIRL_MAIN, {
    width: 0.3,
    thick: 0.048,
    twist: 1.25,
    along: t.ribbonAlong,
    around,
  });
  const swirl2 = t.swirl2
    ? ribbonGeometry(SWIRL_GOLD, {
        width: 0.14,
        thick: 0.028,
        twist: -1.1,
        along: Math.round(t.ribbonAlong * 0.65),
        around,
      })
    : null;
  const petal = petalGeometry();
  await yieldToMain();
  return { polish, cap, crown, stem, bristles, collar, glass, label, swatch, ring, swirl, swirl2, petal };
}

export class PoshHeroScene {
  readonly root = new Group();
  private readonly spin = new Group();
  private readonly capGroup = new Group();
  private readonly pivot = new Group();
  private readonly fan: InstancedMesh;
  private readonly drop: Mesh;
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly textures: Texture[] = [];
  private readonly env: EnvUniforms = { uLights: { value: new Vector2(0, 0) }, uSweep: { value: 0 } };

  private readonly polish: FilmUniforms;
  private readonly swatches: FilmUniforms;
  private readonly lacquers: FilmUniforms[];
  private readonly ribbons: FilmUniforms[] = [];
  private petals: InstancedMesh | null = null;
  private readonly petalData: Float32Array;
  private readonly petalUniforms: { uBloom: { value: number } };
  private bloom = 0;
  private readonly shadow: {
    uBottle: { value: Vector4 };
    uFan: { value: Vector4 };
    uSpread: { value: number };
  };
  private readonly sparkleOn: boolean;
  private readonly swayOn: boolean;
  private readonly count: number;

  // Shade & finish tween state
  private readonly fromColor = new Color();
  private readonly toColor = new Color();
  private readonly nowColor = new Color();
  private from: FinishUniforms = { film: 0, thickness: 360, metal: 0, sparkle: 0, rough: 0.06 };
  private to: FinishUniforms = { film: 0, thickness: 360, metal: 0, sparkle: 0, rough: 0.06 };
  private tween = 1;
  private sweep = 1;

  private time = 0;
  private swayWeight = 0;
  private spinNow = 0;
  private lightsT = -1;
  private lightsStarted = false;

  // Critically damped scroll choreography
  private u = 0;
  private uVel = 0;
  private posed = -1;
  private camT = 0;
  private camDirty = true;
  private pull = 1;
  private compact = false;
  private pointerX = 0;
  private pointerY = 0;

  private readonly dummy = new Object3D();
  private readonly holeOffset = new Matrix4().makeTranslation(0, -SWATCH_HOLE_Y, 0);
  private readonly instance = new Matrix4();

  static async create(settings: QualitySettings): Promise<PoshHeroScene> {
    const geos = await buildGeometries(settings);
    return new PoshHeroScene(settings, geos);
  }

  private filmMaterial(
    swirl: number,
    seedShade: number,
    side: Side,
    defines: Record<string, string> = {}
  ) {
    const uniforms: FilmUniforms = {
      ...this.env,
      uBase: { value: new Color(DEFAULT_COUTURE_SHADE.hex) },
      uBare: { value: new Color('#F1E9DF') },
      uFilm: { value: 0.18 },
      uThickness: { value: 360 },
      uMetal: { value: 0 },
      uSparkle: { value: 0 },
      uRough: { value: 0.055 },
      uTime: { value: 0 },
      uSwirlScale: { value: swirl },
      uSeedShade: { value: seedShade },
      uPaint: { value: 0.42 },
      uGrow: { value: 1 },
    };
    const material = new ShaderMaterial({
      vertexShader: filmVertex,
      fragmentShader: filmFragment,
      uniforms,
      side,
      defines,
    });
    this.materials.push(material);
    return { material, uniforms };
  }

  private constructor(settings: QualitySettings, geos: BuiltGeometries) {
    this.sparkleOn = settings.sparkle;
    this.swayOn = settings.sway;
    this.count = settings.swatches;
    Object.values(geos).forEach((g) => g && this.geometries.push(g));

    this.root.add(this.spin);

    // --- Luxury Couture Bottle -----------------------------------------------
    const bottle = new Group();
    bottle.position.set(BOTTLE_X, 0, 0);
    bottle.rotation.z = 0.025;
    this.spin.add(bottle);

    const polish = this.filmMaterial(2.1, 0, FrontSide);
    this.polish = polish.uniforms;
    const polishMesh = new Mesh(geos.polish, polish.material);
    polishMesh.renderOrder = 1;
    bottle.add(polishMesh);

    // Double-pass Beer-Lambert crystal glass (back faces then front faces)
    const glassUniforms = {
      ...this.env,
      uTint: { value: new Color('#EFE1D8') },
      uBase: this.polish.uBase,
    };
    const glassDefines: Record<string, string> = { WALL: String(GLASS_WALL) };
    if (settings.refraction) glassDefines.REFRACT = '';

    const makeGlassMat = (side: Side) =>
      new ShaderMaterial({
        vertexShader: glassVertex,
        fragmentShader: glassFragment,
        uniforms: glassUniforms,
        defines: glassDefines,
        transparent: true,
        depthWrite: false,
        side,
      });

    const glassBack = makeGlassMat(BackSide);
    const glassFront = makeGlassMat(FrontSide);
    this.materials.push(glassBack, glassFront);
    const backMesh = new Mesh(geos.glass, glassBack);
    backMesh.renderOrder = 2;
    const frontMesh = new Mesh(geos.glass, glassFront);
    frontMesh.renderOrder = 3;
    bottle.add(backMesh, frontMesh);

    // Curved atelier front monogram label plaque
    const labelTex = createPoshLabelTexture();
    this.textures.push(labelTex);
    const labelMat = new MeshBasicMaterial({
      map: labelTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    this.materials.push(labelMat);
    const labelMesh = new Mesh(geos.label, labelMat);
    labelMesh.position.set(0, 0.66, 0);
    labelMesh.renderOrder = 4;
    bottle.add(labelMesh);

    // Brushed champagne gold metal shader (collar, crown medallion, swatch split ring)
    const champagneMetal = new ShaderMaterial({
      vertexShader: filmVertex,
      fragmentShader: metalFragment,
      uniforms: { ...this.env, uMetalCol: { value: new Color('#C9AA74') } },
    });
    this.materials.push(champagneMetal);
    bottle.add(new Mesh(geos.collar, champagneMetal));

    // Fluted espresso lacquer cap + crown ring + internal brush stem, bristles & suspended droplet
    const cap = this.filmMaterial(1, 0, FrontSide, settings.capRibs ? { CAP_RIBS: '' } : {});
    cap.uniforms.uBase.value.set('#1C1415');
    cap.uniforms.uFilm.value = 0.08;
    cap.uniforms.uThickness.value = 280;
    cap.uniforms.uRough.value = 0.12;

    const stem = this.filmMaterial(1, 0, FrontSide);
    stem.uniforms.uBase.value.set('#1C1415');
    stem.uniforms.uRough.value = 0.18;

    this.capGroup.position.set(0, 1.56, 0);
    this.capGroup.rotation.order = 'ZYX';

    const capMesh = new Mesh(geos.cap, cap.material);
    const crownMesh = new Mesh(geos.crown, champagneMetal);
    const stemMesh = new Mesh(geos.stem, stem.material);
    const bristleMesh = new Mesh(geos.bristles, polish.material);
    const dropGeo = this.track(new SphereGeometry(0.03, 16, 12));
    this.drop = new Mesh(dropGeo, polish.material);
    this.drop.position.y = 0.69;
    this.drop.scale.setScalar(0.0001);

    for (const m of [capMesh, crownMesh, stemMesh, bristleMesh, this.drop]) {
      m.position.y -= 1.56;
      this.capGroup.add(m);
    }
    bottle.add(this.capGroup);

    // --- Almond Nail Swatch Fan on Brushed Champagne Split Ring ---------------
    const count = settings.swatches;
    const swatch = this.filmMaterial(5.2, 1, DoubleSide, {
      SWATCH: '',
      HOLE_Y: String(SWATCH_HOLE_Y),
      NAIL_LEN: String(SWATCH_L + 0.035),
    });
    this.swatches = swatch.uniforms;
    const swatchSeeds = new Float32Array(count);
    for (let i = 0; i < count; i++) swatchSeeds[i] = count === 1 ? 0 : i / (count - 1);
    geos.swatch.setAttribute('aSeed', new InstancedBufferAttribute(swatchSeeds, 1));

    this.fan = new InstancedMesh(geos.swatch, swatch.material, count);
    this.fan.frustumCulled = false;
    this.pivot.position.set(PIVOT.x, PIVOT.y, PIVOT.z);
    this.pivot.rotation.set(-0.08, -0.34, 0);
    this.pivot.add(this.fan);

    const ring = new Mesh(geos.ring, champagneMetal);
    ring.rotation.z = Math.PI / 2;
    ring.position.set(0, -RING_R, this.stackCenter());
    this.pivot.add(ring);
    this.spin.add(this.pivot);

    // --- Grounding Soft Contact Shadow & Caustic Glow ------------------------
    const shadowUniforms = {
      uColor: { value: new Color('#080405') },
      uBottle: { value: new Vector4(BOTTLE_X - SHADOW_POS.x, SHADOW_POS.z, 1, 1) },
      uFan: { value: new Vector4(PIVOT.x - SHADOW_POS.x, -(PIVOT.z - SHADOW_POS.z), 1, 1) },
      uSpread: { value: 1 },
    };
    this.shadow = shadowUniforms;
    const shadowMat = new ShaderMaterial({
      vertexShader: planeVertex,
      fragmentShader: shadowFragment,
      uniforms: shadowUniforms,
      transparent: true,
      depthWrite: false,
    });
    this.materials.push(shadowMat);
    const shadowMesh = new Mesh(this.track(new PlaneGeometry(3.8, 2.5)), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(SHADOW_POS.x, 0.001, SHADOW_POS.z);
    shadowMesh.renderOrder = 0;
    this.spin.add(shadowMesh);

    if (settings.floorGlow) {
      const glowMat = new ShaderMaterial({
        vertexShader: planeVertex,
        fragmentShader: glowFragment,
        uniforms: { uBase: this.polish.uBase, uStrength: { value: 0.28 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      });
      this.materials.push(glowMat);
      const glowMesh = new Mesh(this.track(new PlaneGeometry(2.1, 2.1)), glowMat);
      glowMesh.rotation.x = -Math.PI / 2;
      glowMesh.position.set(0.08, 0.002, 0.04);
      glowMesh.renderOrder = 1;
      bottle.add(glowMesh);
    }

    // --- Pouring Liquid Lacquer Ribbons --------------------------------------
    const mainRibbon = this.filmMaterial(1.6, 0.55, DoubleSide, { RIBBON: '' });
    this.ribbons.push(mainRibbon.uniforms);
    const mainRibbonMesh = new Mesh(geos.swirl, mainRibbon.material);
    mainRibbonMesh.frustumCulled = false;
    this.spin.add(mainRibbonMesh);

    if (geos.swirl2) {
      // Secondary metallic champagne ribbon weaving around the burgundy swirl
      const goldRibbon = this.filmMaterial(2.2, 0.25, DoubleSide, { RIBBON: '' });
      goldRibbon.uniforms.uBase.value.set('#C9AA74');
      goldRibbon.uniforms.uMetal.value = 0.92;
      goldRibbon.uniforms.uRough.value = 0.14;
      goldRibbon.uniforms.uFilm.value = 0.25;
      this.ribbons.push(goldRibbon.uniforms);
      const goldMesh = new Mesh(geos.swirl2, goldRibbon.material);
      goldMesh.frustumCulled = false;
      this.spin.add(goldMesh);
    }

    // --- Floating Sculpted Velvet Petals (Instanced) -------------------------
    const pc = settings.petals;
    this.petalUniforms = { uBloom: { value: 0 } };
    this.petalData = new Float32Array(pc * 10);
    if (pc > 0) {
      const petalMat = new ShaderMaterial({
        vertexShader: petalVertex,
        fragmentShader: petalFragment,
        uniforms: {
          ...this.env,
          uBase: this.polish.uBase,
          uBlush: { value: new Color('#B18A77') },
          uBloom: this.petalUniforms.uBloom,
        },
        side: DoubleSide,
      });
      this.materials.push(petalMat);
      let seed = 11;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const petalSeeds = new Float32Array(pc);
      for (let i = 0; i < pc; i++) {
        const o = i * 10;
        let a = i * 2.39996 + rnd() * 0.4;
        if (Math.cos(a) > 0.5 && Math.abs(Math.sin(a)) < 0.6) {
          a += (Math.sin(a) < 0 ? -1 : 1) * 0.85;
        }
        const rad = 1.75 + rnd() * 1.15;
        // Biased slightly right (+0.35) to keep the desktop headline zone serene
        this.petalData[o] = Math.sin(a) * rad + 0.35;
        this.petalData[o + 1] = 0.05 + rnd() * 3.0;
        this.petalData[o + 2] = Math.cos(a) * rad * 0.8 - 0.35;
        this.petalData[o + 3] = rnd() * Math.PI * 2;
        this.petalData[o + 4] = rnd() * Math.PI * 2;
        this.petalData[o + 5] = rnd() * Math.PI * 2;
        this.petalData[o + 6] = 0.22 + rnd() * 0.44;
        this.petalData[o + 7] = rnd() * Math.PI * 2;
        this.petalData[o + 8] = 0.78 + rnd() * 0.65;
        this.petalData[o + 9] = rnd();
        petalSeeds[i] = rnd();
      }
      geos.petal.setAttribute('aSeed', new InstancedBufferAttribute(petalSeeds, 1));
      const petals = new InstancedMesh(geos.petal, petalMat, pc);
      petals.frustumCulled = false;
      this.petals = petals;
      this.root.add(petals);
      this.layoutPetals();
    }

    // Main polish, almond nail swatches, and primary lacquer swirl sync to chosen shade/finish
    this.lacquers = [this.polish, this.swatches, mainRibbon.uniforms];
    this.pose(0);
  }

  private track<T extends BufferGeometry>(g: T): T {
    this.geometries.push(g);
    return g;
  }

  private stackCenter() {
    return (-STACK_DZ * (this.count - 1)) / 2;
  }

  private layoutFan(spread: number) {
    const zc = this.stackCenter();
    for (let i = 0; i < this.count; i++) {
      const k = this.count === 1 ? 0.5 : i / (this.count - 1);
      const z = -STACK_DZ * i;
      const dz = z - zc;
      const y = -RING_R + Math.sqrt(Math.max(0, RING_R * RING_R - dz * dz));
      this.dummy.position.set(0, y, z);
      this.dummy.rotation.set(0, 0, FAN_CENTER + (0.5 - k) * spread);
      this.dummy.updateMatrix();
      this.fan.setMatrixAt(i, this.instance.copy(this.dummy.matrix).multiply(this.holeOffset));
    }
    this.fan.instanceMatrix.needsUpdate = true;
  }

  private layoutPetals() {
    const petals = this.petals;
    if (!petals) return;
    const d = this.petalData;
    const t = this.time;
    for (let i = 0; i < petals.count; i++) {
      const o = i * 10;
      const eb = ease(clamp01(this.bloom * 1.45 - d[o + 9] * 0.45));
      const sp = d[o + 6];
      const ph = d[o + 7];
      const spread = 1 + eb * 0.34;
      this.dummy.position.set(
        d[o] * spread + Math.sin(t * sp * 0.6 + ph) * 0.06,
        d[o + 1] + Math.sin(t * sp + ph) * 0.09 + eb * 0.35,
        d[o + 2] * spread + Math.cos(t * sp * 0.5 + ph) * 0.06
      );
      this.dummy.rotation.set(
        d[o + 3] + t * sp * 0.3,
        d[o + 4] + t * sp * 0.22 + eb * 1.3,
        d[o + 5]
      );
      this.dummy.scale.setScalar(d[o + 8] * (1 + eb * 0.24));
      this.dummy.updateMatrix();
      petals.setMatrixAt(i, this.dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
  }

  /** Scroll-driven Uncap, Droplet, Swatch Fan Spread, Cuticle-to-Tip Paint, and Petal Bloom */
  private pose(u: number) {
    const lift = seg(u, 0, 0.26);
    const tilt = seg(u, 0.22, 0.42);
    this.capGroup.position.set(tilt * 0.32, 1.56 + lift * 0.94 - tilt * 0.22, 0);
    this.capGroup.rotation.set(0, lift * (Math.PI / 2), tilt * 0.68);

    const drop = seg(u, 0.22, 0.44);
    this.drop.scale.set(drop, drop * 1.32, drop);
    this.drop.visible = drop > 0.001;

    // Fan starts gracefully poised and opens wide on scroll
    const fan = seg(u, 0.12, 0.68);
    this.layoutFan(0.72 + fan * 0.9);
    this.pivot.position.y = PIVOT.y + fan * 0.14;

    // Swatches begin richly lacquered so hero immediately showcases the active shade,
    // and sweep all the way to full cuticle-to-tip lustre on scroll
    this.swatches.uPaint.value = 0.88 + clamp01(u / 0.7) * 0.72;

    this.shadow.uFan.value.z = 1 - fan * 0.5;
    this.shadow.uFan.value.w = 1 + fan * 0.55;
    this.shadow.uSpread.value = 1 + fan * 0.12;
    this.shadow.uBottle.value.z = 1 - lift * 0.08;

    this.bloom = seg(u, 0.3, 1.0);
    this.petalUniforms.uBloom.value = this.bloom;
    this.layoutPetals();

    this.camT = u;
    this.camDirty = true;
    this.posed = u;
  }

  setFraming(pull: number, compact: boolean) {
    this.pull = pull;
    this.compact = compact;
    this.camDirty = true;
  }

  applyCamera(camera: PerspectiveCamera, force = false) {
    if (!this.camDirty && !force) return;
    this.camDirty = false;
    const keys = this.compact ? CAM_KEYS_COMPACT : CAM_KEYS_DESKTOP;
    const u = this.camT;
    let k = 0;
    while (k < keys.length - 2 && u > keys[k + 1][0]) k++;
    const a = keys[k];
    const b = keys[k + 1];
    const t = ease(clamp01((u - a[0]) / (b[0] - a[0])));
    for (let i = 0; i < 6; i++) CAM_SCRATCH[i] = a[i + 1] + (b[i + 1] - a[i + 1]) * t;

    const dist = CAM_SCRATCH[0] * this.pull;
    const lookX = CAM_SCRATCH[1];
    const lookY = CAM_SCRATCH[2];
    const ang = CAM_SCRATCH[3] + (this.compact ? 0 : this.pointerX * 0.09);
    const elev = CAM_SCRATCH[4] + (this.compact ? 0 : this.pointerY * 0.05);
    camera.fov = CAM_SCRATCH[5];
    const flat = Math.cos(elev) * dist;
    camera.position.set(
      lookX + Math.sin(ang) * flat,
      lookY + Math.sin(elev) * dist,
      Math.cos(ang) * flat
    );
    camera.lookAt(lookX, lookY, 0);
    camera.updateProjectionMatrix();
  }

  startLights(instant: boolean) {
    this.lightsStarted = true;
    if (instant) {
      this.lightsT = Infinity;
      this.env.uLights.value.set(1, 1);
      this.setIntro(1);
    } else {
      this.lightsT = 0.05;
      this.setIntro(0.28);
    }
  }

  private setIntro(v: number) {
    for (const r of this.ribbons) r.uGrow.value = v;
  }

  setLook(hex: string, finish: LacquerFinish, instant: boolean) {
    const f = FINISH_UNIFORMS[finish];
    this.toColor.set(hex);
    this.to = { ...f, sparkle: this.sparkleOn ? f.sparkle : 0 };
    if (instant) {
      this.tween = 1;
      this.applyLook(this.toColor, this.to);
      return;
    }
    this.fromColor.copy(this.polish.uBase.value);
    this.from = {
      film: this.polish.uFilm.value,
      thickness: this.polish.uThickness.value,
      metal: this.polish.uMetal.value,
      sparkle: this.polish.uSparkle.value,
      rough: this.polish.uRough.value,
    };
    this.tween = 0;
    this.sweep = 0;
  }

  private applyLook(color: Color, v: FinishUniforms) {
    for (const u of this.lacquers) {
      u.uBase.value.copy(color);
      u.uFilm.value = v.film;
      u.uThickness.value = v.thickness;
      u.uMetal.value = v.metal;
      u.uSparkle.value = v.sparkle;
      u.uRough.value = v.rough;
    }
  }

  update(dt: number, input: SpinInput, flags: UpdateFlags): boolean {
    let moving = false;

    // Smooth pointer parallax easing
    const pxDiff = input.pointerX - this.pointerX;
    const pyDiff = input.pointerY - this.pointerY;
    if (!flags.reduced && (Math.abs(pxDiff) > 0.002 || Math.abs(pyDiff) > 0.002)) {
      const k = 1 - Math.exp(-dt * 4.5);
      this.pointerX += pxDiff * k;
      this.pointerY += pyDiff * k;
      this.camDirty = true;
      moving = true;
    }

    // Shade & finish transition + animated champagne light sweep
    if (this.tween < 1) {
      this.tween = flags.reduced ? 1 : Math.min(1, this.tween + dt / TWEEN_SECONDS);
      const t = ease(this.tween);
      this.nowColor.copy(this.fromColor).lerp(this.toColor, t);
      const a = this.from;
      const b = this.to;
      for (const u of this.lacquers) {
        u.uBase.value.copy(this.nowColor);
        u.uFilm.value = a.film + (b.film - a.film) * t;
        u.uThickness.value = a.thickness + (b.thickness - a.thickness) * t;
        u.uMetal.value = a.metal + (b.metal - a.metal) * t;
        u.uSparkle.value = a.sparkle + (b.sparkle - a.sparkle) * t;
        u.uRough.value = a.rough + (b.rough - a.rough) * t;
      }
      moving = true;
    }

    if (this.sweep < 1) {
      this.sweep = flags.reduced ? 1 : Math.min(1, this.sweep + dt / TWEEN_SECONDS);
      this.env.uSweep.value = this.sweep;
      moving = true;
    }

    // Studio lights-on reveal + liquid ribbons pouring into place
    if (this.lightsStarted && this.lightsT !== Infinity) {
      this.lightsT = flags.reduced ? 3 : this.lightsT + dt;
      const key = ease(clamp01(this.lightsT / 0.7));
      const warm = ease(clamp01((this.lightsT - 0.12) / 0.7));
      this.env.uLights.value.set(key, warm);
      this.setIntro(0.28 + 0.72 * ease(clamp01(this.lightsT / INTRO_SECONDS)));
      if (warm >= 1 && this.lightsT > INTRO_SECONDS + 0.05) this.lightsT = Infinity;
      moving = true;
    }

    // Critically damped scroll choreography (k = 10)
    const target = input.scroll;
    if (flags.reduced) {
      this.u = target;
      this.uVel = 0;
    } else if (Math.abs(target - this.u) > 1e-4 || Math.abs(this.uVel) > 1e-4) {
      const k = 10;
      this.uVel += (k * k * (target - this.u) - 2 * k * this.uVel) * dt;
      this.u += this.uVel * dt;
      if (Math.abs(target - this.u) > 1e-3) {
        moving = true;
      } else if (Math.abs(this.uVel) < 1e-3) {
        this.u = target;
        this.uVel = 0;
      } else {
        moving = true;
      }
    }
    if (Math.abs(this.u - this.posed) > 1e-6) this.pose(this.u);

    // Interactive drag-to-spin inertia
    if (!input.dragging && Math.abs(input.velocity) > 0.01) {
      input.target += input.velocity * dt;
      input.velocity *= Math.exp(-dt * 3.5);
      moving = true;
    }

    // Gentle living couture sway
    const swayTarget = flags.sway && this.swayOn && !input.dragging ? 1 : 0;
    if (Math.abs(this.swayWeight - swayTarget) > 0.001) {
      this.swayWeight += (swayTarget - this.swayWeight) * (1 - Math.exp(-dt * 2));
      moving = true;
    } else {
      this.swayWeight = swayTarget;
    }

    if (this.swayWeight > 0) {
      this.time += dt * this.swayWeight;
      for (const u of this.lacquers) u.uTime.value = this.time;
      this.layoutPetals();
      moving = true;
    }

    // Smooth rotational spin tracking
    const spinDiff = input.target - this.spinNow;
    if (Math.abs(spinDiff) > 1e-4) {
      this.spinNow += spinDiff * (1 - Math.exp(-dt * 12));
      moving = true;
    } else {
      this.spinNow = input.target;
    }

    const idleYaw = Math.sin(this.time * 0.42) * 0.14 * this.swayWeight;
    const idleFloat = Math.sin(this.time * 0.72) * 0.045 * this.swayWeight;
    this.spin.rotation.y = this.spinNow + idleYaw;
    this.spin.position.y = idleFloat;

    return moving;
  }

  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}
