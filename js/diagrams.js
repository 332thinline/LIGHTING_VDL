'use strict';
/* =========================================================
   解説図（SVG）— 「〜とは何か」を1枚で見せる図
   ========================================================= */
const OR = '#ffb35c', MI = '#a9e4cb', LB = '#a7e8ff';
const svg = (body, h = 300) => `<svg class="dg" viewBox="0 0 640 ${h}" role="img">${body}</svg>`;
const T = (x, y, t, c = '', a = '') => `<text x="${x}" y="${y}" class="${c}" ${a}>${t}</text>`;
const NUM = (x, y, n) => `<circle cx="${x}" cy="${y}" r="11" fill="${OR}"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="n">${n}</text>`;
const GRAD = (id, c, a1 = .85, a2 = .06, h = false) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${c}" stop-opacity="${a1}"/><stop offset="1" stop-color="${c}" stop-opacity="${a2}"/></linearGradient>`;

const DIAGRAMS = {
intro: svg(`<defs>${GRAD('gi', LB)}</defs>
<rect x="40" y="26" width="560" height="9" fill="#3a4048"/>
<rect x="150" y="36" width="40" height="30" rx="4" fill="#4a525c" transform="rotate(-25 170 50)"/>
<polygon points="168,64 184,60 400,236 236,252" fill="url(#gi)"/>
${[...Array(26)].map((_, i) => `<circle cx="${200 + (i * 37) % 170}" cy="${90 + (i * 53) % 140}" r="1.6" fill="#fff" opacity=".55"/>`).join('')}
<line x1="20" y1="246" x2="620" y2="246" stroke="#5a626b" stroke-width="2"/>
<ellipse cx="318" cy="246" rx="96" ry="14" fill="${LB}" opacity=".9"/>
${NUM(118, 52, 1)}${T(134, 30, '光源：光が出る場所')}
${NUM(430, 150, 2)}${T(446, 146, '光束：光の通り道')}${T(446, 168, 'ヘイズ（煙）の粒に当たって', 's')}${T(446, 186, '初めて見える', 's')}
${NUM(430, 268, 3)}${T(446, 274, '照射面：光が当たった床・物')}
${T(40, 290, '※白い点＝ヘイズ。ヘイズが無いと②は見えず、③だけが見える。', 's m')}`),

geometric: svg(`<circle cx="320" cy="150" r="5" fill="${OR}"/>
${[...Array(12)].map((_, i) => `<ellipse cx="320" cy="92" rx="11" ry="40" fill="none" stroke="${i ? LB : OR}" stroke-width="${i ? 2 : 3.5}" transform="rotate(${i * 30} 320 150)"/>`).join('')}
<path d="M 360 60 A 100 100 0 0 1 398 92" fill="none" stroke="${OR}" stroke-width="2" marker-end="url(#ah)"/>
<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="${OR}"/></marker></defs>
${NUM(40, 40, 1)}${T(58, 46, '元の図形を1つだけ描く', 'a')}
${NUM(40, 150, 2)}${T(58, 156, '中心（回転の軸）')}<line x1="200" y1="150" x2="312" y2="150" stroke="${OR}" stroke-dasharray="4 4"/>
${NUM(440, 90, 3)}${T(456, 96, 'リピーターで複製')}${T(456, 118, 'コピー数 12', 's')}${T(456, 138, '回転 360÷12＝30°', 's')}
${T(40, 280, 'ルール：「何を」「何個」「どう動かして」複製するか → 模様が決まる', 's m')}`),

beam: svg(`<defs>${GRAD('gb', '#ffffff', .9, .05, true)}</defs>
<circle cx="70" cy="140" r="12" fill="#fff"/>
<polygon points="70,132 70,148 560,225 560,55" fill="url(#gb)"/>
<line x1="70" y1="140" x2="560" y2="140" stroke="${OR}" stroke-dasharray="6 5" stroke-width="1.5"/>
<path d="M 150 127 A 85 85 0 0 1 150 153" fill="none" stroke="${OR}" stroke-width="2.5"/>
${NUM(40, 108, 1)}${T(30, 180, '光源')}
${NUM(178, 98, 2)}${T(194, 92, 'ビーム角：1本の広がり')}
${NUM(380, 140, 3)}${T(396, 128, '芯：中心が一番明るい', '', '')}
${NUM(470, 54, 4)}${T(486, 40, 'エッジ：ふち')}
${NUM(590, 140, 5)}${T(330, 266, '⑤ 減衰：先へ行くほど暗い')}
<rect x="120" y="256" width="200" height="10" fill="url(#gb)"/>
${T(40, 290, '※横から見た図。上下の線がエッジ、色の薄れ方が減衰。', 's m')}`),

motion: svg(`${['リニア：一定の速さ', 'イージーイーズ：端でゆっくり'].map((lab, k) => {
  const x0 = 30 + k * 310, pts = [...Array(41)].map((_, i) => { const p = i / 40, v = k ? ease(tri(p)) : tri(p); return `${x0 + p * 270},${210 - v * 150}`; }).join(' ');
  return `<rect x="${x0 - 10}" y="40" width="290" height="190" fill="#141820" stroke="#414951"/><polyline points="${pts}" fill="none" stroke="${MI}" stroke-width="3"/>
  ${[0, .5, 1].map(p => `<rect x="${x0 + p * 270 - 6}" y="${210 - tri(p) * 150 - 6}" width="12" height="12" fill="${OR}" transform="rotate(45 ${x0 + p * 270} ${210 - tri(p) * 150})"/>`).join('')}
  ${T(x0, 30, lab, 'b')}${T(x0, 250, '0秒', 's')}${T(x0 + 120, 250, '2秒', 's')}${T(x0 + 250, 250, '4秒', 's')}`;
}).join('')}
${T(30, 286, '◆＝キーフレーム（値を決めた時刻）。グラフの傾き＝動く速さ。', 's m')}`),

laser: svg(`<defs>${GRAD('gl', '#ffffff', .8, .04)}</defs>
<rect x="20" y="20" width="290" height="230" fill="#050608" stroke="#414951"/><rect x="330" y="20" width="290" height="230" fill="#000" stroke="#414951"/>
<polygon points="160,40 172,40 260,240 72,240" fill="url(#gl)"/><circle cx="166" cy="40" r="7" fill="#fff"/>
${[...Array(9)].map((_, i) => `<line x1="475" y1="232" x2="${350 + i * 31}" y2="34" stroke="#3dff7a" stroke-width="2"/>`).join('')}<rect x="462" y="232" width="26" height="12" fill="#2a2f36"/>
${T(30, 272, 'BEAM：太さが広がる・柔らかい', 'b')}${T(340, 272, 'LASER：細いまま・鮮やかな単色', 'b')}
${T(30, 294, '照明器具の光', 's m')}${T(340, 294, '空間を「線」で切る。実機は目に入ると危険', 's m')}`),

gobo: svg(`<defs>${GRAD('gg', '#ffe3b0', .7, .15, true)}</defs>
<circle cx="60" cy="140" r="26" fill="#ffe3b0"/>
<polygon points="86,110 86,170 200,165 200,115" fill="url(#gg)"/>
<rect x="196" y="70" width="10" height="140" fill="#7a828b"/>${[0, 1, 2, 3, 4].map(i => `<rect x="196" y="${82 + i * 26}" width="10" height="12" fill="#ffe3b0"/>`).join('')}
${[0, 1, 2, 3, 4].map(i => `<line x1="206" y1="${88 + i * 26}" x2="300" y2="${120 + i * 10}" stroke="#ffe3b0" stroke-width="4" opacity=".55"/>`).join('')}
<ellipse cx="310" cy="140" rx="14" ry="48" fill="none" stroke="${MI}" stroke-width="3"/>
${[0, 1, 2, 3, 4].map(i => `<line x1="320" y1="${120 + i * 10}" x2="${470 + i * 30}" y2="232" stroke="#ffe3b0" stroke-width="4" opacity=".45"/>`).join('')}
<line x1="380" y1="236" x2="630" y2="236" stroke="#5a626b" stroke-width="2"/>
${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${470 + i * 30}" cy="236" rx="11" ry="4" fill="#ffe3b0"/>`).join('')}
${NUM(60, 200, 1)}${T(28, 232, 'ランプ')}
${NUM(201, 46, 2)}${T(150, 30, 'ゴボ：模様の穴があいた板')}
${NUM(310, 216, 3)}${T(262, 268, 'レンズ：ピント')}
${NUM(620, 206, 4)}${T(450, 268, '床に模様が映る')}
${T(28, 294, 'BEAM＝空間を通る光の形　／　GOBO＝当たった面に出る模様', 's m')}`),

sphere: svg(`<rect x="30" y="70" width="240" height="120" fill="#101318" stroke="${MI}"/>
${[...Array(8)].map((_, i) => `<rect x="${30 + i * 30}" y="70" width="15" height="120" fill="#fff"/>`).join('')}
${T(30, 56, '① 平面テクスチャ（2：1）', 'b')}${T(30, 214, '横 2048 × 縦 1024 px', 's')}${T(30, 236, '左右の端がつながるように作る', 's m')}
<path d="M 285 130 L 360 130" stroke="${OR}" stroke-width="3" marker-end="url(#ah2)"/><defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="${OR}"/></marker></defs>
${T(292, 116, 'CC Sphere', 'a')}
<clipPath id="cs"><circle cx="490" cy="135" r="100"/></clipPath><circle cx="490" cy="135" r="100" fill="#1a1d22"/>
<g clip-path="url(#cs)">${[-3, -2, -1, 0, 1, 2, 3].map(i => `<ellipse cx="490" cy="135" rx="${Math.abs(Math.sin(i * .42)) * 100 + 4}" ry="100" fill="none" stroke="#fff" stroke-width="${12 * Math.cos(i * .42)}"/>`).join('')}</g>
<circle cx="490" cy="135" r="100" fill="none" stroke="#5a626b"/>
${T(400, 56, '② 球に巻き付く', 'b')}${T(408, 262, '縦縞 → スイカのような経線', 's')}${T(408, 284, '上下（極）に模様が集まる', 's m')}`),

floor: svg(`<rect x="30" y="40" width="200" height="200" fill="#101318" stroke="#414951"/>
${[0, 1, 2].map(i => [0, 1, 2].map(j => `<circle cx="${80 + j * 50}" cy="${90 + i * 50}" r="14" fill="${LB}" opacity=".85"/>`).join('')).join('')}
${T(30, 28, '① 平面図（真上から）', 'b')}${T(84, 262, '▼ 客席', 's m')}
<path d="M 250 140 L 320 140" stroke="${OR}" stroke-width="3" marker-end="url(#ah3)"/><defs><marker id="ah3" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="${OR}"/></marker></defs>
<polygon points="420,70 560,70 630,250 340,250" fill="#171b21" stroke="#414951"/>
${[[0, 448, 92, 10, 4], [1, 490, 92, 10, 4], [2, 532, 92, 10, 4], [0, 425, 145, 18, 7], [1, 490, 145, 18, 7], [2, 555, 145, 18, 7], [0, 395, 220, 30, 11], [1, 490, 220, 30, 11], [2, 585, 220, 30, 11]].map(a => `<ellipse cx="${a[1]}" cy="${a[2]}" rx="${a[3]}" ry="${a[4]}" fill="${LB}" opacity=".85"/>`).join('')}
${T(360, 28, '② カメラから見た床（パース）', 'b')}${T(340, 286, '奥ほど小さく・つぶれて・上に見える', 's m')}`),

bpm: svg(`<rect x="30" y="60" width="580" height="90" fill="#141820" stroke="#414951"/>
${[0, 1, 2, 3, 4].map(i => `<line x1="${30 + i * 145}" y1="60" x2="${30 + i * 145}" y2="150" stroke="${i % 4 ? '#5a626b' : MI}" stroke-width="${i % 4 ? 1 : 3}"/>`).join('')}
${[0, 1, 2, 3].map(i => `<rect x="${30 + i * 145 - 7}" y="98" width="14" height="14" fill="${OR}" transform="rotate(45 ${30 + i * 145} 105)"/>${T(50 + i * 145, 85, (i + 1) + '拍目', 's')}`).join('')}
${T(30, 40, '4/4拍子の1小節＝4拍', 'b')}
${T(30, 190, '1拍の秒数　＝ 60 ÷ BPM', 'b')}${T(330, 190, '例）120BPM → 0.5秒', 's m')}
${T(30, 222, 'ループ秒数 ＝ 240 × 小節数 ÷ BPM', 'b')}${T(330, 222, '例）120BPM・4小節 → 8秒', 's m')}
${T(30, 254, 'フレーム数 ＝ 秒数 × fps', 'b')}${T(330, 254, '例）8秒 × 30fps → 240フレーム', 's m')}`),

stage: svg(`${['6 背景（黒）', '5 床面（ゴボ・光だまり）', '4 奥の光束', '3 接地影', '2 球体', '1 手前の光束'].map((t, i) => `<g transform="translate(${60 + i * 26},${230 - i * 34})"><polygon points="0,0 260,0 300,-22 40,-22" fill="${['#111', '#1e2a30', '#2c2a22', '#0b0b0b', '#23303a', '#3a3424'][i]}" stroke="${i === 4 ? LB : '#5a626b'}"/></g>${T(410, 222 - i * 34, t, i === 4 ? 'b' : '')}`).join('')}
${T(40, 30, '上にあるレイヤーほど手前に見える（AEのタイムラインと同じ順番）', 's m')}
${T(40, 286, '光束を球体の前と後ろに分けると、球体が光の中にある立体感が出る', 's')}`),

resolume: svg(`<rect x="20" y="30" width="600" height="200" fill="#141820" stroke="#414951"/>
${['BEAM 手前', 'SPHERE 球体', 'BEAM 奥', 'FLOOR 床'].map((l, r) => `${T(28, 72 + r * 44, l, 's')}${[...Array(6)].map((_, c) => `<rect x="${150 + c * 76}" y="${52 + r * 44}" width="68" height="34" rx="4" fill="${(c + r) % 3 ? '#232a33' : '#2f5d52'}" stroke="#414951"/>`).join('')}`).join('')}
${[...Array(6)].map((_, c) => T(176 + c * 76, 46, 'COL ' + (c + 1), 's')).join('')}
${T(20, 254, '横の行＝レイヤー（重なり）　縦の列＝シーン', 'b')}${T(20, 280, '列ごとにキー1〜8を割り当て、押すと列の素材がまとめて切り替わる', 's m')}`),

show: svg(`${[['導入', 0, 90, .3], ['展開', 90, 230, .55], ['ピーク', 230, 470, 1], ['終幕', 470, 600, .25]].map(a => `<rect x="${20 + a[1]}" y="${200 - a[3] * 130}" width="${a[2] - a[1] - 4}" height="${a[3] * 130}" fill="${MI}" opacity="${.25 + a[3] * .5}"/>${T(26 + a[1], 228, a[0], 'b')}`).join('')}
<line x1="20" y1="200" x2="620" y2="200" stroke="#5a626b"/>
${['0:00', '0:30', '1:15', '2:15', '2:45'].map((t, i) => T([20, 110, 250, 490, 590][i], 252, t, 's')).join('')}
${T(20, 40, '高さ＝演出の強さ（明るさ・本数・速さ）', 's m')}
${T(20, 282, '強い場面を続けると慣れてしまう。「弱→強→弱」の差が印象を作る', 's')}`)
};
