/**
 * Classic Cantonese Tien Gow Cheat Sheet (出貓紙) — Bilingual (繁體中文 / Easy English)
 * Modeled directly on the classic Hong Kong 2-band reference chart:
 *   - Top Band (Yellow "Civil / 文子"): Heaven, Earth, Man, Harmony | Plum, Long 3, Bench, Axe, Red 10, Tall 7, Low 6
 *   - Bottom Band (Blue "Military / 武子"):
 *       Mil 9 (under Heaven), Mil 8 (under Earth), Mil 7 (under Man), Big 6, Mil 5 (under Harmony), Rooster 3
 *     + Dedicated right-hand "👑 Supreme Pair = Big 6 + Rooster 3" Combo Showcase!
 */
import { ALL_TILES } from '../shared/tiengow-rules.js';
import { isEn } from '../shared/i18n.js';
import { renderDominoSvg } from './domino-svg.js';

const findTile = (code, copy = 1) => ALL_TILES.find((t) => t.code === code && t.copy === copy);

// Columns 1..13 align Civil (top) directly over Military (bottom)
const TOP_CIVIL_COLS = [
  { col: 1,  code: 'tin',     label: '天',     sub: '',         enLabel: 'Heaven',  enSub: '#1 Civil', big4: true },
  { col: 2,  code: 'dei',     label: '地',     sub: '',         enLabel: 'Earth',   enSub: '#2 Civil', big4: true },
  { col: 3,  code: 'yan',     label: '人',     sub: '',         enLabel: 'Man',     enSub: '#3 Civil', big4: true },
  // col 4 open on top (Big 6 sits on bottom)
  { col: 5,  code: 'go',      label: '鵝',     sub: '(和)',     enLabel: 'Harmony', enSub: '#4 Civil', big4: true },
  // col 6 open on top (Rooster 3 sits on bottom)
  { col: 7,  code: 'mui',     label: '梅',     sub: '',         enLabel: 'Plum',    enSub: '#5' },
  { col: 8,  code: 'cheung3', label: '長衫',   sub: '(長三)',   enLabel: 'Long 3',  enSub: '#6' },
  { col: 9,  code: 'bandang', label: '板凳',   sub: '',         enLabel: 'Bench',   enSub: '#7' },
  { col: 10, code: 'futau',   label: '斧頭',   sub: '(虎頭)',   enLabel: 'Axe',     enSub: '#8' },
  { col: 11, code: 'hung10',  label: '紅頭十', sub: '',         enLabel: 'Red 10',  enSub: '#9' },
  { col: 12, code: 'go7',     label: '高腳七', sub: '',         enLabel: 'Tall 7',  enSub: '#10' },
  { col: 13, code: 'ling6',   label: '拎冧六', sub: '(紅椎六)', enLabel: 'Low 6',   enSub: '#11' },
];

const BOTTOM_MIL_COLS = [
  { col: 1, codes: ['m9_36', 'm9_45'], label: '武九',   sub: '配天=天九', enLabel: 'Mil 9',     enSub: '+Heaven=H9', isSupremePart: false },
  { col: 2, codes: ['m8_26', 'm8_35'], label: '武八',   sub: '配地=地八', enLabel: 'Mil 8',     enSub: '+Earth=E8',  isSupremePart: false },
  { col: 3, codes: ['m7_25', 'm7_34'], label: '武七',   sub: '配人=人七', enLabel: 'Mil 7',     enSub: '+Man=M7',    isSupremePart: false },
  { col: 4, codes: ['m6_24'],          label: '大頭六', sub: '(大雞六)',  enLabel: 'Big 6',     enSub: '(2+4)',      isSupremePart: true },
  { col: 5, codes: ['m5_23', 'm5_14'], label: '武五',   sub: '配鵝=和五', enLabel: 'Mil 5',     enSub: '+Harm.=H5',  isSupremePart: false },
  { col: 6, codes: ['m3_12'],          label: '山雞',   sub: '(三雞)',    enLabel: 'Rooster 3', enSub: '(1+2)',      isSupremePart: true },
];

