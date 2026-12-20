'use strict';
/* =========================================================
   章ごとの専用シミュレーター
   params: [key, ラベル, 種類, ...]
     range : min, max, step, 単位
     select: [[値, 表示名], ...]
     color / toggle
   ========================================================= */
const OPT = {
  beam: [['pencil', 'PENCIL 細い光'], ['cone', 'CONE 円錐'], ['wash', 'WASH 広く柔らかい'], ['fan', 'FAN 扇'], ['parallel', 'PARALLEL 平行'], ['cross', 'CROSS 交差'], ['focus', 'FOCUS 一点に集中'], ['sheet', 'SHEET 面状']],
  gobo: [['grid', 'GRID 格子'], ['window', 'WINDOW 窓枠'], ['stripe', 'STRIPE ストライプ'], ['ring', 'RING 同心円'], ['radial', 'RADIAL 放射'], ['checker', 'CHECKER 市松'], ['dots', 'DOTS ドット'], ['foliage', 'FOLIAGE 木漏れ日'], ['caustics', 'CAUSTICS 水面'], ['breakup', 'BREAKUP 不規則'], ['none', 'NONE 模様なし']],
  sphere: [['stripe', 'STRIPE 縦縞'], ['ring', 'RING 横縞'], ['grid', 'GRID 格子'], ['checker', 'CHECKER 市松'], ['wave', 'WAVE 波'], ['spiral', 'SPIRAL らせん'], ['dots', 'DOTS ドット'], ['solid', 'SOLID 無地']]
};
const SIMS = {};

/* ---------- 01 INTRO：光源・光束・照射面 ---------- */
SIMS.intro = {
  params: [['haze', 'ヘイズ（煙）の濃さ', 'range', 0, 100, 1, '%'], ['angle', 'ビーム角（広がり）', 'range', 4, 45, 1, '°'], ['dimmer', '明るさ（ディマー）', 'range', 0, 100, 1, '%'], ['color', '光の色', 'color'], ['guide', '解説ラベル', 'toggle']],
  def: { haze: 60, angle: 18, dimmer: 90, color: '#a7e8ff', guide: true },
  draw(g, s) {
    bg(g, '#04060a'); floorBase(g, true);
    g.fillStyle = '#2b3036'; g.fillRect(120, 44, 720, 10); // トラス
    const fx = 330, fy = 78, cz = 3, cx = .35, [px, py] = proj(cx, cz);
    const ang = aim(fx, fy, px, py), len = Math.hypot(px - fx, py - fy) * .96;
    const R = Math.tan(rad(s.angle / 2)) * 3.6; // 床の光だまりの半径（床単位）
    const w1 = 2 * R * F.f / cz * .85;
    // 空気中のヘイズ
    if (s.haze > 0) { g.fillStyle = `rgba(160,175,190,${s.haze / 100 * .05})`; g.fillRect(0, 0, W, H); }
    floorTex(g, goboTex('none', { color: s.color, edge: .35 }), cx, cz, R * 1.05, s.dimmer / 100);
    beam(g, { x: fx, y: fy, ang, len, w0: 10, w1, color: s.color, alpha: s.dimmer / 100 * s.haze / 100 * .9, soft: .35, fall: .45 });
    fixture(g, fx, fy, ang);
    if (s.guide) {
      guideNum(g, 1, fx - 48, fy); text(g, '光源 SOURCE：光が出る場所', fx - 30, fy - 18, { box: 1 });
      const mx = (fx + px) / 2 - 60, my = (fy + py) / 2;
      guideNum(g, 2, mx - 30, my); text(g, s.haze < 5 ? '光束 BEAM：ヘイズが無いと見えない' : '光束 BEAM：ヘイズに当たって見える', mx - 12, my + 5, { box: 1 });
      guideNum(g, 3, px + 150, py + 40); text(g, '照射面 SURFACE：光が当たった床', px + 168, py + 45, { box: 1 });
    }
  }
};

