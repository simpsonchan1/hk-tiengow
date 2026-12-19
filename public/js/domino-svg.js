/**
 * Authentic Cantonese Tien Gow Chinese Domino SVG Renderer — Multi-Skin Edition
 * Supports 4 collectible Tile Skins:
 *   - classic_ebony  (經典黑檀象牙 / Classic Obsidian Bone)
 *   - imperial_jade  (翡翠玉骨牌 / Imperial Burmese Jade + Nano Banana jade back)
 *   - gold_dragon    (黑金龍紋御牌 / 24K Gold Dragon + Nano Banana dragon back)
 *   - neon_hk        (賽博港風霓虹牌 / HK Cyberpunk Neon + Nano Banana cyber back)
 */

const RED = '#ff3b3b';
const RED_GLOW = '#ff8080';
const WHITE = '#f8fafc';
const WHITE_SHADE = '#cbd5e1';

let activeTileSkin = 'classic_ebony';

export function setActiveTileSkin(skinId) {
  activeTileSkin = skinId || 'classic_ebony';
}

export function getActiveTileSkin() {
  return activeTileSkin;
}

const SKIN_THEMES = {
  classic_ebony: {
    grad: ['#272d38', '#141820', '#0b0e14'],
    border: '#d4af37',
    borderOpacity: '0.58',
    innerStroke: '#ffffff',
    innerOpacity: '0.12',
    divider: '#d4af37',
    dividerOpacity: '0.45',
    redPip: '#ff3b3b',
    redStroke: '#991b1b',
    whitePip: '#f8fafc',
    whiteStroke: '#cbd5e1',
    backImg: null,
  },
  imperial_jade: {
    grad: ['#21724f', '#124530', '#08261a'],
    border: '#f3d078',
    borderOpacity: '0.88',
    innerStroke: '#86efac',
    innerOpacity: '0.32',
    divider: '#f3d078',
    dividerOpacity: '0.72',
    redPip: '#ff3547',
    redStroke: '#7f1d1d',
    whitePip: '#fefce8',
    whiteStroke: '#bbf7d0',
    accentSheen: true,
    backImg: '/assets/tiles/back_jade.jpg',
    backBorder: '#f3d078',
  },
  gold_dragon: {
    grad: ['#241d12', '#100d09', '#050403'],
    border: '#fbbf24',
    borderOpacity: '0.95',
    innerStroke: '#fde68a',
    innerOpacity: '0.48',
    divider: '#fbbf24',
    dividerOpacity: '0.85',
    redPip: '#ff3b3b',
    redStroke: '#b45309',
    whitePip: '#fffbeb',
    whiteStroke: '#d97706',
    cornerGold: true,
    backImg: '/assets/tiles/back_gold_dragon.jpg',
    backBorder: '#fbbf24',
  },
  neon_hk: {
    grad: ['#171e3d', '#0b0f24', '#050712'],
    borderGrad: ['#22d3ee', '#f472b6'],
    border: '#22d3ee',
    borderOpacity: '0.95',
    innerStroke: '#f472b6',
    innerOpacity: '0.38',
    divider: '#22d3ee',
    dividerOpacity: '0.8',
    redPip: '#ff2e63',
    redStroke: '#fda4af',
    whitePip: '#ecfeff',
    whiteStroke: '#22d3ee',
    cyberTicks: true,
    backImg: '/assets/tiles/back_neon_hk.jpg',
    backBorder: '#22d3ee',
  },
};

