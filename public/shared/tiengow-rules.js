/**
 * 廣東打天九 (Cantonese Tien Gow) — Authentic 32-Tile Rules Engine
 * Shared ES module used by both Node.js server (authoritative) and browser client (preview/chart).
 */

export const MIXED_GROUP_NAMES = {
  4: '天九',
  3: '地八',
  2: '人七',
  1: '和五',
};

export const CIVIL_DEFS = [
  { code: 'tin',     rank: 11, top: 6, bottom: 6, mixedGroup: 4, name: '天',     fullName: '天牌',     memo: '雙六半紅半白，文子最大' },
  { code: 'dei',     rank: 10, top: 1, bottom: 1, mixedGroup: 3, name: '地',     fullName: '地牌',     memo: '雙一全紅，文子第二' },
  { code: 'yan',     rank: 9,  top: 4, bottom: 4, mixedGroup: 2, name: '人',     fullName: '人牌',     memo: '雙四全紅，文子第三' },
  { code: 'go',      rank: 8,  top: 1, bottom: 3, mixedGroup: 1, name: '鵝',     fullName: '鵝牌 (和)', memo: '一紅三白，又叫和牌' },
  { code: 'mui',     rank: 7,  top: 5, bottom: 5, mixedGroup: null, name: '梅',  fullName: '梅花',     memo: '雙五全白，形似梅花' },
  { code: 'cheung3', rank: 6,  top: 3, bottom: 3, mixedGroup: null, name: '長三', fullName: '長三',     memo: '雙三全白，斜排長形' },
  { code: 'bandang', rank: 5,  top: 2, bottom: 2, mixedGroup: null, name: '板凳', fullName: '板凳',     memo: '雙二全白，四點似凳腳' },
  { code: 'futau',   rank: 4,  top: 5, bottom: 6, mixedGroup: null, name: '斧頭', fullName: '斧頭',     memo: '五六全白，十一點' },
  { code: 'hung10',  rank: 3,  top: 4, bottom: 6, mixedGroup: null, name: '紅頭十', fullName: '紅頭十',  memo: '四紅六白，紅頭十點' },
  { code: 'go7',     rank: 2,  top: 1, bottom: 6, mixedGroup: null, name: '高腳七', fullName: '高腳七',  memo: '一紅六白，共七點' },
  { code: 'ling6',   rank: 1,  top: 1, bottom: 5, mixedGroup: null, name: '拎冧六', fullName: '拎冧六',  memo: '一紅五白，文子最小' },
];

export const MILITARY_DEFS = [
  { code: 'm9_45', rank: 6, militaryValue: 9, top: 4, bottom: 5, mixedGroup: 4, name: '武九',   fullName: '紅九 (4+5)',  memo: '武子最大，與白九同級' },
  { code: 'm9_36', rank: 6, militaryValue: 9, top: 3, bottom: 6, mixedGroup: 4, name: '武九',   fullName: '白九 (3+6)',  memo: '武子最大，與紅九同級' },
  { code: 'm8_26', rank: 5, militaryValue: 8, top: 2, bottom: 6, mixedGroup: 3, name: '武八',   fullName: '平八 (2+6)',  memo: '武子八點，與歪八同級' },
  { code: 'm8_35', rank: 5, militaryValue: 8, top: 3, bottom: 5, mixedGroup: 3, name: '武八',   fullName: '歪八 (3+5)',  memo: '武子八點，與平八同級' },
  { code: 'm7_34', rank: 4, militaryValue: 7, top: 4, bottom: 3, mixedGroup: 2, name: '武七',   fullName: '紅七 (4+3)',  memo: '武子七點，與白七同級' },
  { code: 'm7_25', rank: 4, militaryValue: 7, top: 2, bottom: 5, mixedGroup: 2, name: '武七',   fullName: '白七 (2+5)',  memo: '武子七點，與紅七同級' },
  { code: 'm6_24', rank: 3, militaryValue: 6, top: 4, bottom: 2, mixedGroup: null, name: '大頭六', fullName: '大頭六 / 大雞六 (2+4)', memo: '配山雞(三雞)成「至尊」', supremePart: true },
  { code: 'm5_14', rank: 2, militaryValue: 5, top: 1, bottom: 4, mixedGroup: 1, name: '武五',   fullName: '紅五 (1+4)',  memo: '武子五點，全紅點' },
  { code: 'm5_23', rank: 2, militaryValue: 5, top: 2, bottom: 3, mixedGroup: 1, name: '武五',   fullName: '白五 (2+3)',  memo: '武子五點，全白點' },
  { code: 'm3_12', rank: 1, militaryValue: 3, top: 1, bottom: 2, mixedGroup: null, name: '山雞',   fullName: '山雞 / 三雞 (1+2)', memo: '配大頭六(大雞六)成「至尊」', supremePart: true },
];