/* ---------- 02 GEOMETRIC：反復と対称 ---------- */
SIMS.geometric = {
  params: [['mode', '複製のルール', 'select', [['radial', '回転して複製（放射）'], ['linear', '横にずらして複製'], ['grid', '格子に並べる'], ['scale', '拡大して複製（同心）']]],
    ['shape', '元の図形', 'select', [['line', '線'], ['circle', '円'], ['square', '正方形'], ['triangle', '三角形'], ['petal', '花びら（細い楕円）'], ['star', '星']]],
    ['copies', 'コピー数', 'range', 1, 36, 1, ''], ['offset', '中心からの距離', 'range', 0, 240, 1, 'px'], ['size', '図形の大きさ', 'range', 10, 220, 1, 'px'],
    ['stroke', '線幅', 'range', 1, 20, 1, 'px'], ['fill', '塗りつぶす', 'toggle'], ['spin', '8秒間の回転数', 'range', 0, 2, .25, '回'], ['color', '色', 'color'], ['guide', '元の図形と中心を表示', 'toggle']],
  def: { mode: 'radial', shape: 'petal', copies: 12, offset: 60, size: 160, stroke: 4, fill: false, spin: .25, color: '#9fe8ff', guide: true },
  draw(g, s, T) {
    bg(g, '#07090d');
    const rot = s.spin * TAU * (T % 8) / 8;
    if (s.guide) { g.save(); g.strokeStyle = 'rgba(169,228,203,.15)'; g.setLineDash([6, 6]); lineP(g, 480, 0, 480, H); lineP(g, 0, 270, W, 270); g.restore(); }
    g.save(); g.translate(480, 270); g.lineJoin = 'round'; g.lineCap = 'round';
    const n = Math.max(1, s.copies | 0);
    const paint = (i) => { const first = i === 0 && s.guide && n > 1; g.strokeStyle = g.fillStyle = first ? '#ffb35c' : s.color; g.lineWidth = s.stroke; shapePath(g, s.shape, s.size); if (s.fill && s.shape !== 'line') g.fill(); g.stroke(); };
    if (s.mode === 'radial') { g.rotate(rot); for (let i = n - 1; i >= 0; i--) { g.save(); g.rotate(i * TAU / n); g.translate(0, -s.offset); paint(i); g.restore(); } }
    else if (s.mode === 'linear') { const sp = Math.min(860 / n, s.size * 1.2 + 10); for (let i = n - 1; i >= 0; i--) { g.save(); g.translate((i - (n - 1) / 2) * sp, s.size / 2 + Math.sin(rot + i * .4) * s.offset * .3); paint(i); g.restore(); } }
    else if (s.mode === 'grid') { const cols = Math.ceil(Math.sqrt(n * 1.8)), rows = Math.ceil(n / cols), sp = Math.min(900 / cols, 500 / rows); let k = 0; for (let r = 0; r < rows; r++) for (let c = 0; c < cols && k < n; c++, k++) { g.save(); g.translate((c - (cols - 1) / 2) * sp, (r - (rows - 1) / 2) * sp + s.size / 2 * .0); g.rotate(rot); g.translate(0, s.size / 2); g.scale(Math.min(1, sp / s.size * .8), Math.min(1, sp / s.size * .8)); paint(k); g.restore(); } }
    else { for (let i = n - 1; i >= 0; i--) { g.save(); const sc = Math.pow(1.15, i) * .35; g.rotate(rot + i * rad(s.offset / 8)); g.scale(sc, sc); g.lineWidth = s.stroke / sc; g.translate(0, s.size / 2); g.strokeStyle = g.fillStyle = i === 0 && s.guide && n > 1 ? '#ffb35c' : s.color; shapePath(g, s.shape, s.size); g.lineWidth = s.stroke / sc; g.stroke(); g.restore(); } }
    if (s.guide && s.mode === 'radial') { dot(g, 0, 0, 6, '#ffb35c'); }
    g.restore();
    if (s.guide) {
      text(g, 'オレンジ＝最初に描く「元の図形」（1つだけ）', 20, 30, { box: 1, color: '#ffcf96' });
      text(g, '水色＝リピーターが作ったコピー', 20, 58, { box: 1 });
      if (s.mode === 'radial') text(g, `回転 = 360° ÷ ${n} = ${(360 / n).toFixed(1)}°`, 940, 30, { align: 'right', box: 1 });
    }
  }
};

/* ---------- 03 BEAM：光束の種類と構造 ---------- */
function beamLayout(s, T = 0, sweep = 0) {
  const out = [], n = Math.max(1, s.count | 0), col = s.color, ang = s.angle, sp = rad(s.spread);
  const len = 470, wOf = a => 2 * len * Math.tan(rad(a / 2)) + 6;
  const add = (x, y, a, l = len, wA = ang, extra = {}) => out.push({ x, y, ang: a, len: l, w0: 6, w1: wOf(wA), color: col, ...extra });
  switch (s.type) {
    case 'pencil': add(480, 40, sweep, len, Math.min(ang, 2)); break;
    case 'cone': add(480, 40, sweep, len, ang); break;
    case 'wash': add(480, 40, sweep, len, Math.max(ang, 40), { soft: .95, w0: 30 }); break;
    case 'fan': for (let i = 0; i < n; i++) add(480, 40, (n === 1 ? 0 : -sp / 2 + i * sp / (n - 1)) + sweep, len, ang); break;
    case 'parallel': for (let i = 0; i < n; i++) add(n === 1 ? 480 : 110 + i * 740 / (n - 1), 40, sweep, len, ang); break;
    case 'cross': for (let i = 0; i < n; i++) { const x = n === 1 ? 480 : 110 + i * 740 / (n - 1); add(x, 40, (i % 2 ? 1 : -1) * sp / 4 + sweep, len / Math.cos(sp / 4), ang); } break;
    case 'focus': for (let i = 0; i < n; i++) { const x = n === 1 ? 480 : 80 + i * 800 / (n - 1), tx = 480 + Math.sin(sweep) * 200, ty = 470; add(x, 40, aim(x, 40, tx, ty), Math.hypot(tx - x, ty - 40), ang); } break;
    case 'sheet': add(480, 40, sweep, len, Math.max(30, s.spread), { soft: .05, sheet: true }); break;
  }
  return out;
}
SIMS.beam = {
  params: [['type', '光束の種類', 'select', OPT.beam], ['count', '本数', 'range', 1, 16, 1, '本'], ['angle', 'ビーム角（1本の広がり）', 'range', 1, 40, 1, '°'], ['spread', '展開角（全体の開き）', 'range', 0, 140, 1, '°'],
    ['soft', 'エッジの柔らかさ', 'range', 0, 100, 1, '%'], ['fall', '減衰（先端ほど暗く）', 'range', 0, 100, 1, '%'], ['haze', 'ヘイズの濃さ', 'range', 10, 100, 1, '%'], ['color', '色', 'color'], ['guide', '構造ラベル', 'toggle']],
  def: { type: 'fan', count: 7, angle: 4, spread: 90, soft: 30, fall: 70, haze: 80, color: '#ffffff', guide: true },
  draw(g, s) {
    bg(g, '#030406');
    const list = beamLayout(s);
    for (const b of list) {
      beam(g, { ...b, alpha: s.haze / 100 * (b.sheet ? .55 : .9), soft: b.soft ?? s.soft / 100, fall: s.fall / 100 });
      fixture(g, b.x, b.y, b.ang);
    }
    if (s.guide && list.length) {
      const b = list[Math.floor((list.length - 1) / 2)], ex = b.x - Math.sin(b.ang) * b.len, ey = b.y + Math.cos(b.ang) * b.len;
      text(g, '① 光源', b.x + 24, b.y + 6, { box: 1, color: '#ffcf96' });
      g.save(); g.strokeStyle = '#ffb35c'; g.setLineDash([5, 5]); g.lineWidth = 1.5; lineP(g, b.x, b.y, ex, ey); g.restore();
      text(g, '② 芯（中心の一番明るい所）', ex + 14, ey - 210, { box: 1, color: '#ffcf96' });
      text(g, '③ エッジ（ふち）', ex + b.w1 / 2 + 10, ey - 30, { box: 1, color: '#ffcf96' });
      text(g, '④ 減衰：先へ行くほど暗い', 20, 515, { box: 1, color: '#ffcf96' });
      text(g, `ビーム角 ${s.type === 'pencil' ? Math.min(s.angle, 2) : s.type === 'wash' ? Math.max(s.angle, 40) : s.angle}°／展開角 ${['fan', 'cross', 'focus', 'sheet'].includes(s.type) ? s.spread + '°' : '—'}`, 940, 30, { align: 'right', box: 1 });
    }
  }
};

