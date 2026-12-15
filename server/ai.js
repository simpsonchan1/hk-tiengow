/**
 * Smart Cantonese Tien Gow AI Player
 */
import {
  classifyCombo,
  getAllValidCombos,
  getBeatingCombos,
} from '../public/shared/tiengow-rules.js';

function tileKeepValue(tile, hand) {
  let score = tile.suit === 'civil' ? tile.rank * 2.2 : tile.rank * 3.0;
  // Bonus if part of a pair or supreme pair
  const hasPartner = hand.some((other) => {
    if (other.id === tile.id) return false;
    if (tile.suit === 'civil' && other.code === tile.code) return true;
    if (tile.suit === 'military' && other.militaryValue === tile.militaryValue) return true;
    if (tile.supremePart && other.supremePart) return true;
    return false;
  });
  if (hasPartner) score += 12;
  if (tile.supremePart && hand.some((o) => o.id !== tile.id && o.supremePart)) {
    score += 30;
  }
  return score;
}

/**
 * Choose which tiles to discard face-down (躝牌).
 */
function pickDiscardTiles(hand, count) {
  const scored = hand.map((tile) => ({
    tile,
    keep: tileKeepValue(tile, hand),
  }));
  scored.sort((a, b) => a.keep - b.keep);
  return scored.slice(0, count).map((x) => x.tile.id);
}

/**
 * Choose a legal move for an AI player.
 * @returns {{ tileIds: number[], wantFaceUp: boolean }}
 */
export function chooseAiMove({
  hand,
  isLead,
  currentWinningCombo,
  requiredCount,
  isFinalTrick,
  playerTricksWon,
  playsSoFarCount,
}) {
  if (isLead) {
    const allCombos = getAllValidCombos(hand);

    // 1. If we can finish the entire hand with a single valid combo (e.g. final 1, 2, 3, or 4 tiles), do it!
    const finishing = allCombos.filter((c) => c.tiles.length === hand.length);
    if (finishing.length > 0) {
      finishing.sort((a, b) => {
        if (a.combo.isQuartet !== b.combo.isQuartet) return a.combo.isQuartet ? -1 : 1;
        if (a.combo.isSupreme !== b.combo.isSupreme) return a.combo.isSupreme ? -1 : 1;
        return b.combo.rank - a.combo.rank;
      });
      return { tileIds: finishing[0].tiles.map((t) => t.id), wantFaceUp: true };
    }

    // 2. If holding 四大 (Quartet), play it immediately for 賀四大 & 4 棟!
    const quartets = allCombos.filter((c) => c.combo.isQuartet);
    if (quartets.length > 0) {
      quartets.sort((a, b) => b.combo.rank - a.combo.rank);
      return { tileIds: quartets[0].tiles.map((t) => t.id), wantFaceUp: true };
    }

    // 3. If holding 至尊寶 (Supreme Pair):
    // If only 3 tiles left, maybe play the 1 extra tile first? No, if we lead the 1 tile and lose lead, we can't lead 至尊!
    // So leading 至尊寶 when we have the lead is almost always great (guarantees 2 棟 + 賀尊 bonus + keeps lead!).
    const supreme = allCombos.find((c) => c.combo.isSupreme);
    if (supreme) {
      return { tileIds: supreme.tiles.map((t) => t.id), wantFaceUp: true };
    }

    // 4. Multi-tile high combos (3-tile or high pairs / 天九 / 地八)
    const strongMulti = allCombos
      .filter((c) => c.tiles.length >= 2)
      .sort((a, b) => {
        const scoreA = a.tiles.length * 10 + a.combo.rank;
        const scoreB = b.tiles.length * 10 + b.combo.rank;
        return scoreB - scoreA;
      });

    // If we have 0 棟 or need tricks, play strong multi-tile or top singles
    if (strongMulti.length > 0) {
      const best = strongMulti[0];
      // Don't blow a pair of Heavens/Earths on turn 1 if we have 5+ tiles and another decent play;
      // actually leading 雙天 or 天九 guarantees keeping lead & 2 棟, which is strong in Tien Gow!
      if (best.combo.count >= 3 || best.combo.rank >= 7 || (best.combo.category === 'MIXED_2' && best.combo.rank >= 3) || (best.combo.category === 'PAIR_MILITARY' && best.combo.rank >= 5)) {
        return { tileIds: best.tiles.map((t) => t.id), wantFaceUp: true };
      }
    }

    // 5. Singles strategy:
    // If we have >= 2 棟 and >= 3 tiles left, lead a weak/mid tile to save our top killer tile for 尾巡結牌!
    const singles = allCombos
      .filter((c) => c.tiles.length === 1)
      .sort((a, b) => b.combo.rank - a.combo.rank);

    if (playerTricksWon >= 2 && hand.length >= 3 && singles.length >= 2) {
      // Save the strongest tile; lead a mid-low tile
      const pickIdx = Math.min(singles.length - 1, Math.floor(singles.length / 2));
      return { tileIds: [singles[pickIdx].tiles[0].id], wantFaceUp: true };
    }

    // Otherwise if we need tricks (0 or 1 棟), lead our strongest single (or pair if decent)
    if (strongMulti.length > 0 && hand.length <= 4) {
      return { tileIds: strongMulti[0].tiles.map((t) => t.id), wantFaceUp: true };
    }
    return { tileIds: [singles[0].tiles[0].id], wantFaceUp: true };
  }

  // FOLLOWING
  const beating = getBeatingCombos(hand, currentWinningCombo, {
    isFinalTrick,
    playerTricksWon,
  });

  if (beating.length === 0) {
    return {
      tileIds: pickDiscardTiles(hand, requiredCount),
      wantFaceUp: false,
    };
  }

  // Sort beating options from cheapest (lowest rank) to strongest
  beating.sort((a, b) => a.combo.rank - b.combo.rank);

  // On final trick, ALWAYS take the win with the cheapest winning combo!
  if (isFinalTrick) {
    return {
      tileIds: beating[0].tiles.map((t) => t.id),
      wantFaceUp: true,
    };
  }

  // If we're the 4th player in this trick (playsSoFarCount === 3), beating guarantees winning the trick!
  if (playsSoFarCount === 3) {
    return {
      tileIds: beating[0].tiles.map((t) => t.id),
      wantFaceUp: true,
    };
  }

  // If we have 0 棟, prioritize getting on the board!
  if (playerTricksWon === 0) {
    return {
      tileIds: beating[0].tiles.map((t) => t.id),
      wantFaceUp: true,
    };
  }

  // Otherwise, if we have a high combo that likely holds or cheap beat, take it;
  // avoid wasting 天 (rank 11) early if we already have >= 2 棟 and hand >= 4 unless we're capturing a pair/multi
  const chosen = beating[0];
  if (
    playerTricksWon >= 2 &&
    hand.length >= 4 &&
    chosen.combo.category === 'SINGLE_CIVIL' &&
    chosen.combo.rank === 11 &&
    playsSoFarCount < 3
  ) {
    // Save 天 for late game sometimes
    return {
      tileIds: pickDiscardTiles(hand, requiredCount),
      wantFaceUp: false,
    };
  }

  return {
    tileIds: chosen.tiles.map((t) => t.id),
    wantFaceUp: true,
  };
}