function getHalfPips(value, isTinSix = false, theme = SKIN_THEMES.classic_ebony) {
  const rLarge = 7.4;
  const rMed = 5.4;
  const rSmall = 4.9;
  const R = theme.redPip;
  const W = theme.whitePip;

  switch (value) {
    case 1:
      return [{ cx: 30, cy: 28, r: rLarge, isRed: true, color: R }];
    case 2:
      return [
        { cx: 19, cy: 17, r: rMed, isRed: false, color: W },
        { cx: 41, cy: 39, r: rMed, isRed: false, color: W },
      ];
    case 3:
      return [
        { cx: 16, cy: 14, r: rSmall, isRed: false, color: W },
        { cx: 30, cy: 28, r: rSmall, isRed: false, color: W },
        { cx: 44, cy: 42, r: rSmall, isRed: false, color: W },
      ];
    case 4:
      return [
        { cx: 19, cy: 16, r: rMed, isRed: true, color: R },
        { cx: 41, cy: 16, r: rMed, isRed: true, color: R },
        { cx: 19, cy: 40, r: rMed, isRed: true, color: R },
        { cx: 41, cy: 40, r: rMed, isRed: true, color: R },
      ];
    case 5:
      return [
        { cx: 17, cy: 14, r: rSmall, isRed: false, color: W },
        { cx: 43, cy: 14, r: rSmall, isRed: false, color: W },
        { cx: 30, cy: 28, r: rSmall, isRed: false, color: W },
        { cx: 17, cy: 42, r: rSmall, isRed: false, color: W },
        { cx: 43, cy: 42, r: rSmall, isRed: false, color: W },
      ];
    case 6: {
      const leftRed = isTinSix;
      return [
        { cx: 19, cy: 12.5, r: rSmall, isRed: leftRed, color: leftRed ? R : W },
        { cx: 19, cy: 28,   r: rSmall, isRed: leftRed, color: leftRed ? R : W },
        { cx: 19, cy: 43.5, r: rSmall, isRed: leftRed, color: leftRed ? R : W },
        { cx: 41, cy: 12.5, r: rSmall, isRed: false, color: W },
        { cx: 41, cy: 28,   r: rSmall, isRed: false, color: W },
        { cx: 41, cy: 43.5, r: rSmall, isRed: false, color: W },
      ];
    }
    default:
      return [];
  }
}

function renderPipsSvg(pips, yOffset, theme) {
  return pips
    .map((p) => {
      const cy = p.cy + yOffset;
      const hi = p.isRed ? RED_GLOW : '#ffffff';
      const stroke = p.isRed ? theme.redStroke : theme.whiteStroke;
      return `
        <circle cx="${p.cx}" cy="${cy}" r="${p.r}" fill="${p.color}" stroke="${stroke}" stroke-width="0.95"/>
        <circle cx="${p.cx - p.r * 0.28}" cy="${cy - p.r * 0.28}" r="${p.r * 0.26}" fill="${hi}" opacity="0.68"/>
      `;
    })
    .join('');
}

/**
 * Render a face-up Chinese Domino tile SVG using the active (or specified) tile skin.
 */