/* ---------- 04 MOTION：動きとキーフレーム ---------- */
function motionValue(s, T, i, n) {
  const off = s.type === 'wave' ? i / n : 0, p = (T / s.loop + off * s.offset / 100 * 2) % 1;
  const v = tri(p); return s.curve === 'ease' ? ease(v) : v;
}
SIMS.motion = {
  params: [['type', '動きの種類', 'select', [['pan', 'PAN 左右に振る'], ['wave', 'WAVE 時間差のPAN'], ['fan', 'FAN 開いて閉じる'], ['tilt', 'TILT 前後に振る（長さが変化）'], ['chase', 'CHASE 順番に点灯'], ['pulse', 'PULSE 全体が明滅']]],
    ['count', '光束の本数', 'range', 1, 12, 1, '本'], ['loop', '1往復の時間', 'range', 1, 16, .5, '秒'], ['amp', '振れ幅', 'range', 5, 80, 1, '°'], ['offset', '時間差（WAVE）', 'range', 0, 100, 1, '%'],
    ['curve', '速さの変化', 'select', [['linear', 'リニア（一定の速さ）'], ['ease', 'イージーイーズ（ゆっくり止まる）']]], ['color', '色', 'color']],
  def: { type: 'wave', count: 6, loop: 4, amp: 30, offset: 50, curve: 'ease', color: '#ffd36b' },
  draw(g, s, T) {
    bg(g, '#040508'); const n = Math.max(1, s.count | 0);
    g.fillStyle = '#141820'; g.fillRect(0, 505, W, 35);
    for (let i = 0; i < n; i++) {
      const v = motionValue(s, T, i, n), x = s.type === 'fan' ? 480 : n === 1 ? 480 : 140 + i * 680 / (n - 1);
      let ang = Math.PI, len = 430, alpha = .85;
      if (s.type === 'pan' || s.type === 'wave') ang = Math.PI + rad((v * 2 - 1) * s.amp);
      if (s.type === 'fan') ang = Math.PI + (n === 1 ? 0 : (i / (n - 1) - .5) * 2 * rad(s.amp) * v);
      if (s.type === 'tilt') len = 140 + 330 * v;
      if (s.type === 'chase') { const k = ((T / s.loop * n - i) % n + n) % n; alpha = .08 + .9 * Math.max(0, 1 - k * 1.2); }
      if (s.type === 'pulse') alpha = .1 + .85 * v;
      beam(g, { x, y: 500, ang, len, w0: 7, w1: 46, color: s.color, alpha, soft: .3, fall: .6 });
      fixture(g, x, 500, ang + Math.PI);
    }
    // キーフレームのグラフ
    const gx = 24, gy = 22, gw = 300, gh = 120;
    g.fillStyle = 'rgba(10,12,16,.9)'; g.fillRect(gx - 10, gy - 10, gw + 20, gh + 52); g.strokeStyle = '#414951'; g.strokeRect(gx - 10, gy - 10, gw + 20, gh + 52);
    g.strokeStyle = '#2a3038'; lineP(g, gx, gy + gh, gx + gw, gy + gh);
    g.strokeStyle = '#a9e4cb'; g.lineWidth = 2; g.beginPath();
    for (let k = 0; k <= 100; k++) { const p = k / 100, v = s.curve === 'ease' ? ease(tri(p)) : tri(p); g.lineTo(gx + p * gw, gy + gh - v * gh); }
    g.stroke(); g.lineWidth = 1;
    for (const p of [0, .5, 1]) { const x = gx + p * gw, y = gy + gh - tri(p) * gh; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#ffb35c'; g.fillRect(-5, -5, 10, 10); g.restore(); }
    const p = (T / s.loop) % 1; g.strokeStyle = '#ff5c7a'; lineP(g, gx + p * gw, gy, gx + p * gw, gy + gh);
    text(g, s.type === 'chase' || s.type === 'pulse' ? '値＝不透明度' : s.type === 'tilt' ? '値＝光束の長さ' : '値＝角度', gx, gy + gh + 22, { size: 13, color: '#a9e4cb' });
    text(g, `◆キーフレーム  0秒 → ${(s.loop / 2).toFixed(1)}秒 → ${s.loop}秒`, gx + 98, gy + gh + 22, { size: 13, color: '#ffcf96' });
  }
};

/* ---------- 05 LASER ---------- */
function laserLine(g, x1, y1, x2, y2, c, th, glow, a = 1) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.strokeStyle = rgba(c, .18 * a * glow); g.lineWidth = th * 6; lineP(g, x1, y1, x2, y2);
  g.strokeStyle = rgba(c, .9 * a); g.lineWidth = th; lineP(g, x1, y1, x2, y2);
  g.strokeStyle = rgba('#ffffff', .5 * a); g.lineWidth = Math.max(.6, th * .35); lineP(g, x1, y1, x2, y2); g.restore();
}
SIMS.laser = {
  params: [['type', 'レーザーの種類', 'select', [['scan', 'SCAN 1本が走査'], ['fan', 'FAN 扇状の多数本'], ['tunnel', 'TUNNEL トンネル'], ['wave', 'WAVE 波のライン'], ['cage', 'CAGE 格子のかご']]],
    ['count', '本数', 'range', 1, 32, 1, '本'], ['speed', '1周期の時間', 'range', .5, 8, .5, '秒'], ['trail', '残像の数（エコー）', 'range', 0, 16, 1, ''], ['thick', '線の太さ', 'range', 1, 6, .5, 'px'], ['glow', 'グローの強さ', 'range', 0, 100, 1, '%'], ['color', '色', 'color']],
  def: { type: 'scan', count: 1, speed: 2, trail: 8, thick: 2, glow: 70, color: '#3dff7a' },
  draw(g, s, T) {
    bg(g, '#000'); const n = Math.max(1, s.count | 0), sx = 480, sy = 480, gl = s.glow / 100;
    g.fillStyle = '#1b1f25'; g.fillRect(450, 480, 60, 26); text(g, 'LASER', 480, 498, { align: 'center', size: 11, color: '#7f8a93' });
    const frame = (tt, a) => {
      const p = (tt / s.speed) % 1;
      if (s.type === 'scan') for (let i = 0; i < n; i++) { const x = 480 + Math.sin(p * TAU + i * TAU / n) * 430; laserLine(g, sx, sy, x, 20, s.color, s.thick, gl, a); }
      if (s.type === 'fan') for (let i = 0; i < n; i++) { const f = n === 1 ? 0 : i / (n - 1) - .5, ang = f * rad(120) + Math.sin(p * TAU) * .25; laserLine(g, sx, sy, sx + Math.sin(ang) * 600, sy - Math.cos(ang) * 600, s.color, s.thick, gl, a); }
      if (s.type === 'tunnel') { const cx = 480, cy = 250; for (let i = 0; i < n; i++) { const ang = i * TAU / n + p * TAU; laserLine(g, cx, cy, cx + Math.cos(ang) * 520, cy + Math.sin(ang) * 520, s.color, s.thick, gl, a * .8); }
        g.save(); g.globalCompositeOperation = 'lighter'; for (let r = 1; r <= 4; r++) { const rr = ((r / 4 + p) % 1) * 420 + 20; g.strokeStyle = rgba(s.color, .55 * a * (1 - rr / 460)); g.lineWidth = s.thick; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); } g.restore(); }
      if (s.type === 'wave') for (let i = 0; i < Math.min(n, 8); i++) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(s.color, .85 * a); g.shadowColor = s.color; g.shadowBlur = 14 * gl; g.lineWidth = s.thick; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, 140 + i * 40 + Math.sin(x / 90 + p * TAU + i * .6) * 50); g.stroke(); g.restore(); }
      if (s.type === 'cage') { const k = Math.max(2, Math.round(n / 2)); for (let i = 0; i < k; i++) { const f = i / (k - 1); laserLine(g, sx, sy, 80 + f * 800, 40 + Math.sin(p * TAU) * 30, s.color, s.thick, gl, a * .8); laserLine(g, sx, sy, 80 + f * 800, 260 - Math.sin(p * TAU) * 30, s.color, s.thick, gl, a * .5); } }
    };
    const tr = s.type === 'scan' || s.type === 'fan' ? s.trail : 0;
    for (let k = tr; k >= 1; k--) frame(T - k * .025, .5 * Math.pow(.72, k));
    frame(T, 1);
    text(g, '映像表現のみ：実機レーザーの操作・安全管理はこの教材の範囲外', 20, 30, { size: 13, color: '#8b959e' });
  }
};

