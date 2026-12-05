import { SoftBody } from '../physics/softbody';
import { LAYERS, type TissueLayer } from '../config/tissue';

export interface TissueSlab { body: SoftBody; nx: number; nz: number; layers: TissueLayer[]; index: (l: number, x: number, z: number) => number }

/** 即時生成分層組織板：每層一張 nx×nz 粒子網格，層內結構/剪切約束，層間附著約束。 */
export function generateSlab(nx = 24, nz = 24, size = 0.12, layers: TissueLayer[] = LAYERS): TissueSlab {
  if (nx < 2 || nz < 2) throw new Error('nx, nz must be >= 2');
  const body = new SoftBody(layers.length * nx * nz);
  const index = (l: number, x: number, z: number) => (l * nz + z) * nx + x;
  const cell = size / (nx - 1);
  let y = 0;
  layers.forEach((L, l) => {
    y -= l === 0 ? 0 : (layers[l - 1]!.thickness + L.thickness) / 2;
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
      const i = index(l, x, z), k = i * 3;
      body.pos[k] = (x / (nx - 1) - 0.5) * size; body.pos[k + 1] = y; body.pos[k + 2] = (z / (nz - 1) - 0.5) * size;
      body.prev[k] = body.pos[k]!; body.prev[k + 1] = y; body.prev[k + 2] = body.pos[k + 2]!;
      body.layerOf[i] = l;
      body.invMass[i] = 1 / (L.density * L.thickness * cell * cell); // 質量 = 密度×厚度×格面積
      // 板邊緣與最底層固定（模擬附著於骨骼/支撐）
      const edge = x === 0 || z === 0 || x === nx - 1 || z === nz - 1;
      if (edge || l === layers.length - 1) body.invMass[i] = 0;
    }
  });
  layers.forEach((L, l) => {
    // 距離約束 k = E·厚度（格邊長相消），XPBD compliance = 1/k；compliance 下限避免極硬層數值爆炸
    const c = 1 / (L.youngs * L.thickness);
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
      const i = index(l, x, z);
      if (x + 1 < nx) body.addConstraint(i, index(l, x + 1, z), c);
      if (z + 1 < nz) body.addConstraint(i, index(l, x, z + 1), c);
      if (x + 1 < nx && z + 1 < nz) { body.addConstraint(i, index(l, x + 1, z + 1), c * 2); body.addConstraint(index(l, x + 1, z), index(l, x, z + 1), c * 2); }
      if (l + 1 < layers.length) body.addConstraint(i, index(l + 1, x, z), c * 4); // 層間附著
    }
  });
  return { body, nx, nz, layers, index };
}
