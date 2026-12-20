'use strict';
/* =========================================================
   VJ映像集 — 動くオリジナル見本（すべてプログラムで描画）
   draw.js・sims.js の道具を使う。座標は 960×540。
   ========================================================= */
const BPM = 128;
const beatOf = t => t * BPM / 60;
const env = t => Math.pow(1 - (beatOf(t) % 1), 3);
function band(i, n, t) { const lo = i / n; return clamp(.12 + .62 * env(t) * Math.pow(1 - lo, 1.4) + .38 * (.5 + .5 * Math.sin(t * 3.1 + i * .7)) * (.35 + lo * .65) * (.5 + .5 * Math.sin(t * 1.3 + i * 1.9)), 0, 1); }
const hsl = (h, s = 100, l = 60, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function neon(g, path, c, w = 3, a = 1) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
  [[w * 7, .07], [w * 3, .22], [w, .9]].forEach(([lw, al]) => { g.strokeStyle = typeof c === 'string' && c[0] === '#' ? rgba(c, al * a) : c; g.globalAlpha = c[0] === '#' ? 1 : al * a; g.lineWidth = lw; path(); g.stroke(); });
  g.globalAlpha = 1; g.strokeStyle = `rgba(255,255,255,${.55 * a})`; g.lineWidth = Math.max(1, w * .35); path(); g.stroke(); g.restore();
}
function poly(g, cx, cy, r, n, rot) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = rot + i * TAU / n; g.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); } }
function crowd(g, y = 540, c = '#020203') { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = -10; x <= W + 20; x += 26) { const h = 34 + Math.sin(x * 1.7) * 10; g.lineTo(x, y - h + 18); g.arc(x + 13, y - h, 11, Math.PI, 0); } g.lineTo(W, H); g.fill(); }
function haze(g, a = .05, c = '#7a8aa8') { const gr = g.createRadialGradient(480, 200, 40, 480, 270, 620); gr.addColorStop(0, rgba(c, a * 2)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
/* 低解像度のピクセル描画（ノイズ系） */
const _lo = {};
function lowres(w, h, fn) { let b = _lo[w + 'x' + h]; if (!b) { const c = mk(w, h); b = _lo[w + 'x' + h] = { c, p: c.getContext('2d'), im: c.getContext('2d').createImageData(w, h) }; } const d = b.im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = fn(x, y); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255; } b.p.putImageData(b.im, 0, 0); return b.c; }
const fire = v => [clamp(v * 3, 0, 1) * 255, clamp(v * 3 - 1, 0, 1) * 220, clamp(v * 3 - 2, 0, 1) * 160];
/* ピクセル文字 */
let _txt = null;
function textPixels() { if (_txt) return _txt; const c = mk(320, 16), p = c.getContext('2d'); p.fillStyle = '#000'; p.fillRect(0, 0, 320, 16); p.fillStyle = '#fff'; p.font = 'bold 14px monospace'; p.textBaseline = 'top'; p.fillText('LIGHTING & VISUAL  ', 2, 1); const d = p.getImageData(0, 0, 320, 16).data; _txt = { w: 320, h: 16, on: (x, y) => d[(y * 320 + ((x % 320) + 320) % 320) * 4] > 100 }; return _txt; }

const VJ = [
/* ---------------------------------------------------- 01 */
{ no: '01', title: 'レーザーラインアニメーション', color: '#45c8ff',
  tech: ['シェイプレイヤー', 'パスのトリミング', 'リピーター', 'グロー'],
  desc: '線・円・多角形を細いネオンの線で描き、トンネルや矢印の演出素材を作る。',
  use: 'レーザーや細いビームを想定した映像。LEDビジョンに流すと、照明のレーザーと一体に見せられる。',
  links: [['公式', 'シェイプ属性・ペイント操作・パス操作（Adobe）', 'https://helpx.adobe.com/jp/after-effects/desktop/drawing-painting-and-paths/shapes-and-shape-attributes/shape-attributes-paint-operations-path.html'], ['公式', 'パスのオフセットで同心形を作る（Adobe）', 'https://helpx.adobe.com/jp/after-effects/desktop/drawing-painting-and-paths/shapes-and-shape-attributes/use-offset-paths.html'], ['解説動画', 'リピーターとパスのトリミング（英語・Vimeo）', 'https://vimeo.com/67714311'], ['動画検索', 'YouTube「パスのトリミング ネオン」', 'yt:After Effects パスのトリミング リピーター ネオン']],
  items: [
    { name: 'NEON TUNNEL', jp: '三角形のトンネル', ae: '多角形（頂点3）＋リピーター（スケール120%・コピー12）＋スケールのループ', draw(g, t) {
      bg(g, '#01030a'); const N = 14;
      for (let k = 0; k < N; k++) { const s = ((k + t * .7) % N) / N, r = 18 * Math.exp(s * 3.6), a = clamp(s * 2.2, 0, 1) * clamp((1 - s) * 6, 0, 1);
        neon(g, () => poly(g, 480, 285, r, 3, k % 2 ? Math.PI : 0), '#3aa8ff', 2.2, a); }
      for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x = 480 + sd * (120 + ((k * 70 + t * 90) % 350)); neon(g, () => { g.beginPath(); g.moveTo(x, 230); g.lineTo(x + sd * 34, 270); g.lineTo(x, 310); }, '#45c8ff', 2.5, .8); }
    } },
    { name: 'CHEVRON RUSH', jp: '中央へ流れる矢印', ae: 'パス（くの字）＋リピーター（位置 −80,0）＋オフセットをアニメーション', draw(g, t) {
      bg(g, '#020208');
      for (let row = 0; row < 3; row++) for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) { const p = ((k / 8 + t * .35) % 1), x = 480 + sd * (470 - p * 440), y = 150 + row * 120, s = 22 + row * 6;
        neon(g, () => { g.beginPath(); g.moveTo(x - sd * s, y - s * 1.3); g.lineTo(x, y); g.lineTo(x - sd * s, y + s * 1.3); }, row === 1 ? '#7b5cff' : '#2fb8ff', 2.4, Math.sin(p * Math.PI)); }
      neon(g, () => { g.beginPath(); g.moveTo(0, 60); g.lineTo(W, 60); g.moveTo(0, 480); g.lineTo(W, 480); }, '#2fb8ff', 1.5, .5);
    } },
    { name: 'TRIM CIRCLES', jp: '回る円弧', ae: '楕円の線 ＋ パスのトリミング（開始・終了・オフセット）を円ごとに別の速さで', draw(g, t) {
      bg(g, '#02040a');
      for (let i = 0; i < 9; i++) { const r = 40 + i * 26, sp = (i % 2 ? 1 : -1) * (.4 + i * .08), a0 = t * sp * 2 + i, len = .6 + .9 * (.5 + .5 * Math.sin(t * .8 + i));
        neon(g, () => { g.beginPath(); g.arc(480, 270, r, a0, a0 + len * 2); }, i % 3 === 0 ? '#ffffff' : '#36b6ff', 2.4); }
    } },
    { name: 'HEX DRAW-ON', jp: '描かれていく六芒星', ae: '線 ＋ パスのトリミング（終了 0→100%）＋ リピーター（回転60°・コピー6）', draw(g, t) {
      bg(g, '#030208'); const p = ease(tri(t / 4));
      for (let k = 0; k < 3; k++) { const R = 110 + k * 70, rot = t * .2 * (k % 2 ? -1 : 1);
        for (let i = 0; i < 6; i++) { const a1 = rot + i * TAU / 6, a2 = rot + (i + 2) * TAU / 6, x1 = 480 + Math.sin(a1) * R, y1 = 270 - Math.cos(a1) * R, x2 = 480 + Math.sin(a2) * R, y2 = 270 - Math.cos(a2) * R;
          neon(g, () => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); }, k === 1 ? '#c86bff' : '#45c8ff', 2.2); } }
    } }] },