/* ---------- 06 GOBO：原版と投影 ---------- */
const _goboPlate = mk(TEX, TEX);
SIMS.gobo = {
  params: [['type', 'ゴボの種類', 'select', OPT.gobo], ['angle', '回転角度', 'range', 0, 360, 1, '°'], ['spin', '8秒間の回転数', 'range', -2, 2, .25, '回'], ['focus', 'ピント（ぼかし）', 'range', 0, 12, .5, ''], ['zoom', '投影の大きさ', 'range', .6, 1.8, .05, ''], ['dimmer', '明るさ', 'range', 0, 100, 1, '%'], ['color', '色', 'color'], ['guide', '解説ラベル', 'toggle']],
  def: { type: 'window', angle: 0, spin: .25, focus: 1.5, zoom: 1.2, dimmer: 95, color: '#ffe3b0', guide: true },
  draw(g, s, T) {
    bg(g, '#05070a'); floorBase(g, false);
    const rot = rad(s.angle) + s.spin * TAU * (T % 8) / 8, cx = .95, cz = 3.1, [px, py] = proj(cx, cz);
    // 光の通り道（うっすら）
    beam(g, { x: 700, y: 40, ang: aim(700, 40, px, py), len: Math.hypot(px - 700, py - 40), w0: 10, w1: 2 * s.zoom * F.f / cz, color: s.color, alpha: .12 * s.dimmer / 100, soft: .4, fall: .2, core: false });
    fixture(g, 700, 40, aim(700, 40, px, py));
    floorTex(g, goboTex(s.type, { rot, blur: s.focus, color: s.color, edge: .12 }), cx, cz, s.zoom, s.dimmer / 100);
    // 左：ゴボ原版
    const ox = 170, oy = 250, R = 125;
    g.fillStyle = 'rgba(8,10,14,.92)'; g.fillRect(20, 60, 300, 400); g.strokeStyle = '#414951'; g.strokeRect(20, 60, 300, 400);
    const pl = goboTex(s.type, { rot, blur: 0, color: '#ffffff', edge: 0, out: _goboPlate });
    g.save(); g.beginPath(); g.arc(ox, oy, R, 0, TAU); g.clip(); g.fillStyle = '#5d636b'; g.fillRect(ox - R, oy - R, 2 * R, 2 * R);
    // 白い所＝穴（光が通る）、黒い所は金属の灰色が残る
    g.globalCompositeOperation = 'lighter'; g.drawImage(pl, ox - R, oy - R, 2 * R, 2 * R); g.restore();
    g.strokeStyle = '#9aa2ab'; g.lineWidth = 8; g.beginPath(); g.arc(ox, oy, R + 4, 0, TAU); g.stroke(); g.lineWidth = 1;
    text(g, 'ゴボ原版（金属の板）', ox, 90, { align: 'center', bold: 1 });
    text(g, '白＝穴（光が通る）', ox, 410, { align: 'center', size: 14 });
    text(g, '灰＝金属（光を遮る）', ox, 434, { align: 'center', size: 14, color: '#aab3bb' });
    if (s.guide) { arrow(g, 330, 250, 470, 330); text(g, '投影すると床に模様が出る', 350, 230, { box: 1, color: '#ffcf96' }); text(g, `ピント ${s.focus <= 1 ? 'くっきり' : s.focus < 5 ? 'やや柔らか' : 'ぼんやり'}`, 940, 30, { align: 'right', box: 1 }); }
  }
};

