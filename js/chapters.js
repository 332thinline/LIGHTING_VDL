'use strict';
/* =========================================================
   教材本文 — 12章
   各章：知識 → 種類（図鑑）→ 仕組み → シミュレーター → AE手順 → 設定値 → 動き → 実習
   ========================================================= */

/* 工程図（AE手順の小さな絵）を描く道具 */
const simImg = (id, set = {}, t = 1.2, note) => g => { SIMS[id].draw(g, { ...SIMS[id].def, guide: false, ...set }, t); if (note) text(g, note, 24, 510, { size: 34, box: 1, color: '#ffcf96' }); };
const blank = (msg, sub) => g => { bg(g, '#0b0d11'); g.strokeStyle = '#a9e4cb'; g.setLineDash([12, 10]); g.lineWidth = 3; g.strokeRect(80, 60, 800, 420); g.setLineDash([]); g.lineWidth = 1; text(g, msg, 480, 260, { align: 'center', size: 46, bold: 1 }); if (sub) text(g, sub, 480, 330, { align: 'center', size: 32, color: '#a9e4cb' }); };
const ann = (fn, msg) => g => { fn(g); text(g, msg, 24, 510, { size: 34, box: 1, color: '#ffcf96' }); };
function outlineBeam(g, filled, blurred, glow, copies = 1, arrowOn = false) {
  bg(g, '#030406');
  for (let i = 0; i < copies; i++) {
    const a = copies === 1 ? 0 : rad(-45 + i * 90 / (copies - 1));
    if (!filled) { g.save(); g.translate(480, 50); g.rotate(a); g.strokeStyle = '#ffb35c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(40, 440); g.lineTo(-40, 440); g.closePath(); g.stroke(); [[-6, 0], [6, 0], [40, 440], [-40, 440]].forEach(p => dot(g, p[0], p[1], 7, '#ffb35c')); g.restore(); }
    else beam(g, { x: 480, y: 50, ang: a, len: 440, w0: 12, w1: 80, color: '#ffffff', alpha: glow ? 1 : .8, soft: blurred ? .45 : 0, fall: .8, core: glow });
  }
  if (arrowOn) { g.save(); g.strokeStyle = '#ffb35c'; g.lineWidth = 4; g.beginPath(); g.arc(480, 50, 300, rad(60), rad(120)); g.stroke(); g.restore(); arrow(g, 340, 310, 320, 290, '#ffb35c', 4); }
}

const CHAPTERS = [
/* ---------------------------------------------------- 01 */
{ id: 'intro', code: 'INTRO', title: '光と映像の基礎',
  lead: '舞台の照明は「光源」「光束」「照射面」の3つに分けて考えます。この講座では、この3つをAfter Effects（AE）で映像として描きます。',
  goal: '1台の照明が床を照らす場面', target: { haze: 60 },
  know: { q: '光の3つの要素とは？', diagram: 'intro',
    terms: [['光源（SOURCE）', '光が出る場所。照明器具の位置と向きで、光がどこへ向かうかが決まる。'], ['光束（BEAM）', '光源から照射面までの光の通り道。空気中のスモークやヘイズ（細かい煙）の粒に光が当たって、初めて目に見える。→ 03章'], ['照射面（SURFACE）', '光が当たった床・壁・物。照射面に模様を出すのがゴボ。→ 06章'], ['ヘイズ（HAZE）', '光束を見せるための薄い煙。濃いほど光束がはっきり見える。']],
    field: '照明家は「どこから」「どんな形の光を」「どこに当てるか」を決めています。光束を見せたいときはヘイズを焚き、床に模様を出したいときはゴボを入れます。',
    ae: 'AEは光を計算しません。光束も床の明かりも、それぞれ別のシェイプレイヤーとして「見えている形」を描きます。だから3つを分けて考えることが大切です。' },
  atlas: { title: '照明の見え方を比べる', items: [
    { name: 'ヘイズなし', desc: '床の明かりだけが見える', effect: '空間は暗く、照射面が主役', set: { haze: 0 } },
    { name: 'ヘイズ少し', desc: '光束がうっすら見える', effect: '空気感・奥行き', set: { haze: 30 } },
    { name: 'ヘイズ多め', desc: '光束がはっきり見える', effect: 'ライブ・コンサートの迫力', set: { haze: 100 } },
    { name: '狭いビーム角', desc: '細く鋭い光', effect: '一点を強調', set: { angle: 6, haze: 70 } },
    { name: '広いビーム角', desc: '広く柔らかい光', effect: '全体を包む', set: { angle: 42, haze: 50 } },
    { name: '色を変える', desc: '同じ形で色だけ変更', effect: '雰囲気・感情', set: { color: '#ff6a8a', haze: 60 } }] },
  structure: { title: '照明用語とAEでの作り方の対応', rows: [['光源', '小さな円 ＋ グロー', '楕円形ツール・エフェクト > スタイライズ > グロー'], ['光束', '台形のシェイプ ＋ グラデーション', 'ペンツール・グラデーションの塗り'], ['照射面の明かり', 'つぶした楕円 ＋ ぼかし', '楕円形ツール・ブラー（ガウス）'], ['ヘイズの濃さ', '光束レイヤーの不透明度', 'トランスフォーム > 不透明度'], ['光の色', '塗りの色', 'シェイプ > 塗り > カラー'], ['光の重なり', '描画モード「加算」', 'タイムラインの「モード」列']] },
  steps: [
    { t: 'コンポジションを作る', ae: 'コンポジション > 新規コンポジション', d: '幅1920・高さ1080・30fps・デュレーション8秒。レイヤー > 新規 > 平面 で黒い背景を作る。', img: blank('1920 × 1080', '30fps ／ 8秒 ／ 黒背景') },
    { t: '床の明かりを描く', ae: '楕円形ツール → エフェクト > ブラー＆シャープ > ブラー（ガウス）', d: '何も選択せずに楕円形ツールで横長の楕円（約520×140）を描く。塗り＝白、線＝なし。ブラー30。', img: g => { bg(g, '#04060a'); floorBase(g, true); floorTex(g, goboTex('none', { color: '#a7e8ff', edge: .35 }), .35, 3, .9, .9); } },
    { t: '光源を描く', ae: '楕円形ツール ＋ エフェクト > スタイライズ > グロー', d: '小さな円（40×40）を光源の位置に置く。グロー半径40、強度1.0。', img: g => { bg(g, '#04060a'); floorBase(g, true); floorTex(g, goboTex('none', { color: '#a7e8ff', edge: .35 }), .35, 3, .9, .9); beam(g, { x: 330, y: 78, ang: 0, len: 1, w0: 20, w1: 20, alpha: 1, color: '#a7e8ff' }); fixture(g, 330, 78, aim(330, 78, 600, 420)); } },
    { t: '光束の形を描く', ae: 'ペンツール（G）で4つの点をクリックして閉じる', d: '光源の左右2点と、床の楕円の左右端2点を結ぶ台形を描く。最初は線だけで形を確認。', img: g => { bg(g, '#04060a'); floorBase(g, true); floorTex(g, goboTex('none', { color: '#a7e8ff', edge: .35 }), .35, 3, .9, .9); g.strokeStyle = '#ffb35c'; g.lineWidth = 4; g.beginPath(); g.moveTo(325, 74); g.lineTo(340, 82); g.lineTo(700, 430); g.lineTo(470, 440); g.closePath(); g.stroke(); fixture(g, 330, 78, aim(330, 78, 600, 420)); } },
    { t: 'グラデーションで光らせる', ae: 'シェイプ > 塗り → グラデーションの塗り（線形）', d: '光源側を不透明度100%、床側を20%にする。描画モードを「加算」に。', img: simImg('intro', { haze: 100 }) },
    { t: 'ヘイズの濃さを決める', ae: 'トランスフォーム > 不透明度', d: '光束レイヤーだけ不透明度を下げる。0%＝ヘイズなし、60%前後が見やすい。', img: simImg('intro', { haze: 25 }, 1.2, '不透明度 25%') }],
  tree: `コンポジション「01_INTRO」1920×1080 30fps 8秒
├ 1 光源        シェイプ（楕円）＋ グロー
├ 2 光束        シェイプ（台形）＋ グラデーションの塗り　モード：加算
├ 3 床の明かり  シェイプ（楕円）＋ ブラー（ガウス）　モード：加算
└ 4 背景        平面（黒）`,
  values: s => [['コンポジション', 'Composition', 'コンポジション設定', '1920×1080 / 30fps / 8秒'], ['光束の不透明度', 'Opacity', '光束 > トランスフォーム', `${s.haze}%（ヘイズの濃さ）`], ['光束の先端の幅', 'Path', '光束 > パス', `約 ${Math.round(2 * Math.tan(rad(s.angle / 2)) * 900)} px（ビーム角 ${s.angle}°）`], ['グラデーション不透明度', 'Gradient Fill', '光束 > グラデーションの塗り', '光源側 100% → 床側 20%'], ['床の明かりの明るさ', 'Opacity', '床の明かり > トランスフォーム', `${s.dimmer}%`], ['ブラー（床）', 'Gaussian Blur', 'エフェクト > ブラー（ガウス）', '30'], ['グロー（光源）', 'Glow', 'エフェクト > グロー', '半径 40 / 強度 1.0'], ['色', 'Fill Color', '塗り > カラー', s.color], ['描画モード', 'Blending Mode', 'タイムライン「モード」', '加算（Add）']],
  keys: s => [['0秒', '光束 > 不透明度', '0%', 'フェードイン開始'], ['1秒', '光束 > 不透明度', `${s.haze}%`, 'イージーイーズ（F9）'], ['0秒', '床の明かり > 不透明度', '0%', ''], ['1秒', '床の明かり > 不透明度', `${s.dimmer}%`, '光束と同時に点灯']],
  practice: { title: '「1台の照明が床を照らす」場面を作る', spec: ['光源・光束・床の明かりを別々のレイヤーで作る', 'ヘイズ0%（光束を非表示）と60%の2種類を書き出す', '0〜1秒でフェードインさせる'], deliver: '01_intro_haze0.mp4 ／ 01_intro_haze60.mp4（H.264・8秒）', check: ['光束の先端と床の明かりの幅がそろっている', '光束が光源側ほど明るい', '描画モードが加算になっている', '2本を並べて見比べ、違いを一言で説明できる'] } },

/* ---------------------------------------------------- 02 */
{ id: 'geometric', code: 'GEOMETRIC', title: '幾何学模様',
  lead: '1つの図形を、決まったルールで何度も複製すると幾何学模様になります。ゴボの模様、LEDの並び、ムービングライトの配置も、すべてこの考え方でできています。',
  goal: '12回対称の放射模様', target: { mode: 'radial', shape: 'petal', copies: 12, offset: 60, size: 160, guide: false },
  know: { q: '幾何学模様とは？', diagram: 'geometric',
    terms: [['元の図形', '最初に1つだけ描く図形。線・円・四角・三角など。'], ['複製のルール', '回転して並べる（放射）、横にずらす（直線）、格子に並べる、拡大しながら重ねる（同心）。'], ['反復数（コピー数）', '何個並べるか。多いほど細かく、少ないほど力強い。'], ['対称', '回転して同じ形に戻る性質。12個なら30°ごとに同じ形＝12回対称。'], ['余白', '図形どうしのすき間。余白が少なすぎると投影したときに模様がつぶれる。']],
    field: 'ゴボの模様や、照明器具を等間隔に吊る配置は、反復と対称でできています。規則的な模様は「整理された・機械的な」印象を与えます。',
    ae: 'AEでは「リピーター」を使います。元の図形を1つ描き、リピーターにコピー数と回転を入力するだけで模様ができます。' },
  atlas: { title: '幾何学模様の図鑑', items: [
    { name: '放射ライン', desc: '線を中心から放射状に', effect: '光の広がり・集中', set: { mode: 'radial', shape: 'line', copies: 24, offset: 40, size: 200, stroke: 3, fill: false } },
    { name: '花', desc: '細い楕円を回転複製', effect: 'やわらかさ・華やかさ', set: { mode: 'radial', shape: 'petal', copies: 12, offset: 50, size: 170, fill: false } },
    { name: '多角形リング', desc: '四角を円形に並べる', effect: '機械的・リズム', set: { mode: 'radial', shape: 'square', copies: 10, offset: 120, size: 70, fill: false } },
    { name: '同心円', desc: '拡大しながら重ねる', effect: '中心への視線誘導', set: { mode: 'scale', shape: 'circle', copies: 10, offset: 0, size: 200, fill: false } },
    { name: 'らせん', desc: '拡大＋少しずつ回転', effect: '吸い込まれる動き', set: { mode: 'scale', shape: 'square', copies: 14, offset: 60, size: 220, fill: false } },
    { name: '直線リピート', desc: '横に等間隔で並べる', effect: '整列・行進', set: { mode: 'linear', shape: 'line', copies: 14, offset: 40, size: 260, stroke: 6 } },
    { name: '格子', desc: '縦横に並べる', effect: '建築的・規則性', set: { mode: 'grid', shape: 'square', copies: 24, size: 70, fill: true } },
    { name: '星の輪', desc: '星を円形に並べる', effect: 'ポップ・祝祭', set: { mode: 'radial', shape: 'star', copies: 8, offset: 140, size: 90, fill: true } }] },
  structure: { title: '複製のルールとリピーターの設定', rows: [['回転して複製（放射）', 'リピーター > 回転 = 360 ÷ コピー数', '元の図形を中心から離して置く'], ['横にずらして複製', 'リピーター > 位置 = (間隔, 0)', '回転は 0°'], ['格子に並べる', 'リピーターを2つ重ねる（1つ目：横、2つ目：縦）', '位置 (間隔,0) と (0,間隔)'], ['拡大して複製（同心）', 'リピーター > スケール = 115%', '位置 0,0・図形は中心に置く'], ['らせん', 'スケール115% ＋ 回転 10°', '同心円に回転を足す']] },
  steps: [
    { t: 'シェイプレイヤーを作る', ae: 'レイヤー > 新規 > シェイプレイヤー', d: '何も選択していない状態で作ると、空のシェイプレイヤーができる。', img: blank('シェイプレイヤー 1', '（中身はまだ空）') },
    { t: '元の図形を1つ描く', ae: 'コンテンツ右の「追加」> 楕円形', d: '楕円形パスのサイズ 40×160。「追加」> 線 で線幅4、塗りは削除。', img: simImg('geometric', { copies: 1, offset: 0, guide: true, spin: 0 }) },
    { t: '中心から離す', ae: '楕円形パス 1 > 位置', d: '位置を (0, −140) にする。レイヤーのアンカーポイントが回転の中心になる。', img: simImg('geometric', { copies: 1, offset: 60, guide: true, spin: 0 }, 1.2, '位置 0, −140') },
    { t: 'リピーターを追加', ae: 'コンテンツ右の「追加」> リピーター', d: 'コピー数を12。最初は横に並ぶので驚かなくてよい。', img: simImg('geometric', { mode: 'linear', copies: 6, guide: true, spin: 0, offset: 0 }, 0, '最初は横に並ぶ') },
    { t: '回転で円形に並べる', ae: 'リピーター 1 > トランスフォーム：リピーター', d: '位置を (0, 0)、回転を 30°（360÷12）にする。これで12回対称になる。', img: simImg('geometric', { guide: true, spin: 0 }) },
    { t: '回転アニメーション', ae: 'トランスフォーム > 回転 にキーフレーム', d: '0秒 0°、8秒 90°。90°ごとに同じ形なので、ループしても継ぎ目が見えない。', img: simImg('geometric', { guide: false }, 3, '0秒 0° → 8秒 90°') }],
  tree: `シェイプレイヤー 1
└ コンテンツ
   ├ 楕円形 1
   │  ├ 楕円形パス 1　サイズ 40,160／位置 0,−140
   │  └ 線 1　線幅 4
   └ リピーター 1　コピー数 12
      └ トランスフォーム：リピーター　位置 0,0／回転 30°`,
  values: s => { const n = Math.max(1, s.copies | 0); const r = s.mode === 'radial' ? (360 / n).toFixed(2) + '°' : s.mode === 'scale' ? (s.offset / 8).toFixed(1) + '°' : '0°';
    return [['元の図形', 'Shape', 'コンテンツ > 追加', { line: 'パス（線）', circle: '楕円形', square: '長方形', triangle: '多角形（頂点3）', petal: '楕円形（細長）', star: 'スター（頂点5）' }[s.shape]], ['図形のサイズ', 'Size', '○○パス 1 > サイズ', `${s.size} px`], ['線幅', 'Stroke Width', '線 1 > 線幅', `${s.stroke} px`], ['塗り', 'Fill', '塗り 1', s.fill ? 'あり' : 'なし（削除）'], ['図形の位置', 'Position', '○○パス 1 > 位置', s.mode === 'radial' ? `0, −${s.offset + Math.round(s.size / 2)}` : '0, 0'], ['コピー数', 'Copies', 'リピーター 1', `${n}`], ['リピーター位置', 'Position', 'トランスフォーム：リピーター', s.mode === 'linear' ? `${Math.round(Math.min(860 / n, s.size * 1.2 + 10) * 2)}, 0` : '0, 0'], ['リピーター回転', 'Rotation', 'トランスフォーム：リピーター', r], ['リピータースケール', 'Scale', 'トランスフォーム：リピーター', s.mode === 'scale' ? '115%' : '100%'], ['色', 'Color', '線 1 > カラー', s.color]]; },
  keys: s => [['0秒', 'トランスフォーム > 回転', '0°', 'リニア'], ['8秒', 'トランスフォーム > 回転', `${(s.spin * 360).toFixed(0)}°`, 'リニア（等速で回る）']],
  expr: { title: '回転を無限に続けたいとき（回転プロパティにエクスプレッション）', code: '// 8秒で90°回り続ける\ntime * 90 / 8' },
  jsx: true,
  practice: { title: '12回対称の放射模様を作る', spec: ['元の図形は1つだけ。リピーターで12個に増やす', '線幅や距離を変えて3パターン作り、一番きれいなものを選ぶ', '8秒で90°回転するループにする'], deliver: '02_geometric.mp4（8秒ループ）＋ 比較した3パターンのスクリーンショット', check: ['リピーター回転が 360÷コピー数 になっている', 'ループの最初と最後で形がそろう', '模様どうしが重なりすぎていない', '選んだ理由を説明できる'] } },

/* ---------------------------------------------------- 03 */
{ id: 'beam', code: 'BEAM', title: '光束のデザイン',
  lead: 'BEAM（ビーム）とは、照明器具から一定の方向に放たれる「光の束」のことです。ヘイズの中で光の通り道が見えると、光の形そのものが演出になります。',
  goal: '90°に広がる7本のFAN BEAM', target: { type: 'fan', count: 7, angle: 4, spread: 90, guide: false },
  know: { q: 'BEAMとは？', diagram: 'beam',
    terms: [['ビーム角', '1本の光がどれだけ広がるか。小さいと細く鋭い光、大きいと広く柔らかい光。'], ['芯（コア）', '光束の中心の一番明るい部分。'], ['エッジ', '光束のふち。くっきりしているか、ぼやけているか。'], ['減衰', '光源から離れるほど暗くなること。先端が消えていくと自然に見える。'], ['展開角', '複数の光束をまとめて見たときの開き具合（FANなど）。']],
    field: 'ムービングライトのビーム、スポットライト、ウォッシュライトなど、器具によってビーム角が違います。ライブでは、ヘイズの中で細いビームを何本も動かして空間を作ります。',
    ae: 'AEでは光束を「台形のシェイプ」で描きます。グラデーションで減衰、ブラーでエッジ、グローで光の強さ、リピーターで本数を作ります。' },
  atlas: { title: '光束の図鑑（8種類）', items: [
    { name: 'PENCIL', desc: '細く鋭い光束', effect: '緊張感・精密さ', set: { type: 'pencil', angle: 1, soft: 10 } },
    { name: 'CONE', desc: '円錐状の光束', effect: '注目・強調', set: { type: 'cone', angle: 16, soft: 30 } },
    { name: 'WASH', desc: '広く柔らかい光', effect: '空間全体の雰囲気', set: { type: 'wash', angle: 45, soft: 90 } },
    { name: 'FAN', desc: '扇状に広がる光束', effect: '開放感・広がり', set: { type: 'fan', count: 7, angle: 4, spread: 90 } },
    { name: 'PARALLEL', desc: '平行に並ぶ光束', effect: '規則性・リズム', set: { type: 'parallel', count: 8, angle: 3 } },
    { name: 'CROSS', desc: '交差する光束', effect: '複雑さ・奥行き', set: { type: 'cross', count: 8, angle: 3, spread: 80 } },
    { name: 'FOCUS', desc: '一点に集中する光束', effect: '視線誘導', set: { type: 'focus', count: 9, angle: 2 } },
    { name: 'SHEET', desc: '面状に広がる光', effect: '空間の分割', set: { type: 'sheet', spread: 70, soft: 0 } }] },
  structure: { title: '光束の5つの要素とAEの対応', rows: [['光源', 'アンカーポイントを光源に置く', 'パン ビハインドツール（Y）で移動'], ['ビーム角', '台形の先端の幅', 'パスの頂点を左右に広げる'], ['芯', '細い光束をもう1本重ねる', '同じ形を複製して幅を1/3に'], ['エッジ', 'ブラー（ガウス）', 'エッジの柔らかさ＝ブラーの量'], ['減衰', 'グラデーションの塗りの不透明度', '光源側100% → 先端0%'], ['ヘイズ', 'レイヤーの不透明度', '濃い＝不透明度を上げる']] },
  steps: [
    { t: '台形の閉じたパスを描く', ae: 'ペンツール（G）', d: '光源側は幅12px、先端は幅80px、長さ880px（1080の画面で上から下へ）。最後に始点をクリックして閉じる。', img: g => outlineBeam(g, false) },
    { t: 'グラデーションを設定', ae: '塗り → グラデーションの塗り（線形）', d: '色は白。グラデーションエディターで不透明度を光源側100%、先端0%。開始点を光源、終了点を先端に。', img: g => outlineBeam(g, true, false, false) },
    { t: 'エッジをぼかす', ae: 'エフェクト > ブラー＆シャープ > ブラー（ガウス）', d: 'ブラー12。ふちが柔らかくなり、光らしくなる。', img: g => outlineBeam(g, true, true, false) },
    { t: 'グローを追加', ae: 'エフェクト > スタイライズ > グロー', d: 'グローしきい値60%、グロー半径40、グロー強度0.8。描画モードを「加算」に。', img: g => outlineBeam(g, true, true, true) },
    { t: 'リピーターで複製', ae: 'コンテンツ > 追加 > リピーター', d: 'アンカーポイントを光源に移動してから。コピー数7、位置0,0、回転15°、オフセット−3（中央から左右に広がる）。', img: g => outlineBeam(g, true, true, true, 7) },
    { t: '回転をアニメーション', ae: 'トランスフォーム > 回転', d: '0秒−15°、4秒15°、8秒−15°。イージーイーズ（F9）で端をなめらかに。→ 04章で詳しく', img: g => outlineBeam(g, true, true, true, 7, true) }],
  tree: `シェイプレイヤー「FAN_BEAM」　モード：加算
├ コンテンツ
│  ├ 光束 1
│  │  ├ パス 1（台形・閉じたパス）
│  │  └ グラデーションの塗り 1　不透明度 100%→0%
│  └ リピーター 1　コピー数 7／オフセット −3
│     └ トランスフォーム：リピーター　位置 0,0／回転 15°
├ エフェクト（この順番で追加）
│  ├ ① ブラー（ガウス）　12
│  └ ② グロー　しきい値60%／半径40／強度0.8
└ トランスフォーム　アンカーポイント＝光源`,
  values: s => { const n = Math.max(1, s.count | 0), multi = ['fan', 'cross', 'focus'].includes(s.type);
    return [['コンポジション', 'Composition', 'コンポジション設定', '1920×1080 / 30fps / 8秒'], ['光源側の幅', 'Path', 'パス 1', '12 px'], ['先端の幅', 'Path', 'パス 1', `約 ${Math.round(2 * 880 * Math.tan(rad(Math.max(1, s.angle) / 2)) + 12)} px（ビーム角 ${s.angle}°）`], ['グラデーション不透明度', 'Gradient Fill', 'グラデーションの塗り 1', `光源側 100% → 先端 ${100 - s.fall}%`], ['リピーター コピー数', 'Copies', 'リピーター 1', `${['pencil', 'cone', 'wash', 'sheet'].includes(s.type) ? 1 : n}`], ['リピーター 回転', 'Rotation', 'トランスフォーム：リピーター', s.type === 'fan' && n > 1 ? `${(s.spread / (n - 1)).toFixed(1)}°（${s.spread}° ÷ ${n - 1}）` : '0°'], ['リピーター 位置', 'Position', 'トランスフォーム：リピーター', s.type === 'parallel' ? `${Math.round(1480 / Math.max(1, n - 1))}, 0` : '0, 0'], ['リピーター オフセット', 'Offset', 'リピーター 1', s.type === 'fan' ? `${(-(n - 1) / 2).toFixed(1)}（中央に寄せる）` : '0'], ['ブラー（ガウス）', 'Gaussian Blur', 'エフェクト', `${Math.round(s.soft / 100 * 40)}`], ['グロー', 'Glow', 'エフェクト', 'しきい値60% / 半径40 / 強度0.8'], ['不透明度', 'Opacity', 'トランスフォーム', `${s.haze}%（ヘイズの濃さ）`], ['描画モード', 'Blending Mode', 'タイムライン', '加算（Add）'], ['色', 'Color', 'グラデーションの塗り', s.color], ...(multi && s.type !== 'fan' ? [['向き', 'Rotation', '各光束を別レイヤーに', s.type === 'cross' ? `±${Math.round(s.spread / 4)}° を交互に` : '中央の一点に向ける']] : [])]; },
  keys: s => [['0秒', 'トランスフォーム > 回転', `−${Math.round(s.spread / 6)}°`, 'イージーイーズ'], ['4秒', 'トランスフォーム > 回転', `${Math.round(s.spread / 6)}°`, 'イージーイーズ'], ['8秒', 'トランスフォーム > 回転', `−${Math.round(s.spread / 6)}°`, '0秒と同じ値＝ループ']],
  practice: { title: '90°に広がる7本のFAN BEAMを作る', spec: ['光束1本をシェイプで作り、リピーターで7本に', 'リピーター回転15°（90÷6）で全体を90°に広げる', 'ブラー → グローの順でエフェクトを追加', '8秒で左右に往復させる'], deliver: '03_fan_beam.mp4（8秒ループ）', check: ['光源が1点にまとまっている', '先端ほど暗くなっている（減衰）', 'エッジが柔らかい', '左右対称に広がっている'] } },

/* ---------------------------------------------------- 04 */
{ id: 'motion', code: 'MOTION', title: '光の動き',
  lead: '照明の動きは「どこからどこへ」「何秒で」「どんな速さの変化で」の3つで決まります。AEではこれをキーフレームとグラフで設計します。',
  goal: '時間差で波のように振れる6本の光束', target: { type: 'wave', count: 6 },
  know: { q: '光の動きとは？', diagram: 'motion',
    terms: [['PAN（パン）', '光束を左右に振る動き。'], ['TILT（チルト）', '光束を前後（上下）に振る動き。正面から見ると長さが変わって見える。'], ['CHASE（チェイス）', '光を順番に点けていく動き。光が走って見える。'], ['キーフレーム', '「この時刻にこの値」と決めた点。2つ以上打つと、その間をAEが自動で動かす。'], ['イージーイーズ', '動き始めと止まる直前をゆっくりにする設定。機械的な動きが自然になる。']],
    field: 'ムービングライトは、PAN・TILTの角度と動く時間を照明卓でプログラムします。同じ動きでも、全灯同時か時間差かで印象が大きく変わります。',
    ae: 'AEでは回転・不透明度などにキーフレームを打ちます。グラフエディターで速さの変化を確認し、loopOut（ループアウト）で繰り返します。' },
  atlas: { title: '動きの図鑑', items: [
    { name: 'PAN', desc: '全灯が同時に左右', effect: 'そろった迫力', set: { type: 'pan', offset: 0 } },
    { name: 'WAVE', desc: '時間差のPAN', effect: '波・うねり', set: { type: 'wave', offset: 50 } },
    { name: 'FAN', desc: '開いて閉じる', effect: '呼吸・解放', set: { type: 'fan', count: 7, amp: 40 } },
    { name: 'TILT', desc: '前後に振る', effect: '迫ってくる感じ', set: { type: 'tilt' } },
    { name: 'CHASE', desc: '順番に点灯', effect: 'スピード感', set: { type: 'chase', count: 8, loop: 2 } },
    { name: 'PULSE', desc: '全体が明滅', effect: '鼓動・ビート', set: { type: 'pulse', loop: 1 } }] },
  structure: { title: '動きとAEのプロパティ', rows: [['PAN／WAVE', 'トランスフォーム > 回転', 'WAVEはレイヤーごとにキーフレームを数フレームずらす'], ['FAN 開閉', 'リピーター > 回転', '0°→15°→0°'], ['TILT', 'トランスフォーム > スケール（縦）', '縦だけ 40%→100%（縦横比のリンクを外す）'], ['CHASE', 'トランスフォーム > 不透明度', 'エクスプレッションで index を使って時間差'], ['PULSE', 'トランスフォーム > 不透明度', '10%→100%→10%'], ['速さの変化', 'キーフレーム右クリック > キーフレーム補助', 'イージーイーズ（F9）／グラフエディター']] },
  steps: [
    { t: '光束を1本用意', ae: '03章の光束をコピー（Ctrl＋C／V）', d: 'アンカーポイントが光源（下端）にあることを確認。', img: simImg('motion', { type: 'pan', count: 1 }, 0) },
    { t: '回転にキーフレーム', ae: 'トランスフォーム > 回転 のストップウォッチ', d: '0秒 −30°、2秒 30°、4秒 −30°。', img: simImg('motion', { type: 'pan', count: 1, curve: 'linear' }, 1) },
    { t: 'イージーイーズ', ae: 'キーフレームを全選択 → F9', d: '端でゆっくり止まるようになる。グラフの形を確認。', img: simImg('motion', { type: 'pan', count: 1, curve: 'ease' }, 1.6) },
    { t: 'ループさせる', ae: 'Altを押しながら回転のストップウォッチ', d: 'エクスプレッションに loopOut("cycle") と入力。何秒でも繰り返す。', img: simImg('motion', { type: 'pan', count: 1 }, 3, 'loopOut("cycle")') },
    { t: '6本に複製', ae: 'レイヤーを複製（Ctrl＋D）して横に並べる', d: '位置を等間隔に。まだ全部同じタイミング＝PAN。', img: simImg('motion', { type: 'pan' }, 1) },
    { t: '時間差をつける', ae: 'タイムラインでレイヤーを少しずつ右にずらす', d: '1本ごとに5フレーム（0.17秒）ずらすとWAVEになる。', img: simImg('motion', { type: 'wave' }, 1.4) }],
  tree: `コンポジション「04_MOTION」
├ BEAM_1　回転 −30°→30°→−30°　loopOut("cycle")
├ BEAM_2　（BEAM_1 を 5f 遅らせる）
├ BEAM_3　（10f 遅らせる）
├ …
└ 背景`,
  values: s => [['1往復の時間', 'Duration', 'キーフレームの間隔', `${s.loop}秒（片道 ${(s.loop / 2).toFixed(2)}秒）`], ['振れ幅', 'Rotation', 'トランスフォーム > 回転', `−${s.amp}° ～ ${s.amp}°`], ['光束の本数', 'Layers', 'レイヤー数', `${s.count}本`], ['時間差（1本あたり）', 'Layer offset', 'タイムラインでずらす', s.type === 'wave' ? `${(s.loop * s.offset / 100 * 2 / Math.max(1, s.count)).toFixed(2)}秒（約${Math.round(30 * s.loop * s.offset / 100 * 2 / Math.max(1, s.count))}f）` : '0（同時）'], ['補間', 'Interpolation', 'キーフレーム補助', s.curve === 'ease' ? 'イージーイーズ（F9）' : 'リニア'], ['色', 'Color', '塗り', s.color]],
  keys: s => { const a = s.type === 'chase' || s.type === 'pulse' ? ['不透明度', '10%', '100%'] : s.type === 'tilt' ? ['スケール（縦）', '30%', '100%'] : s.type === 'fan' ? ['リピーター > 回転', '0°', `${Math.round(s.amp * 2 / Math.max(1, s.count - 1))}°`] : ['回転', `−${s.amp}°`, `${s.amp}°`];
    return [['0秒', a[0], a[1], s.curve === 'ease' ? 'イージーイーズ' : 'リニア'], [`${(s.loop / 2).toFixed(1)}秒`, a[0], a[2], ''], [`${s.loop}秒`, a[0], a[1], '0秒と同じ値'], ['—', a[0], 'loopOut("cycle")', 'エクスプレッション']]; },
  expr: { title: 'CHASE：レイヤーごとに順番に点灯（不透明度にエクスプレッション）', code: 'n = 8;            // 光束の本数\nbpm = 120;        // 曲のテンポ\nbeat = time * bpm / 60;\nk = ((beat - (index - 1)) % n + n) % n;\nlinear(k, 0, 1, 100, 10)   // 自分の番は100%、それ以外は10%' },
  practice: { title: '時間差で波のように振れる6本の光束', spec: ['光束1本に回転のキーフレーム（往復4秒）', 'イージーイーズを使う', '6本に複製し、1本ごとに5フレームずらす', 'loopOut("cycle") でループ'], deliver: '04_wave.mp4（8秒）', check: ['端でゆっくり止まっている', '時間差が一定', 'ループの継ぎ目でカクッとしない', 'PAN（同時）との違いを説明できる'] } },

/* ---------------------------------------------------- 05 */
{ id: 'laser', code: 'LASER', title: 'レーザー風の映像',
  lead: 'レーザーは「細く、まっすぐで、ほとんど広がらない、鮮やかな単色の光」です。光束（BEAM）が柔らかく広がるのに対し、レーザーは空間を鋭い「線」で切ります。',
  goal: '残像を残して左右に走査する1本のレーザー', target: { type: 'scan', count: 1, trail: 10 },
  know: { q: 'レーザーとは？', diagram: 'laser',
    terms: [['走査（スキャン）', '1本の光を高速で動かし、残像で面や図形に見せる方法。'], ['残像', '動いた跡が少し残って見えること。AEでは「エコー」で表現する。'], ['単色', 'レーザーは赤・緑・青などの純粋な色。白っぽくならない。'], ['安全', '実機のレーザーは目に入ると危険。専門の資格と管理が必要。この講座は映像表現だけを扱う。']],
    field: 'ライブでは緑や青のレーザーをヘイズの中で走査させ、トンネルや波の形を作ります。照明の光束より細く、色が鮮やかです。',
    ae: 'AEでは「線だけのシェイプ」を細く描き、グローで光らせ、エコーで残像を作ります。パスのトリミングを使うと、線が伸びていくように描けます。' },
  atlas: { title: 'レーザー風表現の図鑑', items: [
    { name: 'SCAN', desc: '1本が左右に走る', effect: '鋭さ・スピード', set: { type: 'scan', count: 1, trail: 10 } },
    { name: 'FAN', desc: '扇状の多数本', effect: '空間を覆う', set: { type: 'fan', count: 16, trail: 0 } },
    { name: 'TUNNEL', desc: '中心から放射＋輪', effect: '吸い込まれる奥行き', set: { type: 'tunnel', count: 16 } },
    { name: 'WAVE', desc: '波打つライン', effect: '流れ・水面', set: { type: 'wave', count: 4 } },
    { name: 'CAGE', desc: '線で囲むかご', effect: '閉じ込める・緊張', set: { type: 'cage', count: 14 } }] },
  structure: { title: 'BEAMとLASERの作り方の違い', rows: [['太さ', 'BEAM：台形で先が広がる', 'LASER：線幅 1〜4px で一定'], ['塗り', 'BEAM：グラデーションの塗り', 'LASER：塗りなし・線のみ'], ['エッジ', 'BEAM：ブラーで柔らかく', 'LASER：ぼかさない（グローのみ）'], ['色', 'BEAM：白〜淡い色', 'LASER：緑 #3dff7a・赤・青など鮮やか'], ['動き', 'BEAM：ゆっくり', 'LASER：速い走査＋残像（エコー）']] },
  steps: [
    { t: '細い線を描く', ae: 'ペンツール（G）で2点をクリック', d: '下の中央（光源）から上へ。塗りなし、線幅2px、色 #3dff7a。', img: simImg('laser', { type: 'scan', trail: 0, glow: 0 }, 0) },
    { t: 'アンカーポイントを光源へ', ae: 'パン ビハインドツール（Y）', d: '線の下端にアンカーポイントを移動。ここを中心に回転する。', img: g => { simImg('laser', { type: 'scan', trail: 0, glow: 0 }, 0)(g); dot(g, 480, 480, 12, '#ffb35c'); text(g, 'アンカーポイント', 520, 470, { size: 34, color: '#ffcf96' }); } },
    { t: 'グローで光らせる', ae: 'エフェクト > スタイライズ > グロー', d: 'グロー半径20、強度0.7。描画モード「加算」。', img: simImg('laser', { type: 'scan', trail: 0 }, 0) },
    { t: '回転で走査', ae: 'トランスフォーム > 回転', d: '0秒 −60°、1秒 60°、2秒 −60°。リニアで速く。', img: simImg('laser', { type: 'scan', trail: 0 }, .4) },
    { t: 'エコーで残像', ae: 'エフェクト > 時間 > エコー', d: 'エコー時間 −0.03秒、エコーの数 8、減衰 0.7、演算子「最大」。', img: simImg('laser', { type: 'scan', trail: 10 }, .4) },
    { t: '本数を増やす（FAN）', ae: 'コンテンツ > 追加 > リピーター', d: 'コピー数16、回転7.5°、オフセット−7.5。', img: simImg('laser', { type: 'fan', count: 16, trail: 0 }, .5) }],
  tree: `シェイプレイヤー「LASER」　モード：加算
├ コンテンツ
│  ├ パス 1（2点の直線）
│  └ 線 1　線幅 2／カラー #3dff7a（塗りなし）
├ エフェクト（この順番）
│  ├ ① グロー　半径20／強度0.7
│  └ ② エコー　−0.03秒／8／減衰0.7／最大
└ トランスフォーム　回転 −60°→60°→−60°`,
  values: s => [['線幅', 'Stroke Width', '線 1', `${s.thick} px`], ['色', 'Stroke Color', '線 1', s.color], ['塗り', 'Fill', '—', 'なし'], ['グロー半径', 'Glow Radius', 'エフェクト > グロー', `${Math.round(s.glow / 100 * 30)}`], ['グロー強度', 'Glow Intensity', 'エフェクト > グロー', (s.glow / 100).toFixed(1)], ['エコー時間', 'Echo Time', 'エフェクト > エコー', '−0.03 秒'], ['エコーの数', 'Number of Echoes', 'エフェクト > エコー', `${s.trail}`], ['減衰', 'Decay', 'エフェクト > エコー', '0.7'], ['エコー演算子', 'Echo Operator', 'エフェクト > エコー', '最大（Maximum）'], ['本数', 'Copies', 'リピーター 1', `${s.count}`], ['1周期', 'Duration', 'キーフレーム間隔', `${s.speed}秒`], ['描画モード', 'Blending Mode', 'タイムライン', '加算（Add）']],
  keys: s => s.type === 'tunnel' ? [['0秒', 'トランスフォーム > 回転', '0°', 'リニア'], [`${s.speed}秒`, 'トランスフォーム > 回転', `${(360 / Math.max(1, s.count)).toFixed(1)}°`, '1本分回る＝ループ']] : [['0秒', 'トランスフォーム > 回転', '−60°', 'リニア'], [`${(s.speed / 2).toFixed(2)}秒`, 'トランスフォーム > 回転', '60°', 'リニア'], [`${s.speed}秒`, 'トランスフォーム > 回転', '−60°', 'ループ']],
  expr: { title: '線が伸びていく表現（パスのトリミング > 終了点にキーフレーム）', code: '// 0秒 0% → 0.5秒 100% で線が光源から伸びる\n// トリミングは「コンテンツ > 追加 > パスのトリミング」' },
  practice: { title: '残像を残して走査する1本のレーザー', spec: ['線幅2pxの緑の線を1本', 'グロー → エコーの順でエフェクト', '2秒で1往復（リニア）', 'FAN版（16本）も作って比較'], deliver: '05_laser_scan.mp4 ／ 05_laser_fan.mp4', check: ['線の太さが一定（先が広がっていない）', '色が鮮やかで白っぽくない', '残像が薄くなりながら残る', 'BEAMとの違いを説明できる'] } },

/* ---------------------------------------------------- 06 */
{ id: 'gobo', code: 'GOBO', title: 'ゴボと投影模様',
  lead: 'GOBO（ゴボ）とは、照明器具の中に入れる「模様の穴があいた金属やガラスの板」です。穴を通った光だけが進むので、床や壁に模様が映ります。',
  goal: '床に映るWINDOWゴボがゆっくり回る', target: { type: 'window', guide: false },
  know: { q: 'GOBOとは？', diagram: 'gobo',
    terms: [['ゴボ（GOBO）', '模様の板。白い部分＝穴（光が通る）、黒い部分＝金属（光を遮る）。'], ['投影', 'レンズを通して模様を床や壁に映すこと。'], ['ピント（フォーカス）', 'レンズの調整で、模様がくっきりにもぼんやりにもなる。'], ['ゴボローテーション', 'ゴボを回転させて模様を動かす機能。'], ['BEAMとの違い', 'BEAMは空間を通る光の形、GOBOは照射面に出る模様。']],
    field: '窓枠のゴボで「室内に差し込む光」、木漏れ日のゴボで「森の中」を表現します。床や壁に場所の雰囲気を作るのがゴボの役割です。',
    ae: 'AEではまず平面の正方形コンポに模様を作り（ゴボ原版）、それを3Dレイヤーで床に寝かせます。実際の光学投影ではなく、「投影された模様」を映像で再現します。' },
  atlas: { title: 'ゴボの図鑑（10種類）', items: [
    { name: 'GRID 格子', desc: '縦横の線', effect: '建築的な空間', set: { type: 'grid' } },
    { name: 'WINDOW 窓枠', desc: '4つの窓', effect: '室内・自然光', set: { type: 'window' } },
    { name: 'STRIPE ストライプ', desc: '平行な帯', effect: 'シャープな演出', set: { type: 'stripe' } },
    { name: 'RING 同心円', desc: '輪が重なる', effect: '中心への視線誘導', set: { type: 'ring' } },
    { name: 'RADIAL 放射', desc: '扇形の切れ込み', effect: '拡散・集中', set: { type: 'radial' } },
    { name: 'CHECKER 市松', desc: '白黒の四角', effect: 'リズム・規則性', set: { type: 'checker' } },
    { name: 'DOTS ドット', desc: '丸い点', effect: 'ポップな演出', set: { type: 'dots' } },
    { name: 'FOLIAGE 木漏れ日', desc: '不規則な光の粒', effect: '自然な空間', set: { type: 'foliage', focus: 3 } },
    { name: 'CAUSTICS 水面', desc: '網目状のゆらぎ', effect: '水中・反射光', set: { type: 'caustics', focus: 1 } },
    { name: 'BREAKUP 不規則', desc: 'まだらな模様', effect: '有機的な光', set: { type: 'breakup', focus: 4 } }] },
  structure: { title: 'ゴボの種類とAEでの作り方', rows: [['GRID 格子', 'エフェクト > 描画 > グリッド', '境界（線幅）で太さを調整'], ['WINDOW 窓枠', '白い長方形を4枚', '間のすき間が窓枠になる'], ['STRIPE', '長方形 ＋ リピーター', '位置 (間隔, 0)'], ['RING 同心円', '楕円の線 ＋ リピーター', 'スケール 115%・位置 0,0'], ['RADIAL 放射', '三角形 ＋ リピーター', '回転 360÷枚数'], ['CHECKER 市松', 'エフェクト > 描画 > チェッカーボード', 'サイズで目の大きさ'], ['DOTS', '円 ＋ リピーター2つ', '横と縦に並べる'], ['FOLIAGE 木漏れ日', 'エフェクト > ノイズ＆グレイン > フラクタルノイズ', 'コントラスト200・明るさ−40'], ['CAUSTICS 水面', 'フラクタルノイズ（ダイナミック）＋ 反転', 'コントラスト300・明るさ−60'], ['BREAKUP', 'フラクタルノイズ（基本）', 'コントラスト250・展開をゆっくり動かす']] },
  steps: [
    { t: 'ゴボ原版のコンポを作る', ae: 'コンポジション > 新規コンポジション', d: '1024×1024（正方形）、背景は黒。名前は「GOBO_WINDOW」。', img: blank('1024 × 1024', 'ゴボ原版用（正方形）') },
    { t: '窓の模様を描く', ae: '長方形ツール（Q）で4枚', d: '白い正方形を4枚、すき間40pxで並べる。すき間が窓枠（黒）になる。', img: g => { bg(g, '#000'); g.drawImage(goboBase('window'), 280, 70, 400, 400); } },
    { t: 'ぼかしてピントを作る', ae: 'エフェクト > ブラー＆シャープ > ブラー（ガウス）', d: 'ブラー8。0でくっきり、大きくするとピンボケのゴボになる。', img: g => { bg(g, '#000'); g.drawImage(goboTex('window', { blur: 3, edge: .12 }), 280, 70, 400, 400); } },
    { t: '本コンポに配置して3D化', ae: 'GOBO_WINDOW を 1920×1080 のコンポへドラッグ → 3Dレイヤー スイッチON', d: 'X回転 90°で床に寝かせる。描画モード「加算」。', img: simImg('gobo', { guide: false, spin: 0 }, 0) },
    { t: 'カメラで見下ろす', ae: 'レイヤー > 新規 > カメラ（35mm プリセット）', d: 'カメラを少し高い位置から床に向ける。奥ほど模様が小さく見える。', img: simImg('gobo', { guide: false, spin: 0, zoom: 1.5 }, 0) },
    { t: '回転させる', ae: 'GOBO レイヤー > トランスフォーム > Z回転', d: '0秒 0°、8秒 90°（窓は90°ごとに同じ形＝ループ）。', img: simImg('gobo', { guide: false }, 3, 'Z回転 0° → 90°') }],
  tree: `コンポ「GOBO_WINDOW」1024×1024
├ 窓 1〜4（白い長方形）
├ エフェクト：ブラー（ガウス）8
└ 背景（黒）

コンポ「06_GOBO」1920×1080
├ カメラ 1（35mm）
├ GOBO_WINDOW　3D ON／X回転 90°／Z回転 0→90°／モード：加算
└ 床（暗い灰色の平面・3D・X回転 90°）`,
  values: s => [['ゴボ原版サイズ', 'Composition', 'コンポジション設定', '1024×1024'], ['模様', 'Shape / Effect', '下の「作り方」表を参照', (OPT.gobo.find(o => o[0] === s.type) || [, ''])[1]], ['ピント（ブラー）', 'Gaussian Blur', 'エフェクト > ブラー（ガウス）', `${Math.round(s.focus * 5)}`], ['3Dレイヤー', '3D Layer', 'タイムラインのスイッチ', 'ON'], ['X回転', 'X Rotation', 'トランスフォーム', '90°（床に寝かせる）'], ['Z回転（ゴボの回転）', 'Z Rotation', 'トランスフォーム', `${s.angle}° から開始`], ['投影の大きさ', 'Scale', 'トランスフォーム > スケール', `${Math.round(s.zoom * 100)}%`], ['明るさ', 'Opacity', 'トランスフォーム', `${s.dimmer}%`], ['色', 'Tint / Fill', 'エフェクト > カラー補正 > 色合い', s.color], ['カメラ', 'Camera', 'レイヤー > 新規 > カメラ', '35mm プリセット'], ['描画モード', 'Blending Mode', 'タイムライン', '加算（Add）']],
  keys: s => [['0秒', 'GOBO > Z回転', `${s.angle}°`, 'リニア'], ['8秒', 'GOBO > Z回転', `${Math.round(s.angle + s.spin * 360)}°`, 'リニア（一定の速さ）'], ['0秒', 'ブラー（ガウス）', '30', 'ピント合わせの演出（任意）'], ['1秒', 'ブラー（ガウス）', `${Math.round(s.focus * 5)}`, 'ぼんやり→くっきり']],
  practice: { title: '床に映るWINDOWゴボをゆっくり回す', spec: ['1024×1024のコンポで窓のゴボ原版を作る', '3Dレイヤー＋X回転90°で床に寝かせ、カメラで見る', '8秒で90°回転するループ', '他の種類のゴボも1つ作って比較'], deliver: '06_gobo_window.mp4（8秒ループ）＋ 原版の静止画（PNG）', check: ['白＝光、黒＝影になっている', '奥ほど模様が小さい（遠近感）', 'ピントが意図どおり', 'BEAMとの違いを説明できる'] } },

/* ---------------------------------------------------- 07 */
{ id: 'sphere', code: 'SPHERE', title: '球体への模様',
  lead: '平面の模様を球体に巻き付けると、立体の表面の模様になります。舞台に置いた白い球体にプロジェクターで映像を当てる演出を想定し、AEでは横2：縦1の平面テクスチャを CC Sphere で球にします。',
  goal: '縦縞の球体が8秒で1回転', target: { pattern: 'stripe', guide: false },
  know: { q: '球体への模様とは？', diagram: 'sphere',
    terms: [['テクスチャ', '球に貼る平面の絵。横：縦＝2：1で作ると、ちょうど球を一周する。'], ['経線と緯線', '縦縞は地球儀の経線のように上下で集まり、横縞は緯線のように輪になる。'], ['極', '球の上下の端。模様が1点に集まり、細かくつぶれやすい。'], ['シェーディング', '光の当たる側が明るく、反対側が暗くなること。立体感を作る。']],
    field: '球体やオブジェに映像を当てる「プロジェクションマッピング」では、物の形に合わせて模様を変形させます。球面では平面の模様が曲がって見えることを理解しておきます。',
    ae: 'AEの CC Sphere は、レイヤーを球体に巻き付けるエフェクトです。本物の3Dではないので、床の影や光束との重なりは別のレイヤーで作ります。' },
  atlas: { title: '球面模様の図鑑', items: [
    { name: 'STRIPE 縦縞', desc: '経線のような縞', effect: '回転がよく見える', set: { pattern: 'stripe', n: 8 } },
    { name: 'RING 横縞', desc: '輪切りの縞', effect: '静か・安定', set: { pattern: 'ring', n: 6 } },
    { name: 'GRID 格子', desc: '地球儀の網', effect: '構造・科学的', set: { pattern: 'grid', n: 10, w: 25 } },
    { name: 'CHECKER 市松', desc: '白黒の区画', effect: 'リズム・強いコントラスト', set: { pattern: 'checker', n: 8 } },
    { name: 'WAVE 波', desc: '横縞を波打たせる', effect: '流れ・有機的', set: { pattern: 'wave', n: 6 } },
    { name: 'SPIRAL らせん', desc: '斜めの縞', effect: 'ねじれ・上昇', set: { pattern: 'spiral', n: 6 } },
    { name: 'DOTS ドット', desc: '水玉', effect: 'ポップ・軽さ', set: { pattern: 'dots', n: 10, w: 30 } },
    { name: 'SOLID 無地', desc: '光だけ', effect: '形と陰影を見せる', set: { pattern: 'solid' } }] },
  structure: { title: '平面の模様が球でどう見えるか', rows: [['縦縞（STRIPE）', '上下の極に集まる', '回転方向（Y）がはっきり分かる'], ['横縞（RING）', '球を輪切りにした線', 'Y回転では動いて見えない → X回転で動かす'], ['格子（GRID）', '経線＋緯線', '線幅は太めに（遠い所で細くなる）'], ['市松（CHECKER）', '極で三角形に縮む', '数は偶数にすると左右がつながる'], ['テクスチャの左右', '球の裏側でつながる', '左端と右端の模様をそろえる']] },
  steps: [
    { t: 'テクスチャ用コンポを作る', ae: 'コンポジション > 新規コンポジション', d: '2048×1024（2：1）、背景は黒。名前は「TEX_STRIPE」。', img: blank('2048 × 1024', '横2：縦1 のテクスチャ') },
    { t: '縦縞を描く', ae: '長方形 ＋ リピーター', d: '長方形 128×1024 を左端に。リピーター コピー数8、位置 (256, 0)。左右の端がつながる。', img: g => { bg(g, '#0b0d11'); g.drawImage(equirectImg(240, 120, { pattern: 'stripe', n: 8, w: .5, color: '#ffffff' }), 80, 70, 800, 400); g.strokeStyle = '#a9e4cb'; g.strokeRect(80, 70, 800, 400); } },
    { t: '本コンポで CC Sphere', ae: 'TEX_STRIPE をドラッグ → エフェクト > 遠近 > CC Sphere', d: 'Radius（半径）300。平面が球になる。', img: simImg('sphere', { spin: 0, tilt: 0, guide: false }, 0) },
    { t: '光を調整', ae: 'CC Sphere > Light／Shading', d: 'Light Intensity 100、Light Direction −45°。Shading > Ambient 20 で影側を少し残す。', img: simImg('sphere', { spin: 0, guide: false, light: -45, ambient: 20 }, 0) },
    { t: '回転させる', ae: 'CC Sphere > Rotation > Rotation Y', d: '0秒 0°、8秒 360°。リニアで一定の速さ。', img: simImg('sphere', { guide: false }, 2.5, 'Rotation Y 0° → 360°') },
    { t: '接地影を作る', ae: '楕円形ツール ＋ ブラー（ガウス）', d: '球の下に黒い楕円（500×90）、ブラー40。球体を床に置いた感じが出る。', img: simImg('sphere', { guide: false, pattern: 'solid' }, 0, '黒い楕円＋ブラー40') }],
  tree: `コンポ「TEX_STRIPE」2048×1024
├ 縦縞（長方形＋リピーター8）
└ 背景（黒）

コンポ「07_SPHERE」1920×1080
├ TEX_STRIPE　エフェクト：CC Sphere
│     Radius 300／Rotation Y 0→360°
│     Light Intensity 100／Light Direction −45°
│     Shading > Ambient 20
├ 接地影（黒い楕円＋ブラー40）
└ 背景（黒）`,
  values: s => [['テクスチャサイズ', 'Composition', 'コンポジション設定', '2048×1024（2：1）'], ['模様', 'Pattern', 'テクスチャコンポ内', (OPT.sphere.find(o => o[0] === s.pattern) || [, ''])[1]], ['模様の数', 'Copies', 'リピーター 1', `${s.n}`], ['縞の幅', 'Size', '長方形パス 1 > サイズ', `${Math.round(2048 / s.n * s.w / 100)} × 1024 px`], ['リピーター位置', 'Position', 'トランスフォーム：リピーター', `${Math.round(2048 / s.n)}, 0`], ['半径', 'Radius', 'CC Sphere', '300'], ['Y回転', 'Rotation Y', 'CC Sphere > Rotation', `0° → ${Math.round(s.spin * 360)}°（8秒）`], ['X回転（傾き）', 'Rotation X', 'CC Sphere > Rotation', `${s.tilt}°`], ['光の方向', 'Light Direction', 'CC Sphere > Light', `${s.light}°`], ['光の強さ', 'Light Intensity', 'CC Sphere > Light', '100'], ['環境光', 'Ambient', 'CC Sphere > Shading', `${s.ambient}`], ['色', 'Fill Color', 'テクスチャの塗り', s.color]],
  keys: s => [['0秒', 'CC Sphere > Rotation Y', '0°', 'リニア'], ['8秒', 'CC Sphere > Rotation Y', `${Math.round(s.spin * 360)}°`, 'リニア（360°なら継ぎ目なし）']],
  practice: { title: '縦縞の球体を8秒で1回転させる', spec: ['2048×1024のテクスチャに縦縞を8本', 'CC Sphereで球にして光の方向を決める', 'Rotation Y 0→360° で8秒ループ', '黒い楕円の接地影をつける', '別の模様（横縞か市松）でも1本作る'], deliver: '07_sphere_stripe.mp4 ＋ もう1種類', check: ['テクスチャの左右がつながり継ぎ目が見えない', '光の当たる側と影側がある', 'ループが自然', '極で模様が集まる理由を説明できる'] } },

/* ---------------------------------------------------- 08 */
{ id: 'floor', code: 'FLOOR', title: '床面と空間構成',
  lead: '床に落ちる光のたまり（光だまり）をどう並べるかで、舞台の空間の印象が決まります。照明家は真上から見た「平面図」で配置を考え、それが客席からはパース（遠近）で見えます。',
  goal: '3×3の光だまりが順番に点灯する床', target: { layout: 'grid', count: 9, guide: false },
  know: { q: '床面の空間構成とは？', diagram: 'floor',
    terms: [['光だまり（プール）', '床に落ちた丸い光の範囲。'], ['平面図', '舞台を真上から見た図。照明の配置はまずこれで考える。'], ['パース（遠近法）', '奥にある物ほど小さく、上に見える。床の円は横長の楕円に見える。'], ['構成', '中央・一列・円形・格子・対角線など、配置の形が空間の印象を作る。']],
    field: '中央に1つだけの光は「孤独・集中」、横一列は「整列・儀式」、対角線は「動き・不安定」、奥へ続く道は「旅・導き」を感じさせます。',
    ae: 'AEでは光だまりを1つ作り、3Dレイヤーで床に寝かせて複製します。平面図の座標（X・Z）をそのまま位置に入れると、カメラが遠近を作ってくれます。' },
  atlas: { title: '床の構成の図鑑', items: [
    { name: 'CENTER', desc: '中央に1つ', effect: '孤独・集中', set: { layout: 'center', count: 1, size: 1.1, motion: 'none' } },
    { name: 'LINE', desc: '横一列', effect: '整列・儀式', set: { layout: 'line', count: 5, motion: 'none' } },
    { name: 'CIRCLE', desc: '円形に配置', effect: '囲む・調和', set: { layout: 'circle', count: 8, size: .45, motion: 'none' } },
    { name: 'GRID', desc: '格子に配置', effect: '規則・建築的', set: { layout: 'grid', count: 9, motion: 'none' } },
    { name: 'DIAGONAL', desc: '対角線', effect: '動き・不安定', set: { layout: 'diagonal', count: 6, size: .5, motion: 'none' } },
    { name: 'PATH', desc: '奥へ続く道', effect: '旅・導き', set: { layout: 'path', count: 10, size: .45, motion: 'none' } }] },
  structure: { title: '平面図の座標をAEの3D位置に置き換える', rows: [['左右（平面図の横）', 'AEの X', '中央が 960。左右に 400px ずつ離すなど'], ['奥行き（平面図の縦）', 'AEの Z', '手前が小さい値、奥が大きい値'], ['高さ', 'AEの Y', '床の上なら全部同じ値（例：900）'], ['床に寝かせる', 'X回転 90°', '全部の光だまりで同じ'], ['遠近感', 'カメラ', '35mm プリセット。少し上から見下ろす']] },
  steps: [
    { t: '平面図を描く', ae: '紙またはAEの新規コンポ（正方形）', d: '真上から見た配置を決める。3×3なら間隔400pxの格子。', img: g => { bg(g, '#0b0d11'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) dot(g, 330 + j * 150, 120 + i * 150, 50, 'rgba(127,216,255,.8)'); text(g, '平面図（上から）', 480, 520, { align: 'center', size: 34, color: '#a9e4cb' }); } },
    { t: '光だまりを1つ作る', ae: '楕円形ツール ＋ ブラー（ガウス）', d: '白い円 400×400、ブラー60。ふちが柔らかい光になる。', img: g => { bg(g, '#000'); g.drawImage(goboTex('none', { color: '#7fd8ff', edge: .45 }), 300, 90, 360, 360); } },
    { t: '3Dにして床に寝かせる', ae: '3Dレイヤー ON → X回転 90°', d: 'カメラ（35mm）を追加すると楕円に見える。', img: simImg('floor', { layout: 'center', count: 1, motion: 'none', guide: false }) },
    { t: '平面図どおりに複製', ae: 'Ctrl＋D で複製し、位置の X と Z を入力', d: '9個を X（−400, 0, 400）× Z（−400, 0, 400）に配置。', img: simImg('floor', { motion: 'none', guide: false }) },
    { t: '色を交互に', ae: '塗り > カラー', d: '偶数番目を色B。2色にすると配置のリズムが見える。', img: simImg('floor', { motion: 'none', guide: false }, 0) },
    { t: '順番に点灯', ae: '不透明度にエクスプレッション（04章 CHASE）', d: 'index を使って1つずつ時間差で点灯させる。', img: simImg('floor', { guide: false }, .5) }],
  tree: `コンポ「08_FLOOR」1920×1080
├ カメラ 1（35mm）
├ POOL_1〜9　3D ON／X回転 90°
│     位置 X,Y,Z ＝ 平面図の座標
│     不透明度：CHASE のエクスプレッション
├ 床（暗い灰色の平面・3D・X回転 90°）
└ 背景（黒）`,
  values: s => { const pts = floorLayout(s.layout, Math.max(1, s.count | 0));
    return [['光だまりの数', 'Layers', 'レイヤー数', `${pts.length}`], ['光だまりの大きさ', 'Size', '楕円形パス > サイズ', `${Math.round(s.size * 600)} × ${Math.round(s.size * 600)} px`], ['ふちのぼかし', 'Gaussian Blur', 'エフェクト', `${Math.round(s.soft * 1.2)}`], ['3Dレイヤー', '3D Layer', 'スイッチ', 'ON'], ['X回転', 'X Rotation', 'トランスフォーム', '90°'], ['配置（X, Z）', 'Position', 'トランスフォーム > 位置', pts.slice(0, 6).map(p => `(${Math.round(960 + p[0] * 300)}, ${Math.round((p[1] - 3.4) * 300)})`).join(' ') + (pts.length > 6 ? ' …' : '')], ['色 A／B', 'Fill Color', '塗り > カラー', `${s.color} ／ ${s.color2}`], ['動き', 'Opacity', 'トランスフォーム > 不透明度', { none: 'なし', chase: '順番に点灯（CHASE）', breath: 'ゆっくり明滅' }[s.motion]], ['1周期', 'Duration', '—', `${s.loop}秒`]]; },
  keys: s => [['—', 'POOL_n > 不透明度', 'CHASE のエクスプレッション', `n=${floorLayout(s.layout, s.count).length}・${s.loop}秒で一周`], ['0秒', 'カメラ > 位置（任意）', '少し右', 'ゆっくりカメラを動かすと空間が分かる'], ['8秒', 'カメラ > 位置（任意）', '少し左', 'イージーイーズ']],
  expr: { title: '順番に点灯（各光だまりの不透明度に）', code: 'n = 9;          // 光だまりの数\nloop = 4;       // 一周の秒数\nk = ((time / loop * n - (index - 1)) % n + n) % n;\nlinear(k, 0, 1.1, 100, 12)' },
  practice: { title: '3×3の光だまりが順番に点灯する床', spec: ['先に平面図を描いてから作る', '光だまり1つを3Dで床に寝かせ、9個に複製', '2色を交互に', 'CHASEで順番に点灯（4秒で一周）', '別の構成（LINE・CIRCLEなど）でも1本'], deliver: '08_floor_grid.mp4 ＋ 平面図（画像）', check: ['平面図と映像の配置が一致', '奥ほど小さく見える', '点灯の順番が分かる', '構成ごとの印象の違いを説明できる'] } },

/* ---------------------------------------------------- 09 */
{ id: 'bpm', code: 'BPM', title: 'BPMとループ',
  lead: 'BPM（Beats Per Minute）は1分間の拍の数です。光の切り替えを拍に合わせると、音楽と映像が一体になります。まず「1拍は何秒か」を計算できるようにしましょう。',
  goal: '120BPM・4小節で拍に合わせて点灯する8灯', target: { bpm: 120, fx: 'chase' },
  know: { q: 'BPMとは？', diagram: 'bpm',
    terms: [['拍（ビート）', '音楽の「1、2、3、4」の1つ分。'], ['小節', '4/4拍子では4拍で1小節。'], ['ループ', '同じ映像を継ぎ目なく繰り返すこと。小節の長さに合わせると曲とずれない。'], ['フレーム', '映像の1コマ。30fpsなら1秒＝30フレーム。']],
    field: 'ライブの照明は、曲のBPMに合わせて点滅やチェイスの速さを決めます。照明卓にはタップテンポ（拍に合わせてボタンを押す）機能があります。',
    ae: 'AEでは「1拍の秒数」を計算し、その時刻にキーフレームを打ちます。曲を読み込んだら、再生しながら「*（テンキー）」キーでマーカーを打つと拍の位置が分かります。' },
  atlas: { title: '拍に合わせた演出', items: [
    { name: 'FLASH', desc: '拍で全体が光る', effect: '強いビート', set: { fx: 'flash', div: '1' } },
    { name: 'CHASE', desc: '拍で隣へ移る', effect: '流れ・スピード', set: { fx: 'chase', div: '1' } },
    { name: 'STEP', desc: '拍で45°ずつ回る', effect: 'メカニカル', set: { fx: 'step', div: '1' } },
    { name: '半拍 CHASE', desc: '8分音符で速く', effect: '盛り上がり', set: { fx: 'chase', div: '2' } },
    { name: '小節 FLASH', desc: '小節の頭だけ', effect: '大きな区切り', set: { fx: 'flash', div: '4' } },
    { name: '遅いBPM', desc: '80BPMのCHASE', effect: 'ゆったり', set: { fx: 'chase', bpm: 80 } }] },
  structure: { title: 'よく使うBPMの早見表（30fps）', rows: [['90 BPM', '1拍 0.667秒（20f）', '4小節 10.667秒（320f）'], ['100 BPM', '1拍 0.6秒（18f）', '4小節 9.6秒（288f）'], ['120 BPM', '1拍 0.5秒（15f）', '4小節 8秒（240f）'], ['128 BPM', '1拍 0.469秒（14.06f）', '4小節 7.5秒（225f）'], ['140 BPM', '1拍 0.429秒（12.86f）', '4小節 6.857秒（205.7f）← 割り切れない']] },
  steps: [
    { t: 'BPMを調べる', ae: '曲の情報・タップテンポのアプリ', d: '曲のBPMを確認。分からなければ拍に合わせて画面をタップして測る。', img: simImg('bpm', { fx: 'flash' }, 0) },
    { t: 'ループの長さを計算', ae: '240 × 小節数 ÷ BPM', d: '120BPM・4小節なら8秒＝240フレーム（30fps）。', img: blank('240 × 4 ÷ 120 ＝ 8秒', '8秒 × 30fps ＝ 240フレーム') },
    { t: 'コンポを作る', ae: 'コンポジション > 新規コンポジション', d: '1920×1080、30fps、デュレーション8秒。', img: blank('1920 × 1080 ／ 30fps', 'デュレーション 0;00;08;00') },
    { t: '拍の位置にマーカー', ae: '曲を置いて再生 → テンキー「*」', d: 'または15フレームごとにマーカー。拍の位置が見えるようになる。', img: simImg('bpm', {}, .2) },
    { t: 'キーフレームを打つ', ae: '不透明度：拍の頭100% → 次の拍の直前10%', d: '1拍目のランプは0f、2つ目は15f、3つ目は30f…と1拍ずつずらす。', img: simImg('bpm', { fx: 'chase' }, 1.1) },
    { t: 'BPMで動くエクスプレッション', ae: 'ヌルに「スライダー制御」を追加して名前を BPM に', d: 'BPMを変えるだけで全体の速さが変わる。下のコードを使う。', img: simImg('bpm', { fx: 'step' }, 1.6) }],
  tree: `コンポ「09_BPM」1920×1080 30fps 8秒
├ CTRL（ヌル）　エフェクト：スライダー制御「BPM」＝120
├ LAMP_1〜8　不透明度にエクスプレッション
├ 曲（オーディオ）　マーカー＝拍の位置
└ 背景（黒）`,
  values: s => { const spb = 60 / s.bpm, fps = Number(s.fps), loop = spb * 4 * s.bars, fr = loop * fps;
    return [['BPM', 'BPM', 'CTRL > スライダー制御', `${s.bpm}`], ['1拍の秒数', '—', '60 ÷ BPM', `${spb.toFixed(3)}秒`], ['1拍のフレーム数', '—', '1拍の秒数 × fps', `${(spb * fps).toFixed(2)} f`], ['ループの長さ', 'Duration', 'コンポジション設定', `${loop.toFixed(3)}秒（${s.bars}小節）`], ['ループのフレーム数', '—', '秒 × fps', `${fr.toFixed(2)} f${Math.abs(fr - Math.round(fr)) > .01 ? '（割り切れない→小節数かBPMを調整）' : ''}`], ['フレームレート', 'Frame Rate', 'コンポジション設定', `${fps} fps`], ['キーフレーム間隔', '—', s.div === '4' ? '1小節ごと' : s.div === '2' ? '半拍ごと' : '1拍ごと', `${(spb * (s.div === '4' ? 4 : 1 / Number(s.div)) * fps).toFixed(2)} f`]]; },
  keys: s => { const spb = 60 / s.bpm, fps = Number(s.fps), f = Math.round(spb * fps);
    return [['0f', 'LAMP_1 > 不透明度', '100%', '拍の頭'], [`${f - 1}f`, 'LAMP_1 > 不透明度', '10%', '次の拍の直前'], [`${f}f`, 'LAMP_2 > 不透明度', '100%', '1拍遅れ'], [`${f * 2}f`, 'LAMP_3 > 不透明度', '100%', '2拍遅れ']]; },
  expr: { title: 'BPMに合わせて点灯（各ランプの不透明度に）', code: 'bpm = thisComp.layer("CTRL").effect("BPM")(1);\nbeat = time * bpm / 60;\nn = 8;\nk = ((beat - (index - 1)) % n + n) % n;\nlinear(k, 0, 1, 100, 10)\n\n// STEP回転（回転プロパティに）\n// Math.floor(beat) * 45' },
  practice: { title: '120BPM・4小節で拍に合わせて点灯する8灯', spec: ['ループの秒数とフレーム数を計算してから作る', '8つのランプが1拍ずつ順番に点灯', 'BPMスライダーで速さを変えられるようにする', '好きな曲のBPMでも作ってみる'], deliver: '09_bpm_chase.mp4（8秒・240f）＋ 計算メモ', check: ['ループの最後と最初がつながる', '曲と合わせて再生してずれない', '計算の手順を説明できる'] } },

/* ---------------------------------------------------- 10 */
{ id: 'stage', code: 'STAGE', title: '総合演出：球体＋床＋光束',
  lead: 'これまで作った部品（球体・床・光束）をレイヤーとして重ね、1つの舞台にします。大切なのは「重ねる順番」と、全部の素材を同じ位置・同じ長さで作ることです。',
  goal: '球体・床・光束を重ねた1シーン', target: { guide: false },
  know: { q: '総合演出とは？', diagram: 'stage',
    terms: [['プリコンポーズ', '複数のレイヤーを1つのコンポにまとめること。球体・床・光束をそれぞれまとめると管理しやすい。'], ['重ね順', '上のレイヤーが手前。光束を球体の前と後ろに分けると奥行きが出る。'], ['マスター（MASTER）コンポ', '全部の部品を並べる最終コンポ。'], ['トラックマット', '球体の形で光束を切り抜き、球体の後ろに隠すときに使う。']],
    field: '照明家は「どの明かりを、どの順番で、どれくらい」重ねるかで場面を作ります。全部を明るくするより、主役を1つ決めると伝わりやすくなります。',
    ae: 'AEでは部品ごとにプリコンポにして、MASTERコンポで重ねます。球体の中心は (960, 490)、床との接点は y＝780 に固定すると、どの素材を入れ替えてもずれません。' },
  atlas: { title: 'シーンの組み合わせ例', items: CUES.slice(1, 7).map(c => ({ name: c.name.split(' ')[0], desc: c.name.split(' ')[1], effect: { STRIPE: '球体が主役', FAN: '広がり', GRID: '建築的', CROSS: '緊張感', FOCUS: '視線を集める', PEAK: '全開' }[c.name.split(' ')[0]] || '', set: c.set })) },
  structure: { title: '共通の配置ルール（すべての素材で守る）', rows: [['コンポジション', '1920×1080 / 30fps / 8秒', 'ループの長さは09章で計算'], ['球体の中心', '(960, 490)', 'CC Sphere Radius 290'], ['床との接点', 'y ＝ 780', '接地影の中心もここ'], ['床の四隅', '(440,440) (1480,440) (1920,1080) (0,1080)', 'コーナーピンで合わせる'], ['接地影', '黒い楕円 500×90・ブラー40', '球体のすぐ下のレイヤー'], ['光束の起点', '画面上端 y＝0 付近', '奥と手前で2つのプリコンポ']] },
  steps: [
    { t: 'MASTERコンポを作る', ae: 'コンポジション > 新規', d: '1920×1080・30fps・8秒。黒い平面を一番下に。', img: blank('MASTER', '1920 × 1080 ／ 30fps ／ 8秒') },
    { t: '床を置く', ae: '06・08章の床コンポをドラッグ', d: '描画モード「加算」。', img: simImg('stage', { sphere: 'off', beam: 'off' }) },
    { t: '奥の光束', ae: '03章の光束（BEAM_BACK）', d: '床の上に置く。球体の後ろに来る光。', img: g => { const s = { ...SIMS.stage.def, guide: false, sphere: 'off' }; drawStage(g, s, 1.2); } },
    { t: '接地影と球体', ae: '07章の球体 ＋ 接地影', d: '影 → 球体の順に重ねる。球体の中心 (960,490)。', img: simImg('stage', { beam: 'off' }) },
    { t: '手前の光束', ae: 'BEAM_FRONT を一番上に', d: '球体の手前を横切る光。これで奥行きが出る。', img: simImg('stage', {}) },
    { t: '明るさのバランス', ae: '各プリコンポの不透明度', d: '主役を1つ決め、他は60〜70%に下げる。', img: simImg('stage', { beamL: 45, floorL: 40, sphereL: 100 }, 1.2, '主役＝球体') }],
  tree: `コンポ「MASTER」1920×1080 30fps 8秒
├ 1 BEAM_FRONT（手前の光束）　加算
├ 2 SPHERE（CC Sphere）
├ 3 SHADOW（接地影）
├ 4 BEAM_BACK（奥の光束）　加算
├ 5 FLOOR（ゴボ・光だまり）　加算
└ 6 BG（黒い平面）`,
  values: s => [['球体の模様', 'Texture', 'SPHERE プリコンポ', s.sphere === 'off' ? 'なし' : (OPT.sphere.find(o => o[0] === s.sphere) || [, ''])[1]], ['床のゴボ', 'Gobo', 'FLOOR プリコンポ', s.floor === 'off' ? 'なし' : (OPT.gobo.find(o => o[0] === s.floor) || [, ''])[1]], ['光束', 'Beam', 'BEAM_BACK / FRONT', s.beam === 'off' ? 'なし' : `${s.beam.toUpperCase()} ${s.count}本（奥${Math.ceil(s.count / 2)}・手前${Math.floor(s.count / 2)}）`], ['球体の不透明度', 'Opacity', 'SPHERE', `${s.sphereL}%`], ['床の不透明度', 'Opacity', 'FLOOR', `${s.floorL}%`], ['光束の不透明度', 'Opacity', 'BEAM_BACK / FRONT', `${s.beamL}%`], ['球体の中心', 'Position', 'SPHERE', '960, 490'], ['接地影', 'Ellipse + Blur', 'SHADOW', '500×90 / ブラー40 / y＝780'], ['ループ', 'Duration', 'MASTER', `${s.loop}秒`], ['色', 'Color', '各プリコンポ', `${s.color} ／ 光束 ${s.color2}`]],
  keys: s => [['0秒', 'SPHERE > CC Sphere > Rotation Y', '0°', 'リニア'], [`${s.loop}秒`, 'SPHERE > CC Sphere > Rotation Y', '360°', ''], ['0秒', 'BEAM > 回転', s.motion === 'sweep' ? '−20°' : '0°', 'イージーイーズ'], [`${s.loop / 2}秒`, 'BEAM > 回転', s.motion === 'sweep' ? '20°' : '0°', '']],
  practice: { title: '3つのシーンを作る（導入・展開・ピーク）', spec: ['MASTERコンポを複製して3シーン', '導入：球体だけ／展開：球体＋床／ピーク：全部', 'すべて同じループの長さ（09章で計算）', '各シーンで「主役」を1つ決める'], deliver: '10_scene_intro.mov ／ 10_scene_build.mov ／ 10_scene_peak.mov', check: ['球体と床の位置が3シーンで同じ', '重ね順が正しい（光束が前後に分かれている）', '主役が分かる', 'ループがつながる'] } },

/* ---------------------------------------------------- 11 */
{ id: 'resolume', code: 'RESOLUME', title: '発表会の操作（Resolume）',
  lead: 'Resolume Arena は、映像を楽器のように「演奏」するVJソフトです。AEで作ったループ素材をクリップとして並べ、キーボードで切り替えながら音楽に合わせて操作します。',
  goal: '8つのシーンをキー1〜8で切り替える', target: CUES[3].set,
  know: { q: 'Resolumeとは？', diagram: 'resolume',
    terms: [['クリップ', '1つの映像素材。マスの1つ1つ。'], ['レイヤー', '横の行。上のレイヤーが手前に重なる（AEと同じ考え方）。'], ['カラム（列）', '縦の列。列を押すと、その列のクリップがまとめて再生される＝シーン切り替え。'], ['DXV', 'Resolume用の軽い動画形式。たくさん同時に再生してもカクつきにくい。']],
    field: '照明卓で「キュー」を順番に再生するのと同じように、Resolumeでは列（シーン）を順番に切り替えます。暗転（0キー）も練習しておきます。',
    ae: 'AEから素材を書き出し、Alley（Resolume付属の変換ソフト）でDXVに変換して読み込みます。透明部分がある素材はアルファ付きで書き出します。' },
  atlas: { title: 'キー割り当て（練習用プリセット）', items: CUES.map(c => ({ name: `キー ${c.k}`, desc: c.name, effect: '', set: c.set })) },
  structure: { title: 'AEからResolumeへの書き出し設定', rows: [['透明部分がない素材', 'H.264（MP4）または ProRes 422', 'そのまま読み込める'], ['透明部分がある素材', 'QuickTime ProRes 4444・RGB＋アルファ・ストレート', '光束・球体など'], ['DXVへの変換', 'Alley で DXV3（アルファ付きは「Alpha」を選択）', '再生が軽くなる'], ['サイズ／fps', '1920×1080 ／ 30fps', 'Composition 設定と同じに'], ['ループ', '最後のフレームを書き出さない', '0〜239フレーム（8秒・30fpsの場合）']] },
  steps: [
    { t: 'AEで書き出す', ae: 'コンポジション > レンダーキューに追加', d: '出力モジュール：QuickTime、形式オプション ProRes 4444、チャンネル RGB＋アルファ。', img: blank('レンダーキュー', 'ProRes 4444 ／ RGB＋アルファ') },
    { t: 'DXVに変換', ae: 'Alley を起動 → ファイルをドラッグ', d: 'Codec：DXV3、Quality：Normal。アルファがある素材は Alpha をON。', img: blank('Alley → DXV3', 'Alpha ON（透明部分がある素材）') },
    { t: 'Compositionの設定', ae: 'Composition > Settings', d: '1920×1080。下からBASE・FLOOR・BEAM BACK・SPHERE・BEAM FRONTのレイヤーを作る。', img: g => { bg(g, '#0b0d11'); ['BEAM FRONT', 'SPHERE', 'BEAM BACK', 'FLOOR', 'BASE'].forEach((l, r) => { text(g, l, 40, 110 + r * 90, { size: 30 }); for (let c = 0; c < 4; c++) { g.fillStyle = (c + r) % 3 ? '#232a33' : '#2f5d52'; g.fillRect(300 + c * 160, 60 + r * 90, 140, 70); } }); } },
    { t: 'クリップを並べる', ae: 'ブラウザから素材をマスへドラッグ', d: '1列＝1シーン。シーン1の素材を1列目に縦にそろえる。', img: simImg('resolume', CUES[1].set) },
    { t: 'キーを割り当て', ae: 'Shortcuts > Edit Keyboard', d: '列（Column）をクリックしてキー1〜8を押す。0を暗転（Clear）に。重複がないか確認。', img: simImg('resolume', CUES[4].set, 1.2, 'キー 1〜8 ＝ 列') },
    { t: '出力を確認', ae: 'Output > Fullscreen（または Advanced Output）', d: 'プロジェクターに映して、明るさと位置を本番前に確認。', img: simImg('resolume', CUES[6].set) }],
  tree: `Resolume Composition 1920×1080
├ Layer 5　BEAM FRONT
├ Layer 4　SPHERE
├ Layer 3　BEAM BACK
├ Layer 2　FLOOR
└ Layer 1　BASE
   Column 1〜8 ＝ シーン（キー 1〜8）／ 0 ＝ 暗転`,
  values: () => [['Composition サイズ', 'Composition Size', 'Composition > Settings', '1920×1080'], ['書き出し形式', 'Codec', 'AE 出力モジュール', 'ProRes 4444（アルファあり）／ H.264'], ['チャンネル', 'Channels', 'AE 出力モジュール', 'RGB＋アルファ'], ['カラー', 'Color', 'AE 出力モジュール', 'ストレート（マットなし）'], ['変換', 'DXV3', 'Alley', 'Quality Normal / Alpha'], ['キー割り当て', 'Edit Keyboard', 'Shortcuts', '列ごとに 1〜8、Clear に 0'], ['クリップの再生', 'Transport', 'クリップ設定', 'Loop（ループ）'], ['切り替え', 'Transition', 'レイヤー設定', 'フェード 0.5〜1秒（任意）']],
  keys: () => [['キー 1', 'Column 1', 'INTRO', '静かな光で始める'], ['キー 2〜6', 'Column 2〜6', '展開', '曲の盛り上がりに合わせて'], ['キー 7', 'Column 7', 'PEAK', 'サビ'], ['キー 8 → 0', 'Column 8 → Clear', 'OUTRO → 暗転', '最後は必ず暗転']],
  practice: { title: '8つのシーンをキー1〜8で切り替える', spec: ['10章で作ったシーンを書き出してDXVに変換', 'Resolumeで5レイヤー×8列に並べる', 'キー1〜8と暗転0を割り当てる', '下のキー練習で順番を覚えてから実機で練習'], deliver: 'Resolumeのコンポジションファイル（.avc）＋ キー割り当て表', check: ['キーの重複がない', '暗転と復帰ができる', 'レイヤーの重ね順がAEと同じ', '出力先で確認した'] } },

/* ---------------------------------------------------- 12 */
{ id: 'show', code: 'SHOW', title: '最終課題：光のショー',
  lead: '2〜3分の曲を選び、球体と床面を使った光のショーを制作して、自分でキーを操作しながら発表します。これまでの章で作った部品をすべて使います。',
  goal: '曲に合わせた2〜3分のライブ演出', target: CUES[2].set,
  know: { q: '最終課題とは？', diagram: 'show',
    terms: [['構成', '導入 → 展開 → ピーク → 終幕。強さの差がドラマを作る。'], ['キューシート', 'どの時刻に、どのキーを押し、何を見せたいかを書いた表。'], ['リハーサル', '本番と同じ機材・同じ順番で通して練習すること。'], ['演出意図', 'なぜその光にしたのか。発表で説明できるようにする。']],
    field: '舞台照明では、台本や曲に合わせて「キューシート」を作り、何度もリハーサルして本番に臨みます。',
    ae: '素材はAEで作り、Resolumeで演奏します。完成動画を流すだけでなく、自分でキーを操作することが課題です。' },
  atlas: { title: '発表で使うシーン（キー1〜8）', items: CUES.map(c => ({ name: `キー ${c.k}`, desc: c.name, effect: '', set: c.set })) },
  structure: { title: '評価基準（100点）', rows: [['幾何学・模様', '20点', '反復・対称・余白が意図どおり'], ['光束', '20点', '種類の使い分け・減衰・エッジ'], ['空間（球体＋床）', '20点', '重ね順・位置の統一・遠近感'], ['ループ・BPM', '15点', '継ぎ目がない・曲とずれない'], ['色彩', '15点', '場面ごとの色の意味'], ['操作', '10点', 'キー操作・暗転・トラブル対応']] },
  steps: [
    { t: '曲を選びBPMを測る', ae: '09章', d: '2〜3分の曲。BPMとループの長さを計算。', img: simImg('bpm', { fx: 'flash' }, .1) },
    { t: 'キューシートを書く', ae: '下の表', d: '時刻・場面・キー・演出意図を書く。導入→展開→ピーク→終幕。', img: blank('キューシート', '時刻 ／ 場面 ／ キー ／ 意図') },
    { t: '素材を作る', ae: '02〜10章', d: '球体の模様3種以上、床2種以上、光束3種以上。', img: simImg('stage', { guide: true }) },
    { t: 'Resolumeに組む', ae: '11章', d: '列＝シーン、キー1〜8＋暗転0。', img: simImg('resolume', CUES[5].set) },
    { t: '通しリハーサル', ae: '曲を流しながらキー操作', d: '2回以上。うまくいかない所はキューシートを直す。', img: simImg('stage', CUES[6].set) },
    { t: '発表', ae: '操作＋演出意図の説明', d: '終わったら「なぜこの光にしたか」を1分で説明。', img: simImg('stage', CUES[7].set) }],
  tree: `提出物
├ 曲名・BPM・ループ計算メモ
├ キューシート（CSV）
├ AEプロジェクト（.aep）と書き出した素材
├ Resolume コンポジション（.avc）
└ 発表の録画（任意）`,
  values: () => [['曲の長さ', '—', '—', '2〜3分'], ['球体の模様', 'Texture', '07章', '3種類以上'], ['床の模様', 'Gobo / Pools', '06・08章', '2種類以上'], ['光束', 'Beam', '03〜05章', '3種類以上'], ['シーン数', 'Columns', 'Resolume', '8（キー1〜8）＋ 暗転'], ['ループの長さ', 'Duration', '09章', '曲のBPMに合わせる']],
  keys: () => [['0:00', 'キー 1', '導入', '静かに始める'], ['0:30', 'キー 2〜3', '展開', '要素を増やす'], ['1:15', 'キー 4〜7', 'ピーク', '最も強い場面'], ['2:15', 'キー 8 → 0', '終幕 → 暗転', '余韻を残して終わる']],
  cue: true,
  practice: { title: '曲に合わせた2〜3分のライブ演出', spec: ['導入・展開・ピーク・終幕の4部構成', '球体3種・床2種・光束3種以上の素材', 'キューシートを作り、2回以上リハーサル', '本番では自分でキーを操作'], deliver: '曲名とBPMの計算メモ ／ キューシート（CSV）／ AEプロジェクトと書き出した素材 ／ Resolumeのコンポジション（.avc）', check: ['球体と床の位置が全素材で共通', 'ループの継ぎ目を確認した', '透過と重ね順を確認した', 'キー割り当てを確認した', '外部出力と音量を確認した', '暗転と復帰を練習した'] } }
];
