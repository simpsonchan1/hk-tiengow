/**
 * Unlockable Table Themes & Tile Skins System (可解鎖牌枱皮膚 & 骨牌皮膚)
 * Local-persistent career progress engine ready for 1:1 Steam Achievements & Steam Cloud sync!
 */
import { isEn } from './i18n.js';

const CAREER_KEY = 'tg_career_v1';
const EQUIP_KEY = 'tg_equipped_skins_v1';
const UNLOCKED_SEEN_KEY = 'tg_unlocked_seen_v1';
const DEMO_UNLOCK_KEY = 'tg_skins_demo_all';

export const TABLE_SKINS = [
  {
    id: 'classic_parlor',
    kind: 'table',
    rarity: 'classic',
    nameZh: '經典綠絨雀館',
    nameEn: 'Classic HK Parlor',
    descZh: '傳統香港雀館深翡翠綠絨配古銅邊角，耐看護眼。',
    descEn: 'Traditional emerald Hong Kong parlor felt with vintage brass corners.',
    unlockZh: '預設擁有',
    unlockEn: 'Unlocked by default',
    thumb: null,
    cssClass: 'table-skin-classic_parlor',
    accent: '#eab949',
    checkUnlocked: () => true,
    progress: () => ({ pct: 100, textZh: '已擁有', textEn: 'Owned' }),
  },
  {
    id: 'neon_mongkok',
    kind: 'table',
    rarity: 'rare',
    nameZh: '旺角霓虹夜市',
    nameEn: 'Mong Kok Neon Night',
    descZh: '午夜深藍絲絨映照旺角霓虹洋紅與電光青光影，港味爆燈！',
    descEn: 'Midnight velvet infused with Mong Kok neon magenta & cyan reflections.',
    unlockZh: '完成 1 局天九對戰',
    unlockEn: 'Complete 1 full round',
    thumb: '/assets/tables/table_neon_mongkok.jpg',
    cssClass: 'table-skin-neon_mongkok',
    accent: '#22d3ee',
    checkUnlocked: (s) => s.roundsPlayed >= 1,
    progress: (s) => ({
      pct: Math.min(100, Math.round((s.roundsPlayed / 1) * 100)),
      textZh: `已完成 ${Math.min(s.roundsPlayed, 1)} / 1 局`,
      textEn: `${Math.min(s.roundsPlayed, 1)} / 1 Round`,
    }),
  },
  {
    id: 'chachaanteng',
    kind: 'table',
    rarity: 'epic',
    nameZh: '懷舊茶餐廳紙皮石',
    nameEn: 'Retro Cha Chaan Teng',
    descZh: '70 年代香港冰室綠白紙皮石鑲邊配懷舊翡翠枱面，一邊飲奶茶一邊打天九！',
    descEn: '1970s Hong Kong cafe mosaic tiles framing a smooth vintage jade tabletop.',
    unlockZh: '累計贏得 8 棟牌',
    unlockEn: 'Win 8 tricks total',
    thumb: '/assets/tables/table_chachaanteng.jpg',
    cssClass: 'table-skin-chachaanteng',
    accent: '#34d399',
    checkUnlocked: (s) => s.totalTricksWon >= 8,
    progress: (s) => ({
      pct: Math.min(100, Math.round((s.totalTricksWon / 8) * 100)),
      textZh: `累計 ${Math.min(s.totalTricksWon, 8)} / 8 棟`,
      textEn: `${Math.min(s.totalTricksWon, 8)} / 8 Tricks`,
    }),
  },
  {
    id: 'imperial_dragon',
    kind: 'table',
    rarity: 'legendary',
    nameZh: '金龍龍鳳大酒樓',
    nameEn: 'Imperial Dragon Banquet',
    descZh: '氣派萬千嘅香港龍鳳大禮堂酒紅絲絨配 24K 金龍浮雕，雀神專屬！',
    descEn: 'Regal crimson banquet silk framed with embossed 24K gold dragon filigree.',
    unlockZh: '勝出 1 局，或發動「至尊／賀四大」',
    unlockEn: 'Win 1 round OR play Supreme / Quartet',
    thumb: '/assets/tables/table_imperial_dragon.jpg',
    cssClass: 'table-skin-imperial_dragon',
    accent: '#f59e0b',
    checkUnlocked: (s) => s.roundsWon >= 1 || s.supremePlayed >= 1 || s.quartetPlayed >= 1,
    progress: (s) => {
      const done = s.roundsWon >= 1 || s.supremePlayed >= 1 || s.quartetPlayed >= 1;
      return {
        pct: done ? 100 : 0,
        textZh: done ? '已達成雀神資格' : '勝出 1 局 / 發動至尊或四大',
        textEn: done ? 'Unlocked' : 'Win 1 round or play Supreme/Quartet',
      };
    },
  },
];