/* ---------- 07 SPHERE：球面への模様 ---------- */
SIMS.sphere = {
  params: [['pattern', '模様', 'select', OPT.sphere], ['n', '模様の数（周期）', 'range', 2, 24, 1, ''], ['w', '線の太さ（白の割合）', 'range', 10, 90, 1, '%'], ['spin', '8秒間の回転数（Y回転）', 'range', -2, 2, .25, '回'], ['tilt', '軸の傾き（X回転）', 'range', -60, 60, 1, '°'], ['light', '光の方向', 'range', -90, 90, 1, '°'], ['ambient', '影の明るさ（環境光）', 'range', 0, 60, 1, '%'], ['color', '色', 'color'], ['guide', '2:1テクスチャを表示', 'toggle']],
  def: { pattern: 'stripe', n: 8, w: 50, spin: 1, tilt: 15, light: -40, ambient: 15, color: '#ffffff', guide: true },
  draw(g, s, T) {
    bg(g, '#05060a');
    const rot = s.spin * TAU * (T % 8) / 8, o = { pattern: s.pattern, n: s.n, w: s.w / 100, rot, tilt: rad(s.tilt), light: s.light, ambient: s.ambient / 100, color: s.color };
    const cx = s.guide ? 610 : 480, cy = 265, r = 215;
    g.save(); g.translate(cx, cy + r + 8); g.scale(1, .16); const sh = g.createRadialGradient(0, 0, 10, 0, 0, r); sh.addColorStop(0, 'rgba(0,0,0,.9)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
    g.imageSmoothingEnabled = true; g.drawImage(sphereImg(300, o), cx - r, cy - r, 2 * r, 2 * r);
    if (s.guide) {
      const ew = 300, eh = 150, ex = 26, ey = 300;
      g.drawImage(equirectImg(240, 120, { ...o, rot: -rot }), ex, ey, ew, eh); g.strokeStyle = '#a9e4cb'; g.strokeRect(ex, ey, ew, eh);
      text(g, '① AEで作る平面テクスチャ（横2：縦1）', ex, ey - 12, { size: 14, bold: 1 });
      text(g, '左端と右端がつながる', ex, ey + eh + 22, { size: 13, color: '#a9e4cb' });
      arrow(g, ex + ew + 8, ey + 60, cx - r - 12, cy + 20);
      text(g, '② CC Sphere で巻き付ける', ex + ew - 20, ey - 60, { box: 1, color: '#ffcf96' });
      text(g, '上下の端（極）は模様が集まる', cx, 30, { align: 'center', box: 1 });
    }
  }
};

/* ---------- 08 FLOOR：床面の空間構成 ---------- */
function floorLayout(type, n) {
  const pts = [];
  if (type === 'center') pts.push([0, 3.4]);
  if (type === 'line') for (let i = 0; i < n; i++) pts.push([n === 1 ? 0 : -2.4 + i * 4.8 / (n - 1), 3.4]);
  if (type === 'circle') for (let i = 0; i < n; i++) { const a = i * TAU / n; pts.push([Math.sin(a) * 1.9, 3.6 + Math.cos(a) * 1.4]); }
  if (type === 'grid') { const k = Math.max(2, Math.round(Math.sqrt(n))); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) pts.push([-1.8 + j * 3.6 / (k - 1), 2.4 + i * 2.6 / (k - 1)]); }
  if (type === 'diagonal') for (let i = 0; i < n; i++) { const f = n === 1 ? .5 : i / (n - 1); pts.push([-2.4 + f * 4.8, 2.1 + f * 3.4]); }
  if (type === 'path') for (let i = 0; i < n; i++) { const r = Math.floor(i / 2), m = Math.ceil(n / 2); pts.push([i % 2 ? .9 : -.9, 2 + r * 4.2 / Math.max(1, m - 1)]); }
  return pts;
}
const _poolA = mk(TEX, TEX), _poolB = mk(TEX, TEX);
SIMS.floor = {
  params: [['layout', '並べ方（平面図）', 'select', [['center', 'CENTER 中央に1つ'], ['line', 'LINE 横一列'], ['circle', 'CIRCLE 円形'], ['grid', 'GRID 格子'], ['diagonal', 'DIAGONAL 対角線'], ['path', 'PATH 奥へ続く道']]],
    ['count', '光だまりの数', 'range', 1, 12, 1, ''], ['size', '光だまりの大きさ', 'range', .3, 1.6, .05, ''], ['soft', 'ふちの柔らかさ', 'range', 0, 100, 1, '%'], ['motion', '動き', 'select', [['none', 'なし'], ['chase', '順番に点灯'], ['breath', 'ゆっくり明滅']]],
    ['loop', '1周期の時間', 'range', 1, 16, .5, '秒'], ['color', '色 A', 'color'], ['color2', '色 B（交互）', 'color'], ['guide', '平面図を表示', 'toggle']],
  def: { layout: 'grid', count: 9, size: .6, soft: 45, motion: 'chase', loop: 4, color: '#7fd8ff', color2: '#ff7ab8', guide: true },
  draw(g, s, T) {
    bg(g, '#040609'); floorBase(g, true);
    const pts = floorLayout(s.layout, Math.max(1, s.count | 0)), n = pts.length;
    const tA = goboTex('none', { color: s.color, edge: s.soft / 100 * .8, out: _poolA }), tB = goboTex('none', { color: s.color2, edge: s.soft / 100 * .8, out: _poolB });
    const lev = i => s.motion === 'chase' ? .12 + .88 * Math.max(0, 1 - (((T / s.loop * n - i) % n + n) % n) * .9) : s.motion === 'breath' ? .25 + .75 * ease(tri(T / s.loop + i / n * .5)) : 1;
    [...pts.map((p, i) => [p, i])].sort((a, b) => b[0][1] - a[0][1]).forEach(([p, i]) => floorTex(g, i % 2 ? tB : tA, p[0], p[1], s.size, lev(i)));
    if (s.guide) {
      const mx = 730, my = 16, mw = 214, mh = 170;
      g.fillStyle = 'rgba(8,10,14,.92)'; g.fillRect(mx, my, mw, mh); g.strokeStyle = '#414951'; g.strokeRect(mx, my, mw, mh);
      text(g, '平面図（真上から見た図）', mx + 10, my + 22, { size: 13, bold: 1 });
      const toM = (X, Z) => [mx + mw / 2 + X * 34, my + mh - 26 - (Z - 1.5) * 24];
      pts.forEach((p, i) => { const [x, y] = toM(p[0], p[1]); dot(g, x, y, Math.max(3, s.size * 10), rgba(i % 2 ? s.color2 : s.color, .3 + .7 * lev(i))); });
      text(g, '▼ 客席（カメラ）', mx + mw / 2, my + mh - 6, { align: 'center', size: 12, color: '#a9e4cb' });
      text(g, '奥', mx + 12, my + 44, { size: 12, color: '#8b959e' }); text(g, '手前', mx + 12, my + mh - 30, { size: 12, color: '#8b959e' });
      text(g, '奥ほど小さく・上に見える（遠近）', 20, 30, { box: 1 });
    }
  }
};

