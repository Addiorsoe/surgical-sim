import params from '../data/tissue_params.json';

/** 組織層（SI：公尺、公斤、帕）。數值來自醫學串 tissue_params.json（各欄位有 verified/derived/game_default 標註）。 */
export interface TissueLayer { name: string; thickness: number; density: number; youngs: number; poisson: number; color: number; stiffness: number }

type Range = { min: number; max: number } | { value: number };
const mid = (r: Range, geometric = false): number =>
  'value' in r ? r.value : geometric ? Math.sqrt(r.min * r.max) : (r.min + r.max) / 2;

const t = params.tissues as Record<string, any>;
const v = (x: { value: number }) => x.value;

// 模擬用 1D 近似：取小應變楊氏模量（皮膚/筋膜為線性大應變區間幾何平均；肌肉為鬆弛態）。尚未使用 Ogden 超彈性。
export const LAYERS: TissueLayer[] = [
  { name: 'dermis', thickness: v(t.dermis.thickness), density: v(t.dermis.density), youngs: mid(t.dermis.E_small_strain), poisson: v(t.dermis.poisson), color: 0xe8b9a0, stiffness: 0 },
  { name: 'subcutaneous_fat', thickness: v(t.subcutaneous_fat.thickness), density: v(t.subcutaneous_fat.density), youngs: mid(t.subcutaneous_fat.E_in_vivo_hypodermis), poisson: v(t.subcutaneous_fat.poisson), color: 0xf2d98a, stiffness: 0 },
  { name: 'fascia', thickness: v(t.fascia.thickness), density: v(t.fascia.density), youngs: mid(t.fascia.E_linear, true), poisson: v(t.fascia.poisson), color: 0xdddddd, stiffness: 0 },
  { name: 'skeletal_muscle', thickness: v(t.skeletal_muscle.thickness), density: v(t.skeletal_muscle.density), youngs: mid(t.skeletal_muscle.E_relaxed), poisson: v(t.skeletal_muscle.poisson), color: 0xb03030, stiffness: 0 },
];