export const TILE_SKINS = [
  {
    id: 'classic_ebony',
    kind: 'tile',
    rarity: 'classic',
    nameZh: '經典黑檀象牙',
    nameEn: 'Classic Obsidian Bone',
    descZh: '經典烏木黑身配象牙白與硃砂紅點，紅底金紋牌背。',
    descEn: 'Timeless obsidian dominoes with crisp crimson & ivory pips and gold-red back.',
    unlockZh: '預設擁有',
    unlockEn: 'Unlocked by default',
    backImg: null,
    accent: '#eab949',
    checkUnlocked: () => true,
    progress: () => ({ pct: 100, textZh: '已擁有', textEn: 'Owned' }),
  },
  {
    id: 'imperial_jade',
    kind: 'tile',
    rarity: 'rare',
    nameZh: '翡翠玉骨牌',
    nameEn: 'Imperial Burmese Jade',
    descZh: '溫潤象牙米白牌面配墨綠紅點，對比翡翠綠金祥雲牌背，正反一眼分辨！',
    descEn: 'Warm ivory-cream front with jade-green & red pips vs. deep emerald jade back.',
    unlockZh: '完成新手教學，或累計贏得 4 棟',
    unlockEn: 'Finish Tutorial OR win 4 tricks',
    backImg: '/assets/tiles/back_jade.jpg',
    accent: '#10b981',
    checkUnlocked: (s) => s.tutorialDone || s.totalTricksWon >= 4,
    progress: (s) => {
      if (s.tutorialDone || s.totalTricksWon >= 4) {
        return { pct: 100, textZh: '已解鎖', textEn: 'Unlocked' };
      }
      return {
        pct: Math.min(100, Math.round((s.totalTricksWon / 4) * 100)),
        textZh: `累計 ${s.totalTricksWon} / 4 棟（或完成教學）`,
        textEn: `${s.totalTricksWon} / 4 Tricks (or Tutorial)`,
      };
    },
  },
  {
    id: 'gold_dragon',
    kind: 'tile',
    rarity: 'epic',
    nameZh: '黑金龍紋御牌',
    nameEn: '24K Gold Dragon',
    descZh: '香檳象牙白牌面配紅黑金邊，對比霧面黑金蟠龍牌背，正反超清晰！',
    descEn: 'Champagne-ivory front with crimson & obsidian pips vs. matte black 24K dragon back.',
    unlockZh: '勝出 2 局，或單局累計分數達 +10',
    unlockEn: 'Win 2 rounds OR reach +10 score',
    backImg: '/assets/tiles/back_gold_dragon.jpg',
    accent: '#fbbf24',
    checkUnlocked: (s) => s.roundsWon >= 2 || s.bestCareerScore >= 10,
    progress: (s) => {
      if (s.roundsWon >= 2 || s.bestCareerScore >= 10) {
        return { pct: 100, textZh: '已解鎖', textEn: 'Unlocked' };
      }
      const pct = Math.max(
        Math.round((s.roundsWon / 2) * 100),
        Math.round((Math.max(0, s.bestCareerScore) / 10) * 100)
      );
      return {
        pct: Math.min(99, pct),
        textZh: `勝出 ${s.roundsWon}/2 局 · 最高分 ${s.bestCareerScore}/+10`,
        textEn: `Wins ${s.roundsWon}/2 · Best ${s.bestCareerScore}/+10`,
      };
    },
  },
  {
    id: 'neon_hk',
    kind: 'tile',
    rarity: 'legendary',
    nameZh: '賽博港風霓虹牌',
    nameEn: 'HK Cyberpunk Neon',
    descZh: '冰川銀白牌面配電光青粉邊框，對比深藍碳纖賽博青龍牌背，潮爆又易認！',
    descEn: 'Ice-white frost front with cyan/magenta rim vs. dark carbon cyber-dragon back.',
    unlockZh: '發動「至尊／賀四大」1 次，或完成 5 局',
    unlockEn: 'Play Supreme / Quartet OR complete 5 rounds',
    backImg: '/assets/tiles/back_neon_hk.jpg',
    accent: '#f472b6',
    checkUnlocked: (s) => s.supremePlayed >= 1 || s.quartetPlayed >= 1 || s.roundsPlayed >= 5,
    progress: (s) => {
      if (s.supremePlayed >= 1 || s.quartetPlayed >= 1 || s.roundsPlayed >= 5) {
        return { pct: 100, textZh: '已解鎖', textEn: 'Unlocked' };
      }
      return {
        pct: Math.min(99, Math.round((s.roundsPlayed / 5) * 100)),
        textZh: `已完成 ${s.roundsPlayed} / 5 局（或發動至尊／四大）`,
        textEn: `${s.roundsPlayed} / 5 Rounds (or Supreme/Quartet)`,
      };
    },
  },
];

export const ALL_SKINS = [...TABLE_SKINS, ...TILE_SKINS];
export const TABLE_SKIN_BY_ID = new Map(TABLE_SKINS.map((s) => [s.id, s]));
export const TILE_SKIN_BY_ID = new Map(TILE_SKINS.map((s) => [s.id, s]));

function defaultCareer() {
  let tutDone = false;
  try { tutDone = localStorage.getItem('tg_tutorial_done') === '1'; } catch {}
  return {
    roundsPlayed: 0,
    roundsWon: 0,
    totalTricksWon: 0,
    supremePlayed: 0,
    quartetPlayed: 0,
    bestCareerScore: 0,
    tutorialDone: tutDone,
  };
}

