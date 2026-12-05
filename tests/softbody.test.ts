import { describe, it, expect } from 'vitest';
import { generateSlab } from '../src/mesh/tissue-mesh';

describe('tissue slab', () => {
  it('generates layered particles and constraints', () => {
    const s = generateSlab(8, 8);
    expect(s.body.n).toBe(4 * 64);
    expect(s.body.constraints.length).toBeGreaterThan(0);
    expect(() => generateSlab(1, 8)).toThrow();
  });
  it('remains stable (no NaN, bounded) after 600 steps', () => {
    const s = generateSlab(10, 10);
    for (let i = 0; i < 600; i++) s.body.step(1 / 120);
    for (const v of s.body.pos) { expect(Number.isFinite(v)).toBe(true); expect(Math.abs(v)).toBeLessThan(1); }
  });
  it('pushSphere deforms skin and tissue springs back toward rest', () => {
    const s = generateSlab(12, 12); const c = s.index(0, 6, 6) * 3;
    for (let i = 0; i < 240; i++) s.body.step(1 / 120); // 先在重力下沉降至平衡
    const y0 = s.body.pos[c + 1]!;
    let hit = 0;
    for (let i = 0; i < 20; i++) { s.body.step(1 / 120); hit += s.body.pushSphere(s.body.pos[c]!, y0 + 0.008, s.body.pos[c + 2]!, 0.01); }
    expect(hit).toBeGreaterThan(0);
    expect(s.body.pos[c + 1]!).toBeLessThan(y0 - 0.001); // 工具按壓當下組織被壓低
    for (let i = 0; i < 600; i++) s.body.step(1 / 120);
    expect(Math.abs(s.body.pos[c + 1]! - y0)).toBeLessThan(0.01);
  });
  it('cutSegment severs constraints along the path', () => {
    const s = generateSlab(12, 12); const before = s.body.constraints.filter(c => c.alive).length;
    const n = s.body.cutSegment(-0.05, 0, 0, 0.05, 0, 0, 0.002);
    expect(n).toBeGreaterThan(0);
    expect(s.body.constraints.filter(c => c.alive).length).toBe(before - n);
  });
});