export function renderDockedCheatSheetHtml() {
  const en = isEn();

  const civilCells = TOP_CIVIL_COLS.map((c) => {
    const t = findTile(c.code, 1);
    const lbl = en ? c.enLabel : c.label;
    const sub = en ? c.enSub : c.sub;
    return `
      <div class="hkc-cell hkc-civil ${c.big4 ? 'is-big4' : ''}" style="grid-column:${c.col}">
        <div class="hkc-head">
          <span class="hkc-name">${lbl}</span>
          ${sub ? `<span class="hkc-sub">${sub}</span>` : ''}
        </div>
        <div class="hkc-tile-pair">
          ${renderDominoSvg(t, { className: 'hkc-domino' })}
          <span class="hkc-x2" aria-label="${en ? '2 copies each' : '每款兩隻'}">×2</span>
        </div>
      </div>
    `;
  }).join('');

  const milCells = BOTTOM_MIL_COLS.map((m) => {
    const lbl = en ? m.enLabel : m.label;
    const sub = en ? m.enSub : m.sub;
    const tilesHtml = m.codes
      .map((code) => renderDominoSvg(findTile(code, 1), { className: 'hkc-domino-sm' }))
      .join('');
    return `
      <div class="hkc-cell hkc-mil ${m.isSupremePart ? 'is-supreme-part' : ''}" style="grid-column:${m.col}">
        <div class="hkc-mil-stack">${tilesHtml}</div>
        <div class="hkc-foot">
          <span class="hkc-name">${lbl}</span>
          <span class="hkc-sub">${sub}</span>
        </div>
      </div>
    `;
  }).join('');

  const bigSix = findTile('m6_24', 1);
  const chickenThree = findTile('m3_12', 1);

  return `
    <div class="hkc-board">
      <!-- TOP BAND: Civil (文子) -->
      <div class="hkc-band hkc-band-civil">
        <div class="hkc-band-label civil">${en ? 'CIV<br>IL' : '文<br>子'}</div>
        <div class="hkc-grid hkc-grid-top">${civilCells}</div>
      </div>

      <!-- BOTTOM BAND: Military (武子) + Supreme Showcase on right -->
      <div class="hkc-band hkc-band-mil">
        <div class="hkc-band-label mil">${en ? 'MIL<br>IT.' : '武<br>子'}</div>
        <div class="hkc-grid hkc-grid-bottom">
          ${milCells}

          <!-- Right-side Supreme Showcase (cols 7..13) -->
          <div class="hkc-supreme-panel" style="grid-column: 7 / 14">
            <div class="hkc-supreme-formula">
              <div class="hkc-sf-tile">
                ${renderDominoSvg(bigSix, { className: 'hkc-domino-sm' })}
                <span>${en ? 'Big 6<br><small>(2+4)</small>' : '大頭六<br><small>(大雞六 2+4)</small>'}</span>
              </div>
              <span class="hkc-sf-op">＋</span>
              <div class="hkc-sf-tile">
                ${renderDominoSvg(chickenThree, { className: 'hkc-domino-sm' })}
                <span>${en ? 'Rooster 3<br><small>(1+2)</small>' : '山雞<br><small>(三雞 1+2)</small>'}</span>
              </div>
              <span class="hkc-sf-op">＝</span>
              <div class="hkc-sf-result">
                <div class="hkc-sf-title">${en ? '👑 Supreme Pair' : '👑 至尊（武尊）'}</div>
                <div class="hkc-sf-tags">
                  <span class="cs-pill gold">${en ? 'Unbeatable Lead' : '先出無敵'}</span>
                  <span class="cs-pill red">${en ? 'Instant Bonus' : '即時賀尊'}</span>
                  <span class="cs-pill gold">${en ? 'Finish ×2' : '至尊結 ×2'}</span>
                  <span class="cs-pill muted">${en ? 'Cannot Follow-Beat' : '跟牌不可打人'}</span>
                </div>
              </div>
            </div>
            <div class="hkc-quick-facts">
              ${
                en
                  ? `<span><strong>4 Mixed Combos:</strong> Heaven+9 = <b>Heaven 9</b> | Earth+8 = <b>Earth 8</b> | Man+7 = <b>Man 7</b> | Harmony+5 = <b>Harmony 5</b> (2 / 3 / 4-tile Grand Quartet)</span>
                     <span><strong>Golden Rules:</strong> Civil only beats Civil · Military only beats Military · <b>4 Tricks = Break Even · 0 Tricks = -5 · Cannot win final 1-tile trick on 0 Tricks</b></span>`
                  : `<span><strong>四大文武配：</strong>天配九＝<b>天九</b>｜地配八＝<b>地八</b>｜人配七＝<b>人七</b>｜鵝配五＝<b>和五</b>（可組 2支 / 3支 / 4支賀四大）</span>
                     <span><strong>口訣：</strong>天地人和，梅長板斧，紅頭十，高腳七，拎冧六 ｜ <b>4棟打和・0棟輸5・尾巡0棟禁單結</b></span>`
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Standalone Downloadable SVG Cheat Sheet (matches current language!)
 */
export function buildDownloadableChartSvg() {
  const en = isEn();
  const w = 1420;
  const h = 680;
  let body = '';

  const extractInner = (tile) =>
    renderDominoSvg(tile)
      .replace('<svg class="domino-svg" viewBox="0 0 60 120" aria-hidden="true" focusable="false">', '')
      .replace('</svg>', '');

  // Yellow Civil Banner
  body += `<rect x="24" y="88" width="54" height="270" rx="8" fill="#facc15"/>`;
  body += `<text x="51" y="216" text-anchor="middle" fill="#18181b" font-size="${en ? 16 : 22}" font-weight="900">${en ? 'CIV' : '文'}</text>`;
  body += `<text x="51" y="246" text-anchor="middle" fill="#18181b" font-size="${en ? 16 : 22}" font-weight="900">${en ? 'IL' : '子'}</text>`;
  body += `<rect x="78" y="88" width="1316" height="40" rx="6" fill="#fef08a" fill-opacity="0.92"/>`;

  TOP_CIVIL_COLS.forEach((c) => {
    const x = 86 + (c.col - 1) * 100;
    const t = findTile(c.code, 1);
    const lbl = en ? c.enLabel : c.label;
    const sub = en ? c.enSub : c.sub;
    body += `<text x="${x + 44}" y="110" text-anchor="middle" fill="#18181b" font-size="${en ? 14 : 16}" font-weight="900">${lbl}</text>`;
    if (sub) {
      body += `<text x="${x + 44}" y="124" text-anchor="middle" fill="#3f3f46" font-size="11" font-weight="700">${sub}</text>`;
    }
    body += `<g transform="translate(${x + 17}, 136) scale(0.88)">${extractInner(t)}</g>`;
    body += `<g transform="translate(${x + 17}, 248) scale(0.88)">${extractInner(t)}</g>`;
  });

  // Periwinkle Military Banner
  body += `<rect x="24" y="378" width="54" height="276" rx="8" fill="#818cf8"/>`;
  body += `<text x="51" y="508" text-anchor="middle" fill="#0f172a" font-size="${en ? 15 : 22}" font-weight="900">${en ? 'MIL' : '武'}</text>`;
  body += `<text x="51" y="538" text-anchor="middle" fill="#0f172a" font-size="${en ? 15 : 22}" font-weight="900">${en ? 'IT.' : '子'}</text>`;
  body += `<rect x="78" y="612" width="608" height="42" rx="6" fill="#a5b4fc" fill-opacity="0.92"/>`;

  BOTTOM_MIL_COLS.forEach((m) => {
    const x = 86 + (m.col - 1) * 100;
    const lbl = en ? m.enLabel : m.label;
    const sub = en ? m.enSub : m.sub;
    if (m.codes.length === 2) {
      body += `<g transform="translate(${x + 17}, 386) scale(0.88)">${extractInner(findTile(m.codes[0], 1))}</g>`;
      body += `<g transform="translate(${x + 17}, 498) scale(0.88)">${extractInner(findTile(m.codes[1], 1))}</g>`;
    } else {
      body += `<g transform="translate(${x + 17}, 442) scale(0.88)">${extractInner(findTile(m.codes[0], 1))}</g>`;
    }
    body += `<text x="${x + 44}" y="631" text-anchor="middle" fill="#0f172a" font-size="${en ? 14 : 16}" font-weight="900">${lbl}</text>`;
    body += `<text x="${x + 44}" y="648" text-anchor="middle" fill="#1e1b4b" font-size="11" font-weight="700">${sub}</text>`;
  });

  const bigSix = findTile('m6_24', 1);
  const chickenThree = findTile('m3_12', 1);
  body += `
    <g transform="translate(706, 386)">
      <rect x="0" y="0" width="688" height="266" rx="16" fill="#23160a" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="26" y="38" fill="#fde68a" font-size="${en ? 22 : 24}" font-weight="900">${en ? '👑 Supreme Pair = Big 6 (2+4) + Rooster 3 (1+2)' : '👑 至尊（武尊）＝ 大頭六（大雞六）＋ 山雞（三雞）'}</text>
      <g transform="translate(28, 62) scale(0.95)">${extractInner(bigSix)}</g>
      <text x="56" y="196" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="800">${en ? 'Big 6 (2+4)' : '大頭六 (大雞六)'}</text>
      <text x="114" y="128" text-anchor="middle" fill="#fde68a" font-size="30" font-weight="900">＋</text>
      <g transform="translate(142, 62) scale(0.95)">${extractInner(chickenThree)}</g>
      <text x="170" y="196" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="800">${en ? 'Rooster 3 (1+2)' : '山雞 (三雞)'}</text>
      <text x="242" y="96" fill="#fef08a" font-size="${en ? 16 : 18}" font-weight="800">${en ? '• Unbeatable when LED first — nobody can beat it!' : '• 先出無敵，全場無人打到！'}</text>
      <text x="242" y="128" fill="#fca5a5" font-size="${en ? 16 : 18}" font-weight="800">${en ? '• Instant Supreme Bonus · Final Trick Finish ×2!' : '• 即時「賀尊」收分 · 至尊結 ×2！'}</text>
      <text x="242" y="160" fill="#cbd5e1" font-size="15">${en ? '• Note: Cannot beat when following (must lead first)' : '• 注意：跟牌時唔可以打人（必須先出）'}</text>
      <text x="242" y="210" fill="#5eead4" font-size="15" font-weight="700">${en ? '4 Mixed Combos: Heaven 9 > Earth 8 > Man 7 > Harmony 5 (2/3/4 tiles)' : '四大文武配：天九 ＞ 地八 ＞ 人七 ＞ 和五（可出 2 / 3 / 4 支）'}</text>
      <text x="242" y="238" fill="#94a3b8" font-size="14">${en ? '4 Tricks = Break Even · 0 Tricks = -5 · No 1-tile win on 0 Tricks' : '4棟打和・0棟食白果輸5・尾巡0棟不可單支結'}</text>
    </g>
  `;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#07130f"/>
  <text x="710" y="42" text-anchor="middle" fill="#fde68a" font-size="28" font-weight="900" font-family="sans-serif">${en ? '🀄 SKY-9 TIEN GOW · Visual Cheat Sheet (Civil, Military & Supreme Pair)' : '🀄 香港天九館・經典文武出貓紙（連大頭六・山雞・至尊）'}</text>
  <text x="710" y="70" text-anchor="middle" fill="#5eead4" font-size="15" font-weight="700" font-family="sans-serif">${en ? 'Civil Suit Order: Heaven > Earth > Man > Harmony > Plum > Long 3 > Bench > Axe > Red 10 > Tall 7 > Low 6' : '口訣：「天地人和，梅長板斧，紅頭十，高腳七，拎冧六」'}</text>
  ${body}
</svg>`;
}