export function loadCareerStats() {
  const base = defaultCareer();
  try {
    const raw = localStorage.getItem(CAREER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        tutorialDone: Boolean(parsed.tutorialDone || base.tutorialDone),
      };
    }
  } catch {}
  return base;
}

function saveCareerStats(stats) {
  try { localStorage.setItem(CAREER_KEY, JSON.stringify(stats)); } catch {}
}

export function isDemoUnlockAll() {
  try { return localStorage.getItem(DEMO_UNLOCK_KEY) === '1'; } catch { return false; }
}

export function setDemoUnlockAll(flag) {
  try { localStorage.setItem(DEMO_UNLOCK_KEY, flag ? '1' : '0'); } catch {}
}

export function isSkinUnlocked(skin, stats = loadCareerStats()) {
  if (!skin) return false;
  if (isDemoUnlockAll()) return true;
  return Boolean(skin.checkUnlocked(stats));
}

function loadSeenUnlockedSet() {
  try {
    const raw = localStorage.getItem(UNLOCKED_SEEN_KEY);
    if (raw) return new Set(JSON.parse(raw));
  } catch {}
  return new Set(['classic_parlor', 'classic_ebony']);
}

function saveSeenUnlockedSet(set) {
  try { localStorage.setItem(UNLOCKED_SEEN_KEY, JSON.stringify([...set])); } catch {}
}

/**
 * Increment career progress and return any newly unlocked skins!
 * @param {{ roundsPlayed?: number, roundsWon?: number, tricksGained?: number, supremePlayed?: number, quartetPlayed?: number, totalScore?: number, tutorialDone?: boolean }} delta
 */
export function recordCareerProgress(delta = {}) {
  const stats = loadCareerStats();
  if (delta.roundsPlayed) stats.roundsPlayed += delta.roundsPlayed;
  if (delta.roundsWon) stats.roundsWon += delta.roundsWon;
  if (delta.tricksGained) stats.totalTricksWon += delta.tricksGained;
  if (delta.supremePlayed) stats.supremePlayed += delta.supremePlayed;
  if (delta.quartetPlayed) stats.quartetPlayed += delta.quartetPlayed;
  if (typeof delta.totalScore === 'number' && delta.totalScore > stats.bestCareerScore) {
    stats.bestCareerScore = delta.totalScore;
  }
  if (delta.tutorialDone) stats.tutorialDone = true;
  saveCareerStats(stats);

  const seen = loadSeenUnlockedSet();
  const newlyUnlocked = [];
  for (const skin of ALL_SKINS) {
    if (skin.checkUnlocked(stats) && !seen.has(skin.id)) {
      seen.add(skin.id);
      newlyUnlocked.push(skin);
    }
  }
  if (newlyUnlocked.length > 0) {
    saveSeenUnlockedSet(seen);
  }
  return { stats, newlyUnlocked };
}

export function getEquippedSkins() {
  let tableId = 'classic_parlor';
  let tileId = 'classic_ebony';
  try {
    const raw = localStorage.getItem(EQUIP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.tableId && TABLE_SKIN_BY_ID.has(parsed.tableId)) tableId = parsed.tableId;
      if (parsed.tileId && TILE_SKIN_BY_ID.has(parsed.tileId)) tileId = parsed.tileId;
    }
  } catch {}
  const stats = loadCareerStats();
  if (!isSkinUnlocked(TABLE_SKIN_BY_ID.get(tableId), stats)) tableId = 'classic_parlor';
  if (!isSkinUnlocked(TILE_SKIN_BY_ID.get(tileId), stats)) tileId = 'classic_ebony';
  return { tableId, tileId };
}

export function equipSkin(kind, skinId) {
  const cur = getEquippedSkins();
  const stats = loadCareerStats();
  if (kind === 'table') {
    const sk = TABLE_SKIN_BY_ID.get(skinId);
    if (!sk || !isSkinUnlocked(sk, stats)) return cur;
    cur.tableId = skinId;
  } else if (kind === 'tile') {
    const sk = TILE_SKIN_BY_ID.get(skinId);
    if (!sk || !isSkinUnlocked(sk, stats)) return cur;
    cur.tileId = skinId;
  }
  try { localStorage.setItem(EQUIP_KEY, JSON.stringify(cur)); } catch {}
  return cur;
}

export function getSkinName(skin) {
  return isEn() ? skin.nameEn : skin.nameZh;
}

export function getSkinDesc(skin) {
  return isEn() ? skin.descEn : skin.descZh;
}

export function getSkinUnlockReq(skin) {
  return isEn() ? skin.unlockEn : skin.unlockZh;
}

export function getRarityLabel(rarity) {
  const en = isEn();
  if (rarity === 'legendary') return en ? 'LEGENDARY' : '傳說';
  if (rarity === 'epic') return en ? 'EPIC' : '史詩';
  if (rarity === 'rare') return en ? 'RARE' : '稀有';
  return en ? 'CLASSIC' : '經典';
}
