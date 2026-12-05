// 將 dist 內的 JS 內嵌進 index.html，產生可雙擊（file://）直接執行的單檔 release/surgical-sim.html
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const m = html.match(/<script type="module"[^>]*src="\.?\/?(assets\/[^"]+\.js)"[^>]*><\/script>/);
if (!m) throw new Error('script tag not found');
const js = readFileSync('dist/' + m[1], 'utf8').replace(/<\/script/gi, '<\\/script');
const out = html.replace(m[0], () => '').replace('</body>', () => `<script type="module">${js}</script></body>`);
if (/src="[^"]*assets\//.test(out) || /href="[^"]*assets\//.test(out)) throw new Error('external asset ref remains');
mkdirSync('release', { recursive: true });
writeFileSync('release/surgical-sim.html', out);
console.log('release/surgical-sim.html', (out.length / 1024).toFixed(0) + ' KB', readdirSync('dist/assets'));
