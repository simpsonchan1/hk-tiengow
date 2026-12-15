/**
 * Authentic Cantonese Tien Gow Chinese Domino SVG Renderer
 * Traditional pip coloring:
 *   - 1-pip & 4-pip: RED (#ef4444)
 *   - 2, 3, 5-pips: WHITE (#f8fafc)
 *   - 6-pip on 天牌 (6-6): 3 RED + 3 WHITE per half (iconic Cantonese Heaven tile)
 *   - 6-pip on other tiles: WHITE
 */

const RED = '#ff3b3b';
const RED_GLOW = '#ff8080';
const WHITE = '#f8fafc';
const WHITE_SHADE = '#cbd5e1';

/**
 * Pip coordinates inside a 60x56 half-box (x: 0..60, y: 0..56)
 */
function getHalfPips(value, isTinSix = false) {
  const rLarge = 7.4;
  const rMed = 5.4;
  const rSmall = 4.9;

  switch (value) {
    case 1:
      return [{ cx: 30, cy: 28, r: rLarge, color: RED }];
    case 2:
      return [
        { cx: 19, cy: 17, r: rMed, color: WHITE },
        { cx: 41, cy: 39, r: rMed, color: WHITE },
      ];
    case 3:
      return [
        { cx: 16, cy: 14, r: rSmall, color: WHITE },
        { cx: 30, cy: 28, r: rSmall, color: WHITE },
        { cx: 44, cy: 42, r: rSmall, color: WHITE },
      ];
    case 4:
      return [
        { cx: 19, cy: 16, r: rMed, color: RED },
        { cx: 41, cy: 16, r: rMed, color: RED },
        { cx: 19, cy: 40, r: rMed, color: RED },
        { cx: 41, cy: 40, r: rMed, color: RED },
      ];
    case 5:
      return [
        { cx: 17, cy: 14, r: rSmall, color: WHITE },
        { cx: 43, cy: 14, r: rSmall, color: WHITE },
        { cx: 30, cy: 28, r: rSmall, color: WHITE },
        { cx: 17, cy: 42, r: rSmall, color: WHITE },
        { cx: 43, cy: 42, r: rSmall, color: WHITE },
      ];
    case 6: {
      const leftColor = isTinSix ? RED : WHITE;
      const rightColor = WHITE;
      return [
        { cx: 19, cy: 12.5, r: rSmall, color: leftColor },
        { cx: 19, cy: 28,   r: rSmall, color: leftColor },
        { cx: 19, cy: 43.5, r: rSmall, color: leftColor },
        { cx: 41, cy: 12.5, r: rSmall, color: rightColor },
        { cx: 41, cy: 28,   r: rSmall, color: rightColor },
        { cx: 41, cy: 43.5, r: rSmall, color: rightColor },
      ];
    }
    default:
      return [];
  }
}

function renderPipsSvg(pips, yOffset) {
  return pips
    .map((p) => {
      const cy = p.cy + yOffset;
      const hi = p.color === RED ? RED_GLOW : '#ffffff';
      const stroke = p.color === RED ? '#991b1b' : WHITE_SHADE;
      return `
        <circle cx="${p.cx}" cy="${cy}" r="${p.r}" fill="${p.color}" stroke="${stroke}" stroke-width="0.9"/>
        <circle cx="${p.cx - p.r * 0.28}" cy="${cy - p.r * 0.28}" r="${p.r * 0.26}" fill="${hi}" opacity="0.65"/>
      `;
    })
    .join('');
}

/**
 * Render a face-up Chinese Domino tile SVG.
 */
export function renderDominoSvg(tile, { className = 'domino-svg' } = {}) {
  const isTin = tile.code === 'tin';
  const topPips = getHalfPips(tile.top, isTin);
  const bottomPips = getHalfPips(tile.bottom, isTin);

  return `<svg class="${className}" viewBox="0 0 60 120" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="ebonyGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#272d38"/>
        <stop offset="45%" stop-color="#141820"/>
        <stop offset="100%" stop-color="#0b0e14"/>
      </linearGradient>
    </defs>
    <rect x="1.5" y="1.5" width="57" height="117" rx="7" fill="url(#ebonyGrad)" stroke="#d4af37" stroke-width="1.6" stroke-opacity="0.55"/>
    <rect x="4" y="4" width="52" height="112" rx="5" fill="none" stroke="#ffffff" stroke-width="0.7" stroke-opacity="0.12"/>
    <line x1="9" y1="60" x2="51" y2="60" stroke="#d4af37" stroke-width="1.2" stroke-opacity="0.45" stroke-linecap="round"/>
    ${renderPipsSvg(topPips, 3)}
    ${renderPipsSvg(bottomPips, 61)}
  </svg>`;
}

/**
 * Render a face-down Chinese Domino tile back SVG.
 */
export function renderDominoBackSvg({ className = 'domino-svg' } = {}) {
  return `<svg class="${className}" viewBox="0 0 60 120" aria-hidden="true" focusable="false">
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
