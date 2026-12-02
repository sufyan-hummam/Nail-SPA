export type QualityTier = 'low' | 'medium' | 'high';

export interface QualitySettings {
  dprCap: number;
  segments: number;
  profilePoints: number;
  swatches: number;
  sparkle: boolean;
  sway: boolean;
  antialias: boolean;
  capRibs: boolean;
  floorGlow: boolean;
  refraction: boolean;
  petals: number;
  swirl2: boolean;
  ribbonAlong: number;
}

export const QUALITY_TIERS: Record<QualityTier, QualitySettings> = {
  high: {
    dprCap: 2,
    segments: 88,
    profilePoints: 88,
    swatches: 7,
    sparkle: true,
    sway: true,
    antialias: true,
    capRibs: true,
    floorGlow: true,
    refraction: true,
    petals: 26,
    swirl2: true,
    ribbonAlong: 180,
  },
  medium: {
    dprCap: 1.5,
    segments: 64,
    profilePoints: 68,
    swatches: 6,
    sparkle: true,
    sway: true,
    antialias: true,
    capRibs: true,
    floorGlow: true,
    refraction: true,
    petals: 18,
    swirl2: true,
    ribbonAlong: 130,
  },
  low: {
    dprCap: 1.25,
    segments: 48,
    profilePoints: 48,
    swatches: 5,
    sparkle: false,
    sway: true,
    antialias: true,
    capRibs: true,
    floorGlow: false,
    refraction: false,
    petals: 10,
    swirl2: false,
    ribbonAlong: 90,
  },
};

export interface QualityProbe {
  ok: boolean;
  software: boolean;
  tier: QualityTier;
}

const SOFTWARE_RE = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i;

function testContext(caveat: boolean): WebGLRenderingContext | WebGL2RenderingContext | null {
  const attrs: WebGLContextAttributes = {
    failIfMajorPerformanceCaveat: caveat,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  };
  try {
    const c2 = document.createElement('canvas');
    c2.width = c2.height = 1;
    const gl2 = c2.getContext('webgl2', attrs) as WebGL2RenderingContext | null;
    if (gl2) return gl2;
    const c1 = document.createElement('canvas');
    c1.width = c1.height = 1;
    return c1.getContext('webgl', attrs) as WebGLRenderingContext | null;
  } catch {
    return null;
  }
}

export function probeQuality(): QualityProbe {
  if (typeof window === 'undefined') {
    return { ok: true, software: false, tier: 'medium' };
  }

  let gl = testContext(true);
  let caveat = false;
  if (!gl) {
    gl = testContext(false);
    caveat = Boolean(gl);
  }
  if (!gl) {
    return { ok: false, software: false, tier: 'low' };
  }

  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = info
    ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || '')
    : String(gl.getParameter(gl.RENDERER) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  const software = caveat || SOFTWARE_RE.test(renderer);
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory || 4;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

  let tier: QualityTier = 'high';
  if (software || nav.connection?.saveData || cores <= 2 || memory <= 2) {
    tier = 'low';
  } else if (
    coarsePointer ||
    cores <= 4 ||
    /intel|uhd|iris|mali|adreno|powervr|apple gpu|radeon graphics|vega/i.test(renderer)
  ) {
    tier = 'medium';
  }

  return { ok: true, software, tier };
}
