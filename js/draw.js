'use strict';
/* =========================================================
   LIGHTING & VISUAL DESIGN LAB v0.5 — 描画エンジン
   すべての描画は 960×540 の座標で行う（表示サイズに合わせて拡大縮小）
   ========================================================= */
const TAU = Math.PI * 2, W = 960, H = 540;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = d => d * Math.PI / 180;
function hex(c) { const n = parseInt((c || '#ffffff').slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${clamp(a, 0, 1)})`; }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function bg(g, c = '#05070a') { g.fillStyle = c; g.fillRect(0, 0, W, H); }
function text(g, t, x, y, o = {}) {
  g.save(); g.font = `${o.bold ? 700 : 500} ${o.size || 15}px system-ui,"Hiragino Sans","Yu Gothic",sans-serif`;
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  if (o.box) { const m = g.measureText(t).width, s = o.size || 15, x0 = o.align === 'center' ? x - m / 2 : o.align === 'right' ? x - m : x;
    g.fillStyle = 'rgba(8,10,14,.82)'; g.fillRect(x0 - 6, y - s - 2, m + 12, s + 10); }
  g.fillStyle = o.color || '#d9f3e8'; g.fillText(t, x, y); g.restore();
}
function lineP(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function arrow(g, x1, y1, x2, y2, c = '#ffb35c', w = 2) {
  g.save(); g.strokeStyle = g.fillStyle = c; g.lineWidth = w; lineP(g, x1, y1, x2, y2);
  const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(x2, y2);
  g.lineTo(x2 - 11 * Math.cos(a - .45), y2 - 11 * Math.sin(a - .45)); g.lineTo(x2 - 11 * Math.cos(a + .45), y2 - 11 * Math.sin(a + .45)); g.fill(); g.restore();
}
function dot(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
function guideNum(g, n, x, y) { dot(g, x, y, 13, '#ffb35c'); text(g, String(n), x, y + 5, { align: 'center', color: '#111', bold: 1, size: 14 }); }
/* 0→1→0 の三角波と、イージーイーズ風 */
const tri = p => 1 - Math.abs(2 * (((p % 1) + 1) % 1) - 1);
const ease = x => x * x * (3 - 2 * x);

/* ---------- 光束（BEAM）----------
   ang=0 で真下。w0=光源側の幅, w1=先端の幅, soft=エッジのぼかし(0-1), fall=減衰(0-1) */
function beam(g, o) {
  const { x, y, ang = 0, len = 400, w0 = 4, w1 = 80, color = '#ffffff', alpha = 1, soft = .3, fall = .6, core = true } = o;
  if (alpha <= 0.002) return;
  g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
  const layers = 4;
  for (let k = 0; k < layers; k++) {
    const wf = 1 + soft * k * .55, a = alpha * (k === 0 ? (soft > .7 ? .22 : .38) : .16 * soft / k);
    const gr = g.createLinearGradient(0, 0, 0, len);
    gr.addColorStop(0, rgba(color, a)); gr.addColorStop(1, rgba(color, a * (1 - fall)));
    g.fillStyle = gr; g.beginPath();
    g.moveTo(-w0 / 2 * wf, 0); g.lineTo(w0 / 2 * wf, 0); g.lineTo(w1 / 2 * wf, len); g.lineTo(-w1 / 2 * wf, len); g.closePath(); g.fill();
  }
  if (core) { // 芯（中心の明るい部分）
    const gr = g.createLinearGradient(0, 0, 0, len);
    gr.addColorStop(0, rgba('#ffffff', alpha * .55)); gr.addColorStop(.6, rgba(color, alpha * .18 * (1 - fall))); gr.addColorStop(1, rgba(color, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(-w0 * .25, 0); g.lineTo(w0 * .25, 0); g.lineTo(w1 * .14, len); g.lineTo(-w1 * .14, len); g.closePath(); g.fill();
  }
  const hot = g.createRadialGradient(0, 0, 0, 0, 0, w0 * 3 + 8);
  hot.addColorStop(0, rgba('#ffffff', alpha)); hot.addColorStop(1, rgba(color, 0));
  g.fillStyle = hot; g.beginPath(); g.arc(0, 0, w0 * 3 + 8, 0, TAU); g.fill();
  g.restore();
}
/* ある点を向く角度（beam の ang 用） */
const aim = (x, y, tx, ty) => Math.atan2(-(tx - x), ty - y);
function fixture(g, x, y, ang, c = '#3a4149') {
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = c; g.strokeStyle = '#5b646e'; g.lineWidth = 1.5;
  g.beginPath(); g.roundRect ? g.roundRect(-13, -26, 26, 30, 4) : g.rect(-13, -26, 26, 30); g.fill(); g.stroke(); g.restore();
}

/* ---------- 床面（疑似3D）----------
   床上の点 (X 左右, Z 奥行き) を画面座標へ */
const F = { f: 500, h: .75, hz: 160 };
function proj(X, Z) { return [480 + X * F.f / Z, F.hz + F.h * F.f / Z]; }
function floorBase(g, gridOn = false) {
  const gr = g.createLinearGradient(0, F.hz, 0, H); gr.addColorStop(0, '#07090c'); gr.addColorStop(1, '#171b21');
  g.fillStyle = gr; g.fillRect(0, F.hz, W, H - F.hz);
  if (!gridOn) return;
  g.save(); g.strokeStyle = 'rgba(169,228,203,.10)'; g.lineWidth = 1;
  for (let X = -6; X <= 6; X += .5) { const a = proj(X, 1), b = proj(X, 12); lineP(g, a[0], a[1], b[0], b[1]); }
  for (let Z = 1; Z <= 12; Z += .5) { const a = proj(-8, Z), b = proj(8, Z); lineP(g, a[0], a[1], b[0], b[1]); }
  g.restore();
}
/* テクスチャを床に貼る：中心 (cx,cz)、半径 size の正方形 */
function floorTex(g, tex, cx, cz, size, alpha = 1) {
  const zN = Math.max(.6, cz - size), zF = cz + size;
  const yTop = Math.max(F.hz + 1, proj(0, zF)[1]), yBot = Math.min(H, proj(0, zN)[1]);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(alpha, 0, 1); g.imageSmoothingEnabled = true;
  for (let sy = Math.floor(yTop); sy < yBot; sy++) {
    const Z = F.h * F.f / (sy + .5 - F.hz), v = (zF - Z) / (2 * size);
    if (v < 0 || v > 1) continue;
    const row = Math.min(tex.height - 1, Math.floor(v * tex.height));
    const x0 = proj(cx - size, Z)[0], x1 = proj(cx + size, Z)[0];
    g.drawImage(tex, 0, row, tex.width, 1, x0, sy, x1 - x0, 1);
  }
  g.restore();
}

/* ---------- ゴボ（模様）テクスチャ ---------- */
const TEX = 256, texCache = {};
function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function goboBase(type) {
  if (texCache[type]) return texCache[type];
  const c = mk(TEX, TEX), p = c.getContext('2d'), m = TEX / 2, R = TEX / 2 - 4;
  p.fillStyle = '#000'; p.fillRect(0, 0, TEX, TEX); p.fillStyle = p.strokeStyle = '#fff';
  const rnd = seeded(7 + type.length * 31);
  if (type === 'grid') { p.lineWidth = 7; for (let i = 8; i < TEX; i += 31) { lineP(p, i, 0, i, TEX); lineP(p, 0, i, TEX, i); } }
  else if (type === 'window') { p.fillRect(42, 42, 172, 172); p.fillStyle = '#000'; p.fillRect(122, 42, 12, 172); p.fillRect(42, 122, 172, 12); }
  else if (type === 'stripe') { for (let x = 6; x < TEX; x += 30) p.fillRect(x, 0, 14, TEX); }
  else if (type === 'ring') { p.lineWidth = 8; for (let r = 14; r < R; r += 25) { p.beginPath(); p.arc(m, m, r, 0, TAU); p.stroke(); } }
  else if (type === 'radial') { for (let i = 0; i < 12; i++) { p.beginPath(); p.moveTo(m, m); p.arc(m, m, R, i * TAU / 12, (i + .5) * TAU / 12); p.fill(); } }
  else if (type === 'checker') { const n = 8, sz = TEX / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) p.fillRect(i * sz, j * sz, sz, sz); }
  else if (type === 'dots') { for (let y = 10, r = 0; y < TEX; y += 24, r++) for (let x = 10 + (r % 2) * 12; x < TEX; x += 24) { p.beginPath(); p.arc(x, y, 7.5, 0, TAU); p.fill(); } }
  else if (type === 'foliage') { for (let i = 0; i < 70; i++) { const x = rnd() * TEX, y = rnd() * TEX, r = 4 + rnd() * 16; p.beginPath(); p.ellipse(x, y, r, r * (.5 + rnd() * .6), rnd() * 3, 0, TAU); p.fill(); } }
  else if (type === 'caustics' || type === 'breakup') {
    const im = p.getImageData(0, 0, TEX, TEX), d = im.data;
    const k = [rnd() * 2, rnd() * 2, rnd() * 2, rnd() * 2];
    for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) {
      let v;
      if (type === 'caustics') { const a = Math.sin(x * .085 + Math.sin(y * .06 + k[0]) * 2.3) + Math.sin(y * .095 + Math.sin(x * .05 + k[1]) * 2.6); v = clamp(1 - Math.abs(a) * 3.2, 0, 1); }
      else { const a = Math.sin(x * .05 + k[0] * 3) + Math.sin(y * .043 + k[1] * 3) + Math.sin((x + y) * .031 + k[2]) + Math.sin((x - y) * .067 + k[3] * 5) * .7; v = a > .7 ? 1 : a > .5 ? (a - .5) * 5 : 0; }
      const i = (y * TEX + x) * 4; d[i] = d[i + 1] = d[i + 2] = v * 255; d[i + 3] = 255;
    }
    p.putImageData(im, 0, 0);
  }
  else { p.fillRect(0, 0, TEX, TEX); } // none = 円い光だけ
  // ゴボは円形
  p.globalCompositeOperation = 'destination-in'; p.beginPath(); p.arc(m, m, R, 0, TAU); p.fill();
  return texCache[type] = c;
}
/* 回転・ぼかし（ピント）・色・光のふちを加えたテクスチャ */
const _t1 = mk(TEX, TEX), _t2 = mk(TEX, TEX), _sm = mk(TEX, TEX);
function goboTex(type, { rot = 0, blur = 0, color = '#ffffff', edge = .15, out } = {}) {
  const o = out || _t2, p1 = _t1.getContext('2d'), p2 = o.getContext('2d'), m = TEX / 2;
  p1.setTransform(1, 0, 0, 1, 0, 0); p1.fillStyle = '#000'; p1.fillRect(0, 0, TEX, TEX);
  p1.translate(m, m); p1.rotate(rot); p1.drawImage(goboBase(type), -m, -m); p1.setTransform(1, 0, 0, 1, 0, 0);
  // ピントぼかし：縮小→拡大
  const sc = 1 / (1 + blur * .55), sw = Math.max(8, Math.round(TEX * sc)), ps = _sm.getContext('2d');
  ps.clearRect(0, 0, TEX, TEX); ps.imageSmoothingEnabled = true; ps.drawImage(_t1, 0, 0, sw, sw);
  p2.setTransform(1, 0, 0, 1, 0, 0); p2.globalCompositeOperation = 'source-over'; p2.fillStyle = '#000'; p2.fillRect(0, 0, TEX, TEX);
  p2.imageSmoothingEnabled = true; p2.drawImage(_sm, 0, 0, sw, sw, 0, 0, TEX, TEX);
  // 色
  p2.globalCompositeOperation = 'multiply'; p2.fillStyle = color; p2.fillRect(0, 0, TEX, TEX);
  // 光だまりのふち（周辺減光）
  p2.globalCompositeOperation = 'destination-in';
  const gr = p2.createRadialGradient(m, m, m * (1 - edge - .05), m, m, m - 2);
  gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); p2.fillStyle = gr; p2.fillRect(0, 0, TEX, TEX);
  p2.globalCompositeOperation = 'source-over';
  return o;
}

/* ---------- 球体（CC Sphere のイメージ）---------- */
function spherePattern(type, n, w) {
  const th = 1 - w;
  const st = v => clamp((v - th) * 9 + .5, 0, 1);
  const s01 = a => Math.sin(a) * .5 + .5;
  switch (type) {
    case 'stripe': return (lo, la) => st(s01(lo * n));
    case 'ring': return (lo, la) => st(s01(la * n * 2));
    case 'grid': return (lo, la) => (Math.abs(Math.sin(la * n)) < w * .5 || Math.abs(Math.sin(lo * n / 2)) < w * .5) ? 1 : 0;
    case 'checker': return (lo, la) => Math.sin(lo * n) * Math.sin(la * n * 2) > 0 ? 1 : 0;
    case 'wave': return (lo, la) => st(s01(la * n * 2 + Math.sin(lo * 3) * 1.6));
    case 'spiral': return (lo, la) => st(s01(lo * 3 + la * n * 2));
    case 'dots': return (lo, la) => (s01(lo * n) * s01(la * n * 2)) > 1 - w * .9 ? 1 : 0;
    default: return () => 1;
  }
}
const _sph = {};
function sphereImg(size, o) {
  const { pattern = 'stripe', n = 8, w = .5, rot = 0, tilt = 0, light = -40, ambient = .18, color = '#ffffff' } = o;
  let b = _sph[size]; if (!b) { const c = mk(size, size); b = _sph[size] = { c, p: c.getContext('2d'), im: c.getContext('2d').createImageData(size, size) }; }
  const d = b.im.data, r = size / 2, f = spherePattern(pattern, n, w), [cr, cg, cb] = hex(color);
  const ct = Math.cos(tilt), stl = Math.sin(tilt), lx = Math.sin(rad(light)) * .8, ly = -.45, lz = .55;
  const ll = Math.hypot(lx, ly, lz);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4, u = (x + .5 - r) / r, v = (y + .5 - r) / r, dd = u * u + v * v;
    if (dd > 1) { d[i + 3] = 0; continue; }
    const z = Math.sqrt(1 - dd);
    const yy = v * ct - z * stl, zz = v * stl + z * ct; // 傾き
    const lo = Math.atan2(u, zz) + rot, la = Math.asin(clamp(-yy, -1, 1));
    const m = f(lo, la), lam = Math.max(0, (u * lx + v * ly + z * lz) / ll);
    const L = ambient + (1 - ambient) * lam, edge = clamp((1 - dd) * 40, 0, 1);
    const base = 22 * L;
    d[i] = base + cr * m * L; d[i + 1] = base + cg * m * L; d[i + 2] = base + cb * m * L; d[i + 3] = 255 * edge;
  }
  b.p.putImageData(b.im, 0, 0); return b.c;
}
/* 2:1 テクスチャ（平面）の見本 */
const _eq = {};
function equirectImg(w, h, o) {
  const key = w + 'x' + h; let b = _eq[key]; if (!b) { const c = mk(w, h); b = _eq[key] = { c, p: c.getContext('2d'), im: c.getContext('2d').createImageData(w, h) }; }
  const d = b.im.data, f = spherePattern(o.pattern, o.n, o.w), [cr, cg, cb] = hex(o.color || '#fff');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const lo = (x / w - .5) * TAU + (o.rot || 0), la = (.5 - y / h) * Math.PI, m = f(lo, la), i = (y * w + x) * 4;
    d[i] = 14 + cr * m * .9; d[i + 1] = 14 + cg * m * .9; d[i + 2] = 14 + cb * m * .9; d[i + 3] = 255;
  }
  b.p.putImageData(b.im, 0, 0); return b.c;
}

/* ---------- 図形（GEOMETRIC）---------- */
function shapePath(g, type, size) {
  const s = size;
  g.beginPath();
  if (type === 'line') { g.moveTo(0, 0); g.lineTo(0, -s); }
  else if (type === 'circle') g.arc(0, -s / 2, s / 2, 0, TAU);
  else if (type === 'square') g.rect(-s / 2, -s, s, s);
  else if (type === 'triangle') { g.moveTo(0, -s); g.lineTo(s * .5, 0); g.lineTo(-s * .5, 0); g.closePath(); }
  else if (type === 'petal') g.ellipse(0, -s / 2, s / 5, s / 2, 0, 0, TAU);
  else if (type === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .22 : s * .5, a = i * TAU / 10; g.lineTo(Math.sin(a) * r, -s / 2 - Math.cos(a) * r); } g.closePath(); }
}