/* ---------- 09 BPM：拍とループ ---------- */
SIMS.bpm = {
  params: [['bpm', 'BPM（1分間の拍数）', 'range', 60, 180, 1, ''], ['bars', '小節数（4/4拍子）', 'range', 1, 8, 1, '小節'], ['div', '切り替えのタイミング', 'select', [['1', '1拍ごと'], ['2', '半拍ごと（8分音符）'], ['4', '1小節ごと']]], ['fx', '演出', 'select', [['flash', 'FLASH 拍で全体が光る'], ['chase', 'CHASE 拍で隣へ移る'], ['step', 'STEP 拍で45°ずつ回る']]], ['fps', 'フレームレート', 'select', [['24', '24fps'], ['30', '30fps'], ['60', '60fps']]], ['color', '色', 'color']],
  def: { bpm: 120, bars: 4, div: '1', fx: 'chase', fps: '30', color: '#ffffff' },
  draw(g, s, T) {
    bg(g, '#06080b');
    const spb = 60 / s.bpm, loop = spb * 4 * s.bars, tl = T % loop, beatF = tl / spb, d = Number(s.div);
    const unit = d === 4 ? 4 : 1 / d, step = Math.floor(beatF / unit), frac = (beatF / unit) % 1, fl = Math.pow(1 - frac, 3);
    // ランプ8灯
    for (let i = 0; i < 8; i++) {
      const x = 120 + i * 103, y = 120; let a = .08;
      if (s.fx === 'flash') a = .08 + .92 * fl;
      if (s.fx === 'chase') a = step % 8 === i ? .3 + .7 * fl : .08;
      if (s.fx !== 'step') { const gr = g.createRadialGradient(x, y, 2, x, y, 48); gr.addColorStop(0, rgba(s.color, a)); gr.addColorStop(1, rgba(s.color, 0)); g.fillStyle = gr; g.fillRect(x - 50, y - 50, 100, 100); g.strokeStyle = '#3a4149'; g.strokeRect(x - 24, y - 24, 48, 48); }
    }
    if (s.fx === 'step') { g.save(); g.translate(480, 125); g.rotate(rad(step * 45)); g.strokeStyle = s.color; g.lineWidth = 5; for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); lineP(g, 0, -20, 0, -95); } g.restore(); text(g, `${step * 45 % 360}°`, 640, 130, { size: 22 }); }
    const bar = Math.floor(beatF / 4) + 1, bt = Math.floor(beatF % 4) + 1;
    text(g, `${bar} 小節目　${bt} 拍目`, 480, 250, { align: 'center', size: 30, bold: 1 });
    // タイムライン
    const x0 = 60, x1 = 900, y0 = 330, tw = x1 - x0, beats = 4 * s.bars;
    g.fillStyle = '#12161c'; g.fillRect(x0, y0, tw, 110);
    for (let b = 0; b <= beats; b++) { const x = x0 + b / beats * tw; g.strokeStyle = b % 4 === 0 ? '#a9e4cb' : '#3a4149'; g.lineWidth = b % 4 === 0 ? 2 : 1; lineP(g, x, y0, x, y0 + 110); if (b % 4 === 0 && b < beats) text(g, `${b / 4 + 1}小節`, x + 6, y0 + 18, { size: 12, color: '#a9e4cb' }); }
    for (let k = 0; k < beats / unit; k++) { const x = x0 + k * unit / beats * tw; g.save(); g.translate(x, y0 + 70); g.rotate(Math.PI / 4); g.fillStyle = '#ffb35c'; g.fillRect(-5, -5, 10, 10); g.restore(); }
    g.lineWidth = 1; const ph = x0 + tl / loop * tw; g.strokeStyle = '#ff5c7a'; g.lineWidth = 2; lineP(g, ph, y0 - 6, ph, y0 + 116); g.lineWidth = 1;
    const fps = Number(s.fps);
    text(g, `1拍 = 60 ÷ ${s.bpm} = ${spb.toFixed(3)}秒（${(spb * fps).toFixed(1)}フレーム）`, x0, y0 + 145, { size: 15 });
    text(g, `ループ = ${loop.toFixed(3)}秒 = ${(loop * fps).toFixed(1)}フレーム`, x0, y0 + 172, { size: 15, color: '#a9e4cb' });
    text(g, '◆＝キーフレームを打つ位置', x1, y0 + 145, { size: 13, align: 'right', color: '#ffcf96' });
  }
};

