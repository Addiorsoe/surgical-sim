import * as THREE from 'three';
import { generateSlab } from './mesh/tissue-mesh';

const slab = generateSlab();
const { body, nx, nz, layers } = slab;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight); document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x151a20);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.001, 5); camera.position.set(0, 0.12, 0.16); camera.lookAt(0, -0.02, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.6)); const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(1, 2, 1); scene.add(sun);

for (let i = 0; i < 240; i++) body.step(1 / 120); // 重力下先沉降至平衡
const skinY = body.pos[slab.index(0, nx >> 1, nz >> 1) * 3 + 1]!;
const geos: THREE.BufferGeometry[] = [];
layers.forEach((L, l) => {
  const g = new THREE.BufferGeometry(); const per = nx * nz;
  g.setAttribute('position', new THREE.BufferAttribute(body.pos.subarray(l * per * 3, (l + 1) * per * 3), 3));
  const idx: number[] = [];
  for (let z = 0; z < nz - 1; z++) for (let x = 0; x < nx - 1; x++) { const a = z * nx + x, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setIndex(idx); geos.push(g);
  scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: L.color, side: THREE.DoubleSide, transparent: l === 0, opacity: l === 0 ? 0.85 : 1 })));
});

const tool = new THREE.Mesh(new THREE.SphereGeometry(0.006), new THREE.MeshBasicMaterial({ color: 0x66ccff })); scene.add(tool);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(skinY + 0.006));
let down = false, cutMode = false; const prevTool = new THREE.Vector3();
const hit = new THREE.Vector3();
function aim(e: PointerEvent) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(plane, hit); }
addEventListener('pointermove', e => { aim(e); if (hit) tool.position.copy(hit); });
addEventListener('pointerdown', e => { if (e.button === 0) { down = true; aim(e); prevTool.copy(hit); } });
addEventListener('pointerup', () => (down = false));
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'c') { cutMode = !cutMode; (document.getElementById('mode')!).textContent = cutMode ? '【切割中】' : ''; } });
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const stat = document.getElementById('stat')!; const dt = 1 / 120; let acc = 0, last = performance.now();
renderer.setAnimationLoop(now => {
  acc += Math.min(0.05, (now - last) / 1000); last = now;
  while (acc >= dt) {
    if (down) {
      if (cutMode) body.cutSegment(prevTool.x, prevTool.y, prevTool.z, tool.position.x, tool.position.y, tool.position.z, 0.004);
      else body.pushSphere(tool.position.x, tool.position.y, tool.position.z, 0.008);
    }
    body.step(dt); acc -= dt;
  }
  prevTool.copy(tool.position);
  geos.forEach(g => { (g.attributes.position as THREE.BufferAttribute).needsUpdate = true; g.computeVertexNormals(); });
  stat.textContent = `粒子 ${body.n}　約束 ${body.constraints.filter(c => c.alive).length}/${body.constraints.length}`;
  renderer.render(scene, camera);
});
