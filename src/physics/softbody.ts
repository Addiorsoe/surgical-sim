/** XPBD 軟組織：分層粒子網格，距離約束，可被切斷。 */
export interface Constraint { a: number; b: number; rest: number; compliance: number; alive: boolean }

export class SoftBody {
  readonly n: number;
  pos: Float32Array; prev: Float32Array; invMass: Float32Array;
  constraints: Constraint[] = [];
  layerOf: Uint8Array;
  gravity = -9.81;

  constructor(n: number) {
    this.n = n; this.pos = new Float32Array(n * 3); this.prev = new Float32Array(n * 3);
    this.invMass = new Float32Array(n).fill(1); this.layerOf = new Uint8Array(n);
  }

  addConstraint(a: number, b: number, compliance: number): void {
    const rest = this.dist(a, b);
    this.constraints.push({ a, b, rest, compliance, alive: true });
  }
  dist(a: number, b: number): number {
    const p = this.pos, i = a * 3, j = b * 3;
    return Math.hypot(p[i]! - p[j]!, p[i + 1]! - p[j + 1]!, p[i + 2]! - p[j + 2]!);
  }

  step(dt: number, iterations = 8, damping = 0.995): void {
    const { pos, prev, invMass, n } = this;
    for (let i = 0; i < n; i++) {
      const k = i * 3; if (invMass[i] === 0) continue;
      const vx = (pos[k]! - prev[k]!) * damping, vy = (pos[k + 1]! - prev[k + 1]!) * damping + this.gravity * dt * dt, vz = (pos[k + 2]! - prev[k + 2]!) * damping;
      prev[k] = pos[k]!; prev[k + 1] = pos[k + 1]!; prev[k + 2] = pos[k + 2]!;
      pos[k] = pos[k]! + vx; pos[k + 1] = pos[k + 1]! + vy; pos[k + 2] = pos[k + 2]! + vz;
    }
    const dt2 = dt * dt;
    for (let it = 0; it < iterations; it++) {
      for (const c of this.constraints) {
        if (!c.alive) continue;
        const w = invMass[c.a]! + invMass[c.b]!; if (w === 0) continue;
        const i = c.a * 3, j = c.b * 3;
        const dx = pos[i]! - pos[j]!, dy = pos[i + 1]! - pos[j + 1]!, dz = pos[i + 2]! - pos[j + 2]!;
        const d = Math.hypot(dx, dy, dz); if (d < 1e-9) continue;
        // 非累積 lambda 的簡化 XPBD：每次迭代以 alpha~ 修正
        const alpha = c.compliance / dt2;
        const s = -(d - c.rest) / (w + alpha) / d;
        const wa = s * invMass[c.a]!, wb = s * invMass[c.b]!;
        pos[i] = pos[i]! + dx * wa; pos[i + 1] = pos[i + 1]! + dy * wa; pos[i + 2] = pos[i + 2]! + dz * wa;
        pos[j] = pos[j]! - dx * wb; pos[j + 1] = pos[j + 1]! - dy * wb; pos[j + 2] = pos[j + 2]! - dz * wb;
      }
    }
  }

  /** 球形工具推擠：把球內粒子投影到球面外。回傳受影響粒子數。 */
  pushSphere(cx: number, cy: number, cz: number, r: number): number {
    let hit = 0; const p = this.pos;
    for (let i = 0; i < this.n; i++) {
      const k = i * 3; const dx = p[k]! - cx, dy = p[k + 1]! - cy, dz = p[k + 2]! - cz;
      const d = Math.hypot(dx, dy, dz);
      if (d < r && d > 1e-9 && this.invMass[i] !== 0) { const s = r / d; p[k] = cx + dx * s; p[k + 1] = cy + dy * s; p[k + 2] = cz + dz * s; hit++; }
    }
    return hit;
  }

  /** 切割：切斷與線段（半徑 r 的膠囊）相交的約束。回傳切斷數。 */
  cutSegment(ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number): number {
    let cut = 0;
    for (const c of this.constraints) {
      if (!c.alive) continue;
      const mx = (this.pos[c.a * 3]! + this.pos[c.b * 3]!) / 2, my = (this.pos[c.a * 3 + 1]! + this.pos[c.b * 3 + 1]!) / 2, mz = (this.pos[c.a * 3 + 2]! + this.pos[c.b * 3 + 2]!) / 2;
      const abx = bx - ax, aby = by - ay, abz = bz - az;
      const L2 = abx * abx + aby * aby + abz * abz;
      const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((mx - ax) * abx + (my - ay) * aby + (mz - az) * abz) / L2));
      if (Math.hypot(mx - (ax + abx * t), my - (ay + aby * t), mz - (az + abz * t)) < r) { c.alive = false; cut++; }
    }
    return cut;
  }
}