export const ALL_TILES = (() => {
  const deck = [];
  let id = 0;
  for (const def of CIVIL_DEFS) {
    for (let copy = 1; copy <= 2; copy++) {
      deck.push({
        id: id++,
        code: def.code,
        suit: 'civil',
        rank: def.rank,
        militaryValue: null,
        top: def.top,
        bottom: def.bottom,
        mixedGroup: def.mixedGroup,
        name: def.name,
        fullName: def.fullName,
        memo: def.memo,
        supremePart: false,
        copy,
      });
    }
  }
  for (const def of MILITARY_DEFS) {
    deck.push({
      id: id++,
      code: def.code,
      suit: 'military',
      rank: def.rank,
      militaryValue: def.militaryValue,
      top: def.top,
      bottom: def.bottom,
      mixedGroup: def.mixedGroup,
      name: def.name,
      fullName: def.fullName,
      memo: def.memo,
      supremePart: Boolean(def.supremePart),
      copy: 1,
    });
  }
  return Object.freeze(deck.map((t) => Object.freeze(t)));
})();

export const TILE_BY_ID = new Map(ALL_TILES.map((t) => [t.id, t]));

export function getTile(id) {
  return TILE_BY_ID.get(id) || null;
}

export function createShuffledDeck(rng = Math.random) {
  const arr = [...ALL_TILES];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function sortHand(tiles) {
  return [...tiles].sort((a, b) => {
    if (a.suit !== b.suit) return a.suit === 'civil' ? -1 : 1;
    if (a.rank !== b.rank) return b.rank - a.rank;
    return a.id - b.id;
  });
}

/**
 * Classify 1..4 tiles into a valid Cantonese Tien Gow combination, or return null if invalid.
 */
export function classifyCombo(tiles) {
  if (!Array.isArray(tiles) || tiles.length < 1 || tiles.length > 4) return null;
  // Ensure unique tile instances
  const idSet = new Set(tiles.map((t) => t.id));
  if (idSet.size !== tiles.length) return null;

  const count = tiles.length;
  const civils = tiles.filter((t) => t.suit === 'civil');
  const militaries = tiles.filter((t) => t.suit === 'military');

  if (count === 1) {
    const t = tiles[0];
    if (t.suit === 'civil') {
      return {
        category: 'SINGLE_CIVIL',
        count: 1,
        rank: t.rank,
        label: `單${t.name}`,
        isSupreme: false,
        isQuartet: false,
      };
    }
    return {
      category: 'SINGLE_MILITARY',
      count: 1,
      rank: t.rank,
      label: `單${t.name}`,
      isSupreme: false,
      isQuartet: false,
    };
  }

  if (count === 2) {
    // Civil pair: 2 identical civil tiles
    if (civils.length === 2) {
      const [a, b] = civils;
      if (a.code === b.code) {
        return {
          category: 'PAIR_CIVIL',
          count: 2,
          rank: a.rank,
          label: `雙${a.name}`,
          isSupreme: false,
          isQuartet: false,
        };
      }
      return null;
    }

    // Military pair OR Supreme Pair (武尊: 4-2 + 1-2)
    if (militaries.length === 2) {
      const [a, b] = militaries;
      if (a.supremePart && b.supremePart) {
        return {
          category: 'SUPREME_MILITARY',
          count: 2,
          rank: 999,
          label: '至尊 (大頭六+山雞)',
          isSupreme: true,
          isQuartet: false,
        };
      }
      if (a.militaryValue === b.militaryValue) {
        return {
          category: 'PAIR_MILITARY',
          count: 2,
          rank: a.rank,
          label: `雙${a.militaryValue} (${a.name}對)`,
          isSupreme: false,
          isQuartet: false,
        };
      }
      return null;
    }

    // Mixed 2 (1 civil + 1 military: 天九, 地八, 人七, 和五)
    if (civils.length === 1 && militaries.length === 1) {
      const c = civils[0];
      const m = militaries[0];
      if (c.mixedGroup !== null && c.mixedGroup === m.mixedGroup) {
        return {
          category: 'MIXED_2',
          count: 2,
          rank: c.mixedGroup,
          label: MIXED_GROUP_NAMES[c.mixedGroup],
          isSupreme: false,
          isQuartet: false,
        };
      }
      return null;
    }
    return null;
  }

  if (count === 3) {
    // 2 Civil + 1 Military
    if (civils.length === 2 && militaries.length === 1) {
      const [c1, c2] = civils;
      const m = militaries[0];
      if (c1.code === c2.code && c1.mixedGroup !== null && c1.mixedGroup === m.mixedGroup) {
        return {
          category: 'MIXED_3_2C1M',
          count: 3,
          rank: c1.mixedGroup,
          label: `三文${MIXED_GROUP_NAMES[c1.mixedGroup]}`,
          isSupreme: false,
          isQuartet: false,
        };
      }
      return null;
    }

    // 1 Civil + 2 Military
    if (civils.length === 1 && militaries.length === 2) {
      const c = civils[0];
      const [m1, m2] = militaries;
      if (m1.militaryValue === m2.militaryValue && c.mixedGroup !== null && c.mixedGroup === m1.mixedGroup) {
        return {
          category: 'MIXED_3_1C2M',
          count: 3,
          rank: c.mixedGroup,
          label: `三武${MIXED_GROUP_NAMES[c.mixedGroup]}`,
          isSupreme: false,
          isQuartet: false,
        };
      }
      return null;
    }
    return null;
  }

  if (count === 4) {
    // Quartet: 2 Civil + 2 Military (四天九, 四地八, 四人七, 四和五)
    if (civils.length === 2 && militaries.length === 2) {
      const [c1, c2] = civils;
      const [m1, m2] = militaries;
      if (
        c1.code === c2.code &&
        m1.militaryValue === m2.militaryValue &&
        c1.mixedGroup !== null &&
        c1.mixedGroup === m1.mixedGroup
      ) {
        return {
          category: 'MIXED_4',
          count: 4,
          rank: c1.mixedGroup,
          label: `四${MIXED_GROUP_NAMES[c1.mixedGroup]}`,
          isSupreme: false,
          isQuartet: true,
        };
      }
    }
    return null;
  }

  return null;
}

/**
 * Determine whether challengerCombo legally beats currentWinningCombo.
 * @param {object|null} challengerCombo
 * @param {object} currentWinningCombo
 * @param {{ isFinalTrick?: boolean, playerTricksWon?: number }} [options]
 */
export function canBeat(challengerCombo, currentWinningCombo, options = {}) {
  if (!challengerCombo || !currentWinningCombo) return false;
  if (challengerCombo.count !== currentWinningCombo.count) return false;

  // Final trick rule (結棟限制): a player with 0 棟 cannot win a 1-tile final trick
  // (must finish with at least 2 棟 to close; winning a 2+ tile final trick yields >= 2 棟 so that IS allowed)
  if (options.isFinalTrick && (options.playerTricksWon ?? 0) === 0 && challengerCombo.count === 1) {
    return false;
  }

  // Nothing beats a led Supreme Pair (至尊寶)
  if (currentWinningCombo.isSupreme) return false;
  // Supreme Pair cannot beat anything when following; it must be led
  if (challengerCombo.isSupreme) return false;

  // Strict same category and strictly higher rank
  return (
    challengerCombo.category === currentWinningCombo.category &&
    challengerCombo.rank > currentWinningCombo.rank
  );
}

/**
 * Enumerate all valid combinations (1..4 tiles) in a hand.
 */
export function getAllValidCombos(hand, maxCount = 4) {
  const results = [];
  const n = hand.length;
  const limit = Math.min(maxCount, n);

  const pick = (start, k, acc) => {
    if (acc.length === k) {
      const combo = classifyCombo(acc);
      if (combo) {
        results.push({ tiles: [...acc], combo });
      }
      return;
    }
    for (let i = start; i <= n - (k - acc.length); i++) {
      acc.push(hand[i]);
      pick(i + 1, k, acc);
      acc.pop();
    }
  };

  for (let k = 1; k <= limit; k++) {
    pick(0, k, []);
  }
  return results;
}

/**
 * Enumerate all subsets of hand that beat currentWinningCombo.
 */
export function getBeatingCombos(hand, currentWinningCombo, options = {}) {
  if (!currentWinningCombo) return [];
  const k = currentWinningCombo.count;
  if (hand.length < k) return [];

  const results = [];
  const n = hand.length;

  const pick = (start, acc) => {
    if (acc.length === k) {
      const combo = classifyCombo(acc);
      if (combo && canBeat(combo, currentWinningCombo, options)) {
        results.push({ tiles: [...acc], combo });
      }
      return;
    }
    for (let i = start; i <= n - (k - acc.length); i++) {
      acc.push(hand[i]);
      pick(i + 1, acc);
      acc.pop();
    }
  };

  pick(0, []);
  return results;
}

/**
 * Validate a player's proposed action.
 * @returns {{ ok: boolean, error?: string, mode?: 'lead'|'beat'|'discard', combo?: object|null }}
 */
export function validateMove({
  hand,
  tileIds,
  isLead,
  currentWinningCombo,
  requiredCount,
  wantFaceUp,
  isFinalTrick,
  playerTricksWon,
}) {
  if (!Array.isArray(tileIds) || tileIds.length === 0) {
    return { ok: false, error: '請先揀選要出嘅牌。' };
  }
  const uniqueIds = new Set(tileIds);
  if (uniqueIds.size !== tileIds.length) {
    return { ok: false, error: '唔可以重複揀同一隻牌。' };
  }

  const handMap = new Map(hand.map((t) => [t.id, t]));
  const selected = [];
  for (const id of tileIds) {
    const t = handMap.get(id);
    if (!t) return { ok: false, error: '手牌中冇呢隻牌。' };
    selected.push(t);
  }

  if (isLead) {
    const combo = classifyCombo(selected);
    if (!combo) {
      return {
        ok: false,
        error: '唔係合法天九牌型（可出：單支、文對、武對、至尊、天九/地八/人七/和五、三文一武、一文二武、四大）。',
      };
    }
    return { ok: true, mode: 'lead', combo };
  }

  // Following
  if (selected.length !== requiredCount) {
    return { ok: false, error: `呢棟要出 ${requiredCount} 隻牌。` };
  }

  if (!wantFaceUp) {
    return { ok: true, mode: 'discard', combo: null };
  }

  // Trying to beat face-up
  const combo = classifyCombo(selected);
  if (!combo) {
    return { ok: false, error: '揀選嘅牌唔成合法牌型；如要躝牌請按「暗墊 (躝牌)」。' };
  }
  if (isFinalTrick && playerTricksWon === 0 && combo.count === 1) {
    return { ok: false, error: '尾巡一棟都冇，唔可以單支結牌！必須「暗墊 (躝牌)」。' };
  }
  if (!canBeat(combo, currentWinningCombo, { isFinalTrick, playerTricksWon })) {
    if (currentWinningCombo.isSupreme) {
      return { ok: false, error: '對方先出至尊寶，無牌可大過！請「暗墊 (躝牌)」。' };
    }
    if (combo.isSupreme) {
      return { ok: false, error: '至尊寶只可以先出為大，跟牌時唔可以打人！請「暗墊 (躝牌)」。' };
    }
    if (combo.category !== currentWinningCombo.category) {
      return { ok: false, error: '必須跟同類牌型先可以打大（文打文、武打武、同結構文武配）！' };
    }
    return { ok: false, error: `你嘅「${combo.label}」未大過現時最大嘅「${currentWinningCombo.label}」，請出更大或「暗墊」。` };
  }

  return { ok: true, mode: 'beat', combo };
}

/**
 * Instant congratulatory bonus (賀尊 / 賀四大) when LEADING 至尊寶 or 四大.
 */
export function calculateInstantBonus({ actorSeat, combo, bankerSeat, bankerStreak }) {
  if (!combo || (!combo.isSupreme && !combo.isQuartet)) {
    return null;
  }
  const base = combo.isQuartet ? 4 : 2;
  const bankerMult = bankerStreak + 2;
  const deltas = [0, 0, 0, 0];

  for (let s = 0; s < 4; s++) {
    if (s === actorSeat) continue;
    const pairMult = s === bankerSeat || actorSeat === bankerSeat ? bankerMult : 1;
    const amt = base * pairMult;
    deltas[s] = -amt;
    deltas[actorSeat] += amt;
  }

  return {
    type: combo.isQuartet ? 'FOUR_GREAT_BONUS' : 'SUPREME_BONUS',
    title: combo.isQuartet ? `賀四大！(${combo.label})` : '賀至尊！(山雞無敵)',
    base,
    bankerMult,
    deltas,
  };
}

/**
 * Authentic Cantonese Tien Gow End-of-Round Scoring (4 棟打和, 0 棟輸 5 棟, 入一/入二由結牌者賠付).
 */
export function calculateRoundScore({ tricksWon, winnerSeat, bankerSeat, bankerStreak, winningCombo }) {
  const bankerMult = bankerStreak + 2;
  let closeMult = 1;
  let closeReason = '普通結棟';

  if (winningCombo?.isQuartet) {
    closeMult = 4;
    closeReason = `四大結 (${winningCombo.label}) ×4`;
  } else if (winningCombo?.isSupreme) {
    closeMult = 2;
    closeReason = '至尊結 (山雞) ×2';
  }

  const deltas = [0, 0, 0, 0];
  const breakdown = [];

  for (let s = 0; s < 4; s++) {
    const d = tricksWon[s];
    if (s === winnerSeat) {
      breakdown.push({
        seat: s,
        tricks: d,
        role: '結牌贏家',
        baseDiff: 0,
        pairMult: s === bankerSeat ? bankerMult : 1,
        closeMult,
        delta: 0, // filled below
      });
      continue;
    }

    let baseDiff = 0;
    let role = '';
    if (d === 0) {
      baseDiff = -5;
      role = '食白果 (空棟 -5)';
    } else if (d < 4) {
      baseDiff = -(4 - d);
      role = `輸 ${4 - d} 棟`;
    } else if (d === 4) {
      baseDiff = 0;
      role = '歸棟 (打和)';
    } else {
      baseDiff = d - 4;
      role = `入${d - 4} (+${d - 4})`;
    }

    const pairMult = s === bankerSeat || winnerSeat === bankerSeat ? bankerMult : 1;
    const delta = baseDiff * pairMult * closeMult;
    deltas[s] = delta;
    deltas[winnerSeat] -= delta;

    breakdown.push({
      seat: s,
      tricks: d,
      role,
      baseDiff,
      pairMult,
      closeMult,
      delta,
    });
  }

  const winnerRow = breakdown.find((r) => r.seat === winnerSeat);
  if (winnerRow) {
    winnerRow.delta = deltas[winnerSeat];
  }

  // Next round banker determination
  const bankerRetained = winnerSeat === bankerSeat;
  const nextBankerSeat = winnerSeat;
  const nextBankerStreak = bankerRetained ? bankerStreak + 1 : 0;

  return {
    winnerSeat,
    bankerSeat,
    bankerMult,
    closeMult,
    closeReason,
    deltas,
    breakdown,
    bankerRetained,
    nextBankerSeat,
    nextBankerStreak,
  };
}