export function renderDominoSvg(tile, { className = 'domino-svg', skinId = null } = {}) {
  const sid = skinId && SKIN_THEMES[skinId] ? skinId : (SKIN_THEMES[activeTileSkin] ? activeTileSkin : 'classic_ebony');
  const th = SKIN_THEMES[sid];
  const isTin = tile.code === 'tin';
  const topPips = getHalfPips(tile.top, isTin, th);
  const bottomPips = getHalfPips(tile.bottom, isTin, th);
  const gradId = `tgGrad_${sid}`;
  const rimGradId = `tgRim_${sid}`;
  const borderStroke = th.borderGrad ? `url(#${rimGradId})` : th.border;

  const extraDecor = th.accentSheen
    ? `<path d="M5 10 L55 34 L55 50 L5 26 Z" fill="#a7f3d0" opacity="0.09"/>
       <circle cx="30" cy="60" r="2.2" fill="#fde68a" opacity="0.85"/>`
    : th.cornerGold
      ? `<path d="M6 12 L6 6 L12 6 M48 6 L54 6 L54 12 M6 108 L6 114 L12 114 M48 114 L54 114 L54 108" fill="none" stroke="#fde68a" stroke-width="1.3" opacity="0.85"/>
         <polygon points="30,57 34,60 30,63 26,60" fill="#fbbf24" opacity="0.9"/>`
      : th.cyberTicks
        ? `<path d="M5 14 L5 5 L14 5 M46 5 L55 5 L55 14 M5 106 L5 115 L14 115 M46 115 L55 115 L55 106" fill="none" stroke="#22d3ee" stroke-width="1.4" opacity="0.9"/>
           <rect x="25" y="58.5" width="10" height="3" rx="1.5" fill="#f472b6" opacity="0.9"/>`
        : '';

  return `<svg class="${className} tile-skin-${sid}" viewBox="0 0 60 120" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${th.grad[0]}"/>
        <stop offset="48%" stop-color="${th.grad[1]}"/>
        <stop offset="100%" stop-color="${th.grad[2]}"/>
      </linearGradient>
      ${th.borderGrad ? `
      <linearGradient id="${rimGradId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${th.borderGrad[0]}"/>
        <stop offset="100%" stop-color="${th.borderGrad[1]}"/>
      </linearGradient>` : ''}
    </defs>
    <rect x="1.5" y="1.5" width="57" height="117" rx="7" fill="url(#${gradId})" stroke="${borderStroke}" stroke-width="1.9" stroke-opacity="${th.borderOpacity}"/>
    <rect x="4.2" y="4.2" width="51.6" height="111.6" rx="4.8" fill="none" stroke="${th.innerStroke}" stroke-width="0.75" stroke-opacity="${th.innerOpacity}"/>
    <line x1="9" y1="60" x2="51" y2="60" stroke="${th.divider}" stroke-width="1.25" stroke-opacity="${th.dividerOpacity}" stroke-linecap="round"/>
    ${extraDecor}
    ${renderPipsSvg(topPips, 3, th)}
    ${renderPipsSvg(bottomPips, 61, th)}
  </svg>`;
}

/**
 * Render a face-down Chinese Domino tile back SVG (uses Nano Banana bespoke art for collectible skins!).
 */
export function renderDominoBackSvg({ className = 'domino-svg', skinId = null } = {}) {
  const sid = skinId && SKIN_THEMES[skinId] ? skinId : (SKIN_THEMES[activeTileSkin] ? activeTileSkin : 'classic_ebony');
  const th = SKIN_THEMES[sid];

  if (th.backImg) {
    const clipId = `tgBackClip_${sid}`;
    return `<svg class="${className} tile-skin-${sid}" viewBox="0 0 60 120" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="${clipId}">
          <rect x="2" y="2" width="56" height="116" rx="6.5"/>
        </clipPath>
      </defs>
      <rect x="1.5" y="1.5" width="57" height="117" rx="7" fill="${th.grad[1]}"/>
      <image href="${th.backImg}" x="2" y="2" width="56" height="116" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>
      <rect x="1.5" y="1.5" width="57" height="117" rx="7" fill="none" stroke="${th.backBorder || th.border}" stroke-width="2" stroke-opacity="0.9"/>
    </svg>`;
  }

  return `<svg class="${className} tile-skin-classic_ebony" viewBox="0 0 60 120" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="backCrimson" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8b1e24"/>
        <stop offset="100%" stop-color="#4e0f14"/>
      </linearGradient>
    </defs>
    <rect x="1.5" y="1.5" width="57" height="117" rx="7" fill="url(#backCrimson)" stroke="#d4af37" stroke-width="1.8" stroke-opacity="0.78"/>
    <rect x="6.5" y="6.5" width="47" height="107" rx="4" fill="none" stroke="#f5d076" stroke-width="1" stroke-opacity="0.45"/>
    <polygon points="30,24 44,60 30,96 16,60" fill="none" stroke="#f5d076" stroke-width="1.2" stroke-opacity="0.5"/>
    <circle cx="30" cy="60" r="8" fill="#d4af37" fill-opacity="0.22" stroke="#f5d076" stroke-width="1.1" stroke-opacity="0.65"/>
    <text x="30" y="64" text-anchor="middle" fill="#f5d076" font-size="11" font-weight="700" font-family="serif" opacity="0.85">天</text>
  </svg>`;
}