/* ---------------------------------------------------- 02 */
{ no: '02', title: 'ムービングライトのシミュレーション', color: '#9fd0ff',
  tech: ['3Dレイヤー', 'ヌル', '親子関係', '回転', 'ビーム'],
  desc: '複数の照明器具がそろって、または時間差で動く演出を映像で作る。',
  use: '照明プランの事前確認（プレビズ）や、本物のムービングライトと連動した背景映像に使える。',
  links: [['公式', 'カメラ・ライト・目標点（Adobe）', 'https://helpx.adobe.com/jp/after-effects/desktop/work-with-layers/camera-layer/cameras-lights-points-interest.html'], ['公式', 'アニメーションの基本（Adobe）', 'https://helpx.adobe.com/jp/after-effects/desktop/animate-in-after-effects/animation-basics/animation-basics.html'], ['動画検索', 'YouTube「AE ムービングライト ビーム」', 'yt:After Effects moving head light beam tutorial'], ['動画検索', 'YouTube「AE ヌル 親子関係」', 'yt:After Effects ヌル 親子関係 使い方']],
  items: [
    { name: 'TRUSS WAVE', jp: 'トラスから時間差スイープ', ae: '光束をヌルに親子付け → ヌルの回転にキーフレーム → レイヤーを数フレームずつずらす', draw(g, t) {
      bg(g, '#03050a'); floorBase(g, true); haze(g, .05);
      g.fillStyle = '#2a2f36'; g.fillRect(60, 40, 840, 12);
      for (let i = 0; i < 9; i++) { const x = 100 + i * 95, a = Math.sin(t * 1.4 - i * .45) * .55;
        beam(g, { x, y: 58, ang: a, len: 560, w0: 8, w1: 46, color: '#bfe2ff', alpha: .75, soft: .3, fall: .5 }); fixture(g, x, 58, a); }
    } },
    { name: 'FLOOR CROSS', jp: '床置きで交差', ae: '光束を2グループに分け、回転を逆向きに（−X°／＋X°）', draw(g, t) {
      bg(g, '#05030a'); haze(g, .05, '#8a6aa8');
      for (let i = 0; i < 10; i++) { const x = 60 + i * 93, s = i % 2 ? 1 : -1, a = Math.PI + s * (.35 + .25 * Math.sin(t * 1.1));
        beam(g, { x, y: 510, ang: a, len: 560, w0: 7, w1: 40, color: i % 2 ? '#ff4fd8' : '#4f8bff', alpha: .8, soft: .3, fall: .55 }); fixture(g, x, 510, a + Math.PI); }
      crowd(g, 545);
    } },
    { name: 'ARCH TUNNEL', jp: 'アーチの光のトンネル', ae: '3Dレイヤーで同じアーチを奥へ複製 ＋ カメラを前進（Z位置）', draw(g, t) {
      bg(g, '#020308'); floorBase(g, true); const vx = 480, vy = 160;
      for (let d = 7; d >= 0; d--) { const z = 1.2 + d - (t * .7 % 1), sc = 1 / z, lev = .3 + .7 * Math.pow(Math.max(0, Math.cos((d - t * 2.2) * .8)), 6), fade = clamp(1.3 - z / 7, 0, 1);
        const fy = vy + 380 * sc;
        neon(g, () => { g.beginPath(); g.moveTo(vx - 420 * sc, fy); g.lineTo(vx - 420 * sc, fy - 330 * sc); g.lineTo(vx + 420 * sc, fy - 330 * sc); g.lineTo(vx + 420 * sc, fy); }, '#5a7dff', 1.5, fade * .5);
        for (let k = 0; k < 5; k++) { const x = vx + (-340 + k * 170) * sc, y = fy - 330 * sc, tx = vx + (-200 + k * 100) * sc * (1 + .3 * Math.sin(t + k));
          beam(g, { x, y, ang: aim(x, y, tx, fy), len: (fy - y) * 1.02, w0: 4 * sc + 1, w1: 70 * sc + 4, color: '#a9c8ff', alpha: lev * fade * .7, soft: .3, fall: .4 }); } }
    } },
    { name: 'BLINDER HIT', jp: '拍で光るブラインダー', ae: '白い四角＋グロー。不透明度をBPMのエクスプレッションで点滅', draw(g, t) {
      bg(g, '#040404'); const b = beatOf(t), e = env(t), k = Math.floor(b) % 4;
      for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { const x = 110 + c * 105, y = 70 + r * 80, on = (k === 3) || ((c + r) % 4 === k) ? e : .04;
        const gr = g.createRadialGradient(x, y, 4, x, y, 70); gr.addColorStop(0, `rgba(255,236,200,${on})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(x - 70, y - 70, 140, 140);
        g.strokeStyle = '#333'; g.strokeRect(x - 26, y - 22, 52, 44); }
      if (k === 3) { g.fillStyle = `rgba(255,240,220,${e * .25})`; g.fillRect(0, 0, W, H); }
      crowd(g, 545, '#050505');
    } }] },

/* ---------------------------------------------------- 03 */
{ no: '03', title: 'デジタルゴボの制作', color: '#7fe0ff',
  tech: ['フラクタルノイズ', 'マスク', '回転', 'タービュレントディスプレイス'],
  desc: '水面・炎・雲・幾何学模様など、床や壁に投影する模様の映像を作る。',
  use: 'プロジェクターやLEDで「動くゴボ」として使う。本物のゴボでは難しい、ゆらぐ模様が作れる。',
  links: [['公式', 'ノイズ＆グレインエフェクト（フラクタルノイズ）', 'https://helpx.adobe.com/jp/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/noise-grain-effects.html'], ['公式', 'ディストーションエフェクト（タービュレントディスプレイス）', 'https://helpx.adobe.com/jp/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/distort-effects.html'], ['解説', 'AfterEffects ノイズレシピ（数値例つき）', 'https://scrapbox.io/rn-works/AfterEffects_:_%E3%83%8E%E3%82%A4%E3%82%BA%E3%83%AC%E3%82%B7%E3%83%94'], ['動画検索', 'YouTube「AE フラクタルノイズ 水面」', 'yt:After Effects フラクタルノイズ 水面 コースティクス']],
  items: [
    { name: 'WATER', jp: '床に映る水面', ae: 'フラクタルノイズ（ダイナミック・反転ON・コントラスト高）→ 3Dで床へ → 展開をゆっくり', draw(g, t) {
      bg(g, '#01040a'); floorBase(g, false);
      const tex = lowres(160, 160, (x, y) => { const v = Math.sin(x * .16 + Math.sin(y * .11 + t * .9) * 2 + t * .6) + Math.sin(y * .17 + Math.sin(x * .09 - t * .7) * 2.3); const c = clamp(1 - Math.abs(v) * 2.4, 0, 1); return [40 * c, 170 * c + 10, 255 * c + 20]; });
      floorTex(g, tex, 0, 3, 2.3, 1); haze(g, .03, '#3a7aa8');
    } },
    { name: 'FIRE', jp: '壁に映る炎', ae: 'フラクタルノイズ（乱気流）＋ タービュレントディスプレイス ＋ 色調（黒→赤→黄）', draw(g, t) {
      bg(g, '#000');
      const im = lowres(160, 90, (x, y) => { const h = y / 90, f = Math.sin(x * .21 + Math.sin(y * .13 + t * 3) * 1.5) + Math.sin(x * .13 - t * 1.7 + y * .05) * .7 + Math.sin((x + y) * .09 + t * 2.3) * .5 + Math.sin(x * .4 + t * 5 - y * .3) * .3; return fire(clamp(h * 1.5 - .45 + f * .22, 0, 1)); });
      g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, W, 400); g.fillStyle = '#0d0907'; g.fillRect(0, 400, W, 140);
      g.save(); g.globalAlpha = .35; g.scale(1, -.35); g.drawImage(im, 0, -1540, W, 400); g.restore();
    } },
    { name: 'CLOUD', jp: '空間をただよう雲', ae: 'フラクタルノイズ（基本・複雑度6）＋ 展開とオフセットをゆっくり ＋ 描画モード スクリーン', draw(g, t) {
      const im = lowres(120, 68, (x, y) => { const v = .5 + .22 * Math.sin(x * .09 + t * .3 + Math.sin(y * .12 + t * .2) * 1.6) + .18 * Math.sin(y * .15 - t * .25 + Math.sin(x * .07) * 2) + .1 * Math.sin((x - y) * .2 + t * .4); const c = clamp((v - .35) * 1.8, 0, 1); return [40 + 120 * c, 30 + 90 * c, 90 + 160 * c]; });
      g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, W, H); haze(g, .04, '#b090ff');
      for (let i = 0; i < 5; i++) { const x = 140 + i * 170, a = Math.sin(t * .7 + i) * .3; beam(g, { x, y: 0, ang: a, len: 560, w0: 8, w1: 60, color: '#e0d0ff', alpha: .35, soft: .6, fall: .6 }); }
    } },
    { name: 'GEO GOBO', jp: '床に回る幾何学ゴボ', ae: 'シェイプで模様 → 3Dで床へ（X回転90°）→ Z回転で回す ＋ 光束を重ねる', draw(g, t) {
      bg(g, '#02030a'); floorBase(g, false); haze(g, .05, '#5a6aff');
      const pools = [[-1.5, 3.2, 'dots', '#6f8cff'], [1.5, 3.2, 'radial', '#9a7bff'], [0, 2.2, 'ring', '#5ad0ff']];
      pools.forEach(([x, z, ty, c], i) => { const [px, py] = proj(x, z), sx = 200 + i * 280; beam(g, { x: sx, y: 20, ang: aim(sx, 20, px, py), len: Math.hypot(px - sx, py - 20), w0: 8, w1: 160 / z * 2, color: c, alpha: .3, soft: .5, fall: .2, core: false });
        floorTex(g, goboTex(ty, { rot: t * (i % 2 ? -.5 : .5), blur: .5, color: c, edge: .12, out: _vjTex[i] }), x, z, .9, .95); });
    } }] },

/* ---------------------------------------------------- 04 */
{ no: '04', title: '音楽連動型ライティング', color: '#ff7af0',
  tech: ['オーディオスペクトル', 'オーディオ振幅', 'エクスプレッション'],
  desc: '音量やリズムに合わせて、光の大きさ・明るさ・色が変わる演出を作る。',
  use: 'ライブの照明と同じテンポで映像を動かす。曲を差し替えても自動で反応する素材になる。',
  links: [['公式', '描画エフェクト（Audio Spectrum／Audio Waveform・英語）', 'https://helpx.adobe.com/after-effects/using/generate-effects.html'], ['公式', 'キーフレームの設定・選択・削除（Adobe）', 'https://helpx.adobe.com/jp/after-effects/desktop/animate-in-after-effects/animation-keyframes/setting-selecting-deleting-keyframes.html'], ['動画検索', 'YouTube「AE オーディオスペクトル 円形」', 'yt:After Effects オーディオスペクトル 円形'], ['動画検索', 'YouTube「AE オーディオをキーフレームに変換」', 'yt:After Effects オーディオをキーフレームに変換 エクスプレッション']],
  items: [
    { name: 'SPECTRUM RING', jp: '円形スペクトラム', ae: 'オーディオスペクトル（パスに円を指定・最大高さ）＋ 色相をエクスプレッションで', draw(g, t) {
      bg(g, '#03030a'); const n = 120, R = 140 + env(t) * 12;
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) { const a = i * TAU / n, v = band(i % 60, 60, t), l = 14 + v * 130, c = hsl((i * 3 + t * 40) % 360, 100, 62);
        g.strokeStyle = c; g.lineWidth = 4; g.globalAlpha = .9; lineP(g, 480 + Math.cos(a) * R, 270 + Math.sin(a) * R, 480 + Math.cos(a) * (R + l), 270 + Math.sin(a) * (R + l));
        g.globalAlpha = .18; g.lineWidth = 12; lineP(g, 480 + Math.cos(a) * R, 270 + Math.sin(a) * R, 480 + Math.cos(a) * (R + l * 1.05), 270 + Math.sin(a) * (R + l * 1.05)); }
      g.restore(); neon(g, () => { g.beginPath(); g.arc(480, 270, R - 12, 0, TAU); }, '#ffffff', 2, .6);
    } },
    { name: 'BAR EQ', jp: 'バーのイコライザー', ae: 'オーディオスペクトル（表示：デジタル）＋ 反転コピーで床の映り込み', draw(g, t) {
      bg(g, '#040308'); const n = 32, bw = 880 / n;
      for (let i = 0; i < n; i++) { const v = band(i, n, t), h = 30 + v * 300, x = 40 + i * bw, c = hsl(280 - i * 6, 100, 60);
        for (let y = 0; y < h; y += 12) { g.fillStyle = c; g.globalAlpha = .4 + .6 * (y / h); g.fillRect(x + 3, 380 - y - 10, bw - 6, 9); g.globalAlpha = .12 * (1 - y / h); g.fillRect(x + 3, 392 + y, bw - 6, 9); }
        g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(x + 3, 380 - h - 16, bw - 6, 4); }
      g.globalAlpha = 1;
    } },
    { name: 'WAVEFORM', jp: '重なる波形', ae: 'オーディオウェーブフォーム（表示オプション：アナログライン）を3色重ね', draw(g, t) {
      bg(g, '#02030a'); const e = env(t);
      [['#3df5ff', 0], ['#ff4fd8', 1.3], ['#ffe14f', 2.6]].forEach(([c, ph], k) => neon(g, () => { g.beginPath(); for (let x = 0; x <= W; x += 6) { const a = (40 + e * 90) * Math.sin(x * .02 + t * 3 + ph) * Math.sin(x * .004 + t * .7 + k) + 14 * Math.sin(x * .11 - t * 9 + ph); g.lineTo(x, 270 + a); } }, c, 2.2, .9));
    } },
    { name: 'BEAT RINGS', jp: '拍で広がる輪', ae: 'シェイプの円 ＋ スケールと不透明度を beat のエクスプレッションで（09章の応用）', draw(g, t) {
      bg(g, '#040208'); const b = beatOf(t);
      for (let k = 0; k < 6; k++) { const age = (b % 1) + k, r = 30 + age * 85, a = clamp(1 - age / 6, 0, 1); neon(g, () => { g.beginPath(); g.arc(480, 270, r, 0, TAU); }, k % 2 ? '#ff5fa8' : '#5f8bff', 3, a); }
      const gr = g.createRadialGradient(480, 270, 2, 480, 270, 90); gr.addColorStop(0, `rgba(255,255,255,${env(t)})`); gr.addColorStop(1, 'rgba(255,120,200,0)'); g.fillStyle = gr; g.fillRect(380, 170, 200, 200);
    } }] },

/* ---------------------------------------------------- 05 */
{ no: '05', title: 'LEDピクセルマッピング', color: '#7dffb0',
  tech: ['グラデーション', 'リピーター', 'モザイク', '色のアニメーション'],
  desc: 'LEDバーやLEDマトリクスを想定し、粗い点（ピクセル）で読める映像を作る。',
  use: 'Resolume Arena などで映像の色をDMXに変換し、LEDテープや照明器具を映像で光らせる（ピクセルマッピング）。',
  links: [['公式', 'Resolume：DMX Output（ピクセルマッピング）', 'https://resolume.com/support/en/dmx'], ['公式', 'Resolume：Advanced Output', 'https://resolume.com/support/en/advanced-output'], ['公式', 'スタイライズエフェクト（モザイク・グロー）', 'https://helpx.adobe.com/jp/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/stylize-effects.html'], ['参考', 'DMXピクセルマッピングの考え方（Unreal Engine）', 'https://dev.epicgames.com/documentation/unreal-engine/dmx-pixel-mapping-in-unreal-engine']],
  items: [
    { name: 'RAINBOW MATRIX', jp: 'LEDマトリクスの虹の波', ae: 'グラデーション（4色）＋ 色相の回転 → モザイク（横40・縦22）', draw(g, t) {
      bg(g, '#030303'); const cx = 40, cy = 22, s = 960 / cx;
      for (let y = 0; y < cy; y++) for (let x = 0; x < cx; x++) { const v = .5 + .5 * Math.sin(x * .3 - t * 4 + Math.sin(y * .25 + t) * 2); dot(g, x * s + s / 2, y * s + s / 2 + 6, s * .36, hsl((x * 6 + y * 4 + t * 60) % 360, 100, 15 + 50 * v)); }
    } },
    { name: 'LED BAR DROP', jp: 'LEDバーを光が落ちる', ae: '長方形 ＋ リピーター（縦）＋ 不透明度を index と time のエクスプレッションで', draw(g, t) {
      bg(g, '#020204'); const n = 16, px = 34;
      for (let i = 0; i < n; i++) { const x = 70 + i * 55, head = ((t * 22 + i * 7.3) % (px + 12));
        for (let k = 0; k < px; k++) { const d = head - k, a = d >= 0 && d < 10 ? 1 - d / 10 : 0; g.fillStyle = a > 0 ? hsl(190 + i * 4, 100, 50 + a * 30, .25 + .75 * a) : '#101216'; g.fillRect(x - 9, 50 + k * 13.4, 18, 10); } }
    } },
    { name: 'MOSAIC SPIN', jp: 'モザイクで回る光', ae: '放射グラデーション＋回転 → エフェクト「モザイク」（水平24・垂直14）', draw(g, t) {
      bg(g, '#000'); const cols = 24, rows = 14, cw = W / cols, ch = H / rows;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const dx = x - cols / 2 + .5, dy = (y - rows / 2 + .5) * 1.4, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy), v = .5 + .5 * Math.sin(a * 3 + t * 2 - r * .5);
        g.fillStyle = hsl((140 + v * 80 + t * 20) % 360, 90, 8 + 52 * v * clamp(1.4 - r / 14, 0, 1)); g.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4); }
    } },
    { name: 'PIXEL TEXT', jp: 'LEDに流れる文字', ae: 'テキストレイヤー（位置を左へ）→ モザイク → 小さな点のマスク（CC Ball Action などでも）', draw(g, t) {
      bg(g, '#030303'); const T = textPixels(), cols = 64, rows = 16, s = W / cols, off = Math.floor(t * 18);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const on = T.on(x + off, y); dot(g, x * s + s / 2, 140 + y * s + s / 2, s * .38, on ? hsl((x * 5 + t * 80) % 360, 100, 60) : '#141618'); }
    } }] },

/* ---------------------------------------------------- 06 */
{ no: '06', title: 'バーチャルライブステージ', color: '#c79bff',
  tech: ['3D空間', 'カメラ', '照明', 'LED映像', 'レーザー表現'],
  desc: '01〜05の素材を1つのステージに組み合わせ、曲に合わせた演出プランを作る。',
  use: '本番前の演出プランの共有（プレビズ）や、最終課題の構想図として使う。',
  links: [['公式', 'カメラ・ライト・目標点（Adobe）', 'https://helpx.adobe.com/jp/after-effects/desktop/work-with-layers/camera-layer/cameras-lights-points-interest.html'], ['公式', 'Resolume：Advanced Output（LED・マッピング）', 'https://resolume.com/support/en/advanced-output'], ['素材', 'Beeple の VJクリップ（クリエイティブ・コモンズ）', 'https://vimeo.com/channels/beeple'], ['素材', 'Resolume ブログ：Beeple 無料クリップ', 'https://resolume.com/blog/10094']],
  items: [
    { name: 'FULL STAGE', jp: 'LEDウォール＋ビーム＋レーザー', ae: 'LED映像（プリコンポ）＋ 02の光束 ＋ 01のレーザー を 3Dで配置し、カメラでゆっくり寄る', draw(g, t) {
      bg(g, '#020208'); floorBase(g, true);
      const wl = 250, wr = 710, wt = 80, wb = 240;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 23; x++) { const v = .5 + .5 * Math.sin(x * .5 - t * 3 + y * .4); g.fillStyle = hsl((260 + x * 4 + t * 30) % 360, 90, 10 + 45 * v); g.fillRect(wl + x * 20 + 1, wt + y * 20 + 1, 18, 18); }
      g.fillStyle = '#2a2f36'; g.fillRect(120, 46, 720, 10);
      for (let i = 0; i < 8; i++) { const x = 160 + i * 91, a = Math.sin(t * 1.2 - i * .5) * .45; beam(g, { x, y: 54, ang: a, len: 520, w0: 7, w1: 40, color: i % 2 ? '#bf9bff' : '#8fd0ff', alpha: .6, soft: .3, fall: .55 }); }
      for (let i = 0; i < 14; i++) { const a = -1.1 + i * 2.2 / 13 + Math.sin(t) * .15; laserLine(g, 480, wb, 480 + Math.sin(a) * 700, wb - Math.cos(a) * 260 + 40, '#3dff7a', 1.5, .6, .7 * (.5 + .5 * Math.sin(t * 4 + i))); }
      crowd(g, 548);
    } },
    { name: 'LASER CEILING', jp: '客席の上のレーザー天井', ae: '細い線を放射状に複製（リピーター）→ 3Dで傾けて天井に → エコーで残像', draw(g, t) {
      bg(g, '#000'); haze(g, .06, '#3dff7a');
      for (let i = 0; i < 36; i++) { const a = -1.4 + i * 2.8 / 35, wob = Math.sin(t * 1.3 + i * .25) * .06; laserLine(g, 480, 250, 480 + Math.sin(a + wob) * 760, 250 - Math.cos(a + wob) * 230 - 10 * Math.sin(t * 2 + i), i % 5 ? '#2bff6a' : '#7dffd0', 1.4, .5, .6); }
      g.fillStyle = '#060a07'; g.fillRect(380, 240, 200, 30); text(g, 'STAGE', 480, 262, { align: 'center', size: 13, color: '#3a5a42' }); crowd(g, 548);
    } },
    { name: 'SPHERE SHOW', jp: '球体と床の光のショー', ae: '講座10章のMASTERコンポ（球体＋床＋光束）', draw(g, t) { drawStage(g, { ...SIMS.stage.def, guide: false, ...CUES[6].set }, t); } },
    { name: 'PLAN VIEW', jp: '演出プランの平面図', ae: '平面図で照明・LED・レーザーの位置を決めてから3Dに置き換える（08章の応用）', draw(g, t) {
      bg(g, '#081325'); g.strokeStyle = 'rgba(120,170,255,.12)'; for (let x = 0; x < W; x += 30) lineP(g, x, 0, x, H); for (let y = 0; y < H; y += 30) lineP(g, 0, y, W, y);
      g.strokeStyle = '#9cc4ff'; g.lineWidth = 2; g.strokeRect(200, 70, 560, 220); g.fillStyle = '#c79bff'; g.fillRect(260, 78, 440, 10); text(g, 'LED WALL', 480, 108, { align: 'center', size: 13, color: '#c79bff' });
      g.strokeStyle = '#9cc4ff'; g.setLineDash([8, 6]); lineP(g, 220, 140, 740, 140); lineP(g, 220, 250, 740, 250); g.setLineDash([]);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 255 + i * 90, y = r ? 250 : 140, a = Math.sin(t * 1.2 - i * .5 + r) * .6 + Math.PI / 2;
        g.fillStyle = 'rgba(160,200,255,.18)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 70, a - .18, a + .18); g.fill(); dot(g, x, y, 8, '#9cc4ff'); text(g, String(r * 6 + i + 1), x, y - 12, { align: 'center', size: 11, color: '#cfe0ff' }); }
      dot(g, 480, 200, 9, '#3dff7a'); text(g, 'LASER', 498, 204, { size: 12, color: '#3dff7a' }); g.strokeStyle = '#9cc4ff'; g.lineWidth = 1;
      g.strokeRect(160, 330, 640, 170); text(g, '客席', 480, 420, { align: 'center', size: 16, color: '#9cc4ff' }); text(g, '照明プラン図（上から見た図）', 24, 36, { size: 16, bold: 1, color: '#cfe0ff' });
    } }] }
];
const _vjTex = [mk(TEX, TEX), mk(TEX, TEX), mk(TEX, TEX)];