/* ---------- 10 STAGE：球体＋床＋光束 ---------- */
const _stFloor = mk(TEX, TEX);
function drawStage(g, s, T) {
  bg(g, '#030407'); floorBase(g, false);
  const p = (T % s.loop) / s.loop, mv = s.motion;
  const rot = mv === 'still' ? 0 : p * TAU, sweep = mv === 'sweep' ? Math.sin(p * TAU) * .35 : 0, pulse = mv === 'pulse' ? .35 + .65 * tri(p * 2) : 1;
  if (s.floor !== 'off') floorTex(g, goboTex(s.floor, { rot: rot * .5, blur: 1, color: s.color, edge: .15, out: _stFloor }), 0, 2.3, 1.25, s.floorL / 100);
  const beams = s.beam === 'off' ? [] : beamLayout({ type: s.beam, count: s.count, angle: 3, spread: 80, color: s.color2 }, 0, sweep).map(b => ({ ...b, y: 20 }));
  const back = beams.filter((b, i) => i % 2 === 0), front = beams.filter((b, i) => i % 2 === 1);
  const al = s.beamL / 100 * pulse;
  back.forEach(b => beam(g, { ...b, alpha: al * .8, soft: .25, fall: .7 }));
  // 接地影
  const [, fy] = proj(0, 2.3); const cx = 480, r = 112, cy = fy - r + 8;
  g.save(); g.translate(cx, fy - 2); g.scale(1, .2); const sh = g.createRadialGradient(0, 0, 8, 0, 0, r * 1.3); sh.addColorStop(0, 'rgba(0,0,0,.95)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.restore();
  if (s.sphere !== 'off') { g.globalAlpha = 1; const img = sphereImg(220, { pattern: s.sphere, n: 8, w: .45, rot, tilt: .25, light: -35, ambient: .12, color: s.color }); g.save(); g.globalAlpha = Math.max(.15, s.sphereL / 100); g.drawImage(img, cx - r, cy - r, 2 * r, 2 * r); g.restore(); }
  front.forEach(b => beam(g, { ...b, alpha: al * .7, soft: .25, fall: .7 }));
  if (s.guide) {
    text(g, '1 手前の光束', 20, 30, { box: 1, size: 13 }); text(g, '2 球体', 20, 56, { box: 1, size: 13 }); text(g, '3 接地影', 20, 82, { box: 1, size: 13 });
    text(g, '4 奥の光束', 20, 108, { box: 1, size: 13 }); text(g, '5 床面', 20, 134, { box: 1, size: 13 }); text(g, '6 背景（黒）', 20, 160, { box: 1, size: 13 });
  }
}
SIMS.stage = {
  params: [['sphere', '球体の模様', 'select', [['off', '球体なし'], ...OPT.sphere]], ['floor', '床面のゴボ', 'select', [['off', '床なし'], ...OPT.gobo]], ['beam', '光束', 'select', [['off', '光束なし'], ['fan', 'FAN 扇'], ['parallel', 'PARALLEL 平行'], ['cross', 'CROSS 交差'], ['focus', 'FOCUS 集中']]], ['count', '光束の本数', 'range', 2, 12, 1, '本'],
    ['sphereL', '球体の明るさ', 'range', 0, 100, 1, '%'], ['floorL', '床の明るさ', 'range', 0, 100, 1, '%'], ['beamL', '光束の明るさ', 'range', 0, 100, 1, '%'],
    ['motion', '動き', 'select', [['rotate', 'ROTATE 回転'], ['sweep', 'SWEEP 光束が往復'], ['pulse', 'PULSE 光束が明滅'], ['still', 'STILL 静止']]], ['loop', 'ループの長さ', 'range', 2, 16, 1, '秒'], ['color', '球体・床の色', 'color'], ['color2', '光束の色', 'color'], ['guide', 'レイヤー順を表示', 'toggle']],
  def: { sphere: 'stripe', floor: 'ring', beam: 'fan', count: 7, sphereL: 90, floorL: 70, beamL: 70, motion: 'rotate', loop: 8, color: '#9fe8ff', color2: '#ffffff', guide: true },
  draw: drawStage
};

/* ---------- 11・12 発表用プリセット（キー1〜8） ---------- */
const CUES = [
  { k: '1', name: 'INTRO 静かな光', set: { sphere: 'solid', floor: 'none', beam: 'off', sphereL: 35, floorL: 35, beamL: 0, motion: 'still', color: '#ffffff' } },
  { k: '2', name: 'STRIPE 回転', set: { sphere: 'stripe', floor: 'off', beam: 'off', sphereL: 90, motion: 'rotate', color: '#9fe8ff' } },
  { k: '3', name: 'FAN 展開', set: { sphere: 'stripe', floor: 'ring', beam: 'fan', count: 7, beamL: 75, floorL: 60, motion: 'sweep', color: '#9fe8ff', color2: '#ffffff' } },
  { k: '4', name: 'GRID 建築的', set: { sphere: 'grid', floor: 'grid', beam: 'parallel', count: 8, motion: 'pulse', color: '#ffffff', color2: '#ffffff' } },
  { k: '5', name: 'CROSS 緊張', set: { sphere: 'wave', floor: 'radial', beam: 'cross', count: 8, motion: 'sweep', color: '#ff546d', color2: '#ff9aa9' } },
  { k: '6', name: 'FOCUS 集中', set: { sphere: 'ring', floor: 'window', beam: 'focus', count: 9, motion: 'still', color: '#68ff95', color2: '#c9ffd8' } },
  { k: '7', name: 'PEAK 全開', set: { sphere: 'checker', floor: 'caustics', beam: 'fan', count: 12, beamL: 95, floorL: 90, motion: 'pulse', color: '#b47bff', color2: '#ffbc45' } },
  { k: '8', name: 'OUTRO 余韻', set: { sphere: 'dots', floor: 'foliage', beam: 'off', sphereL: 50, floorL: 45, motion: 'rotate', loop: 16, color: '#ffbc45' } }
];
SIMS.resolume = { params: [], def: { ...SIMS.stage.def, guide: false, ...CUES[0].set }, draw: drawStage, keypad: true };
SIMS.show = { params: [], def: { ...SIMS.stage.def, guide: false, ...CUES[2].set }, draw: drawStage, keypad: true };
