export type LacquerFinish = 'glass' | 'aurora' | 'chrome';

export interface CoutureShade {
  id: string;
  name: string;
  hex: string;
  note: string;
}

export const COUTURE_SHADES: CoutureShade[] = [
  { id: 'velvet-burgundy', name: 'Velvet Burgundy', hex: '#6E2034', note: 'Signature deep wine enamel' },
  { id: 'garnet-ruby', name: 'Garnet Ruby', hex: '#8F243D', note: 'Luminous crimson glaze' },
  { id: 'muted-rose', name: 'Muted Rose', hex: '#B18A77', note: 'Warm cashmere blush' },
  { id: 'champagne-silk', name: 'Champagne Silk', hex: '#B99A68', note: 'Liquid antique gold' },
  { id: 'gilded-olive', name: 'Gilded Olive', hex: '#5E5B34', note: 'Velvet bronze-olive tone' },
  { id: 'porcelain-ivory', name: 'Porcelain Ivory', hex: '#E4D8CA', note: 'Sheer warm milky quartz' },
];

export const LACQUER_FINISHES: { id: LacquerFinish; label: string; note: string }[] = [
  { id: 'glass', label: 'Glass', note: 'High-gloss couture enamel' },
  { id: 'aurora', label: 'Aurora', note: 'Iridescent pearl shift' },
  { id: 'chrome', label: 'Chrome', note: 'Mirror champagne sheen' },
];

export interface FinishUniforms {
  film: number;
  thickness: number;
  metal: number;
  sparkle: number;
  rough: number;
}

export const FINISH_UNIFORMS: Record<LacquerFinish, FinishUniforms> = {
  glass: { film: 0.18, thickness: 360, metal: 0.0, sparkle: 0.0, rough: 0.055 },
  aurora: { film: 0.95, thickness: 540, metal: 0.18, sparkle: 0.95, rough: 0.095 },
  chrome: { film: 0.45, thickness: 310, metal: 0.96, sparkle: 0.32, rough: 0.16 },
};

export const DEFAULT_COUTURE_SHADE = COUTURE_SHADES[0];
