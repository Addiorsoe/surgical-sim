/** 組織層參數（占位值，待「醫學參考」討論串提供經文獻驗證的數值後替換）。單位：公尺、公斤。 */
export interface TissueLayer { name: string; thickness: number; density: number; stiffness: number; color: number }
export const LAYERS: TissueLayer[] = [
  { name: 'skin',   thickness: 0.002, density: 1100, stiffness: 0.9,  color: 0xe8b9a0 },
  { name: 'fat',    thickness: 0.010, density: 920,  stiffness: 0.35, color: 0xf2d98a },
  { name: 'muscle', thickness: 0.015, density: 1060, stiffness: 0.6,  color: 0xb03030 },
];
