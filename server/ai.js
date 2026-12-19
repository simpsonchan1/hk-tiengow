/**
 * Authentic Cantonese Tien Gow Strategy AI (廣東打天九高手電腦邏輯)
 *
 * Core authentic principles:
 *  1. NEVER waste 3-tile power combos (like 三武天九「天九九」/ 三文天九 / 三武地八) on Turn 1!
 *     Save them for mid/late-game control and 尾巡結牌 (closing the round).
 *  2. Protect high-value structures (至尊、四大、雙天、雙地、天九、三武天九) when leading/following early.
 *  3. Smart 至尊 timing:
 *     - At 2 tiles: ALWAYS lead 至尊 for 至尊結 (×2)!
 *     - At 3 tiles with 天 (unbeatable single): lead 單天 first -> then close with 至尊結 (×2)!
 *     - Early game: only lead 至尊 early if we lack a reliable lead-retaker (天/地/雙武九); otherwise save it!
 *  4. Smart follow & discard (躝牌):
 *     - Prefer cheapest beating combo that causes the LEAST damage to intact pairs/mixed combos.
 *     - Fight hard to escape 0 棟 (avoid -5 食白果 & final-trick single restriction).
 *     - Discard isolated low deadwood (拎冧六/高腳七/紅頭十/unpaired 武五) first.
 */
import {
  getAllValidCombos,
  getBeatingCombos,
} from '../public/shared/tiengow-rules.js';

/**
 * Evaluate how valuable a tile is to KEEP in the current hand (higher = more valuable to preserve).
 */
function tileKeepValue(tile, hand) {
  let score = tile.suit === 'civil' ? tile.rank * 2.4 : tile.rank * 3.1;

  // Top civil/military bosses are huge for controlling lead & 結牌
  if (tile.suit === 'civil' && tile.rank === 11) score += 16; // 天
  if (tile.suit === 'civil' && tile.rank === 10) score += 11; // 地
  if (tile.suit === 'military' && tile.militaryValue === 9) score += 12; // 武九

  // Pair synergy
  const hasSamePair = hand.some((other) => {
    if (other.id === tile.id) return false;
    if (tile.suit === 'civil' && other.code === tile.code) return true;
    if (tile.suit === 'military' && other.militaryValue === tile.militaryValue) return true;
    return false;
  });
  if (hasSamePair) score += 13;

  // Mixed文武 synergy (天九/地八/人七/和五)
  if (tile.mixedGroup !== null) {
    const hasMixedPartner = hand.some(
      (other) => other.id !== tile.id && other.suit !== tile.suit && other.mixedGroup === tile.mixedGroup
    );
    if (hasMixedPartner) score += 8 + tile.mixedGroup * 2.5;
  }

  // Supreme Pair (大頭六 + 山雞 = 至尊)
  if (tile.supremePart && hand.some((o) => o.id !== tile.id && o.supremePart)) {
    score += 38;
  }

  return score;
}

/**
 * Measure how much combo value remains in the hand AFTER removing `usedTiles`.
 * Used to avoid breaking strong pairs/至尊/天九 when another move works just as well.
 */
function evaluateRemainingHand(hand, usedTiles) {
  const usedIds = new Set(usedTiles.map((t) => t.id));
  const rem = hand.filter((t) => !usedIds.has(t.id));
  if (rem.length === 0) return 0;

  let val = 0;
  for (const t of rem) {
    val += tileKeepValue(t, rem);
  }
  const remCombos = getAllValidCombos(rem);
  if (remCombos.some((c) => c.combo.isSupreme)) val += 32;
  if (remCombos.some((c) => c.combo.isQuartet)) val += 45;
  return val;
}

/**
 * Check if remaining hand has an unbeatable/near-unbeatable single or pair to regain/keep lead.
 */
function hasStrongLeadKeeper(hand, excludeIds = new Set()) {
  const rem = hand.filter((t) => !excludeIds.has(t.id));
  return rem.some(
    (t) =>
      (t.suit === 'civil' && t.rank >= 10) || // 天 or 地
      (t.suit === 'military' && t.militaryValue === 9) // 武九
  );
}

/**
 * Choose which tiles to discard face-down (躝牌).
 * Evaluates combinations so we throw isolated low deadwood and keep pairs/至尊/top bosses intact.
 */
function pickDiscardTiles(hand, count) {
  if (count >= hand.length) return hand.map((t) => t.id);

  // For small counts (1..3 out of <=8 tiles), pick the exact subset that maximizes remaining hand value!
  let bestIds = null;
  let bestRemScore = -Infinity;

  const chosen = [];
  function dfs(startIdx) {
    if (chosen.length === count) {
      const remScore = evaluateRemainingHand(hand, chosen);
      if (remScore > bestRemScore) {
        bestRemScore = remScore;
        bestIds = chosen.map((t) => t.id);
      }
      return;
    }
    for (let i = startIdx; i <= hand.length - (count - chosen.length); i++) {
      chosen.push(hand[i]);
      dfs(i + 1);
      chosen.pop();
    }
  }
  dfs(0);
  return bestIds || hand.slice(0, count).map((t) => t.id);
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
  aiTier = 'master',
}) {
  // Arcade Difficulty Scaling:
  //   - 'rookie': occasionally plays looser legal moves (~35%) so newcomers learn & enjoy winning
  //   - 'regular': balanced authentic Tien Gow play (~12% looseness)
  //   - 'master': full optimal authentic Tien Gow strategy AI
  const looseChance = aiTier === 'rookie' ? 0.35 : aiTier === 'regular' ? 0.12 : 0;
  if (looseChance > 0 && hand.length > 0 && Math.random() < looseChance) {
    if (isLead && hand.length >= 2) {
      const singles = getAllValidCombos(hand, 1);
      if (singles.length > 0) {
        const sorted = [...singles].sort((a, b) => a.combo.rank - b.combo.rank);
        return { tileIds: [sorted[0].tiles[0].id], wantFaceUp: true };
      }
    } else if (!isLead && !isFinalTrick) {
      const beats = getBeatingCombos(hand, currentWinningCombo, { isFinalTrick, playerTricksWon });
      if (beats.length > 0 && Math.random() < 0.5) {
        return { tileIds: pickDiscardTiles(hand, requiredCount), wantFaceUp: false };
      }
    }
  }

  if (isLead) {
    const allCombos = getAllValidCombos(hand);
    const earlyGame = hand.length >= 6; // Turns 1–2 (6..8 tiles left)
    const lateGame = hand.length <= 4;  // Closing phase (1..4 tiles left)

    // 1. FINISHING MOVE: If one valid combo empties our entire hand (結牌!), ALWAYS play it!
    const finishing = allCombos.filter((c) => c.tiles.length === hand.length);
    if (finishing.length > 0) {
      finishing.sort((a, b) => {
        if (a.combo.isQuartet !== b.combo.isQuartet) return a.combo.isQuartet ? -1 : 1;
        if (a.combo.isSupreme !== b.combo.isSupreme) return a.combo.isSupreme ? -1 : 1;
        return b.combo.rank - a.combo.rank;
      });
      return { tileIds: finishing[0].tiles.map((t) => t.id), wantFaceUp: true };
    }

    // 2. SPECIAL PRO SETUP (3 tiles left: 天 + 至尊):
    // Lead 單天 first (100% unbeatable!) -> guarantees keeping lead for 至尊結 (×2) on the final trick!
    const supreme = allCombos.find((c) => c.combo.isSupreme);
    if (supreme && hand.length === 3) {
      const supIds = new Set(supreme.tiles.map((t) => t.id));
      const extraTile = hand.find((t) => !supIds.has(t.id));
      if (
        extraTile &&
        ((extraTile.suit === 'civil' && extraTile.rank === 11) || // 單天 (100% unbeatable)
          (extraTile.suit === 'military' && extraTile.militaryValue === 9)) // 單武九 (100% unbeatable!)
      ) {
        return { tileIds: [extraTile.id], wantFaceUp: true };
      }
      // Otherwise lead 至尊 right now before risking losing lead forever!
      return { tileIds: supreme.tiles.map((t) => t.id), wantFaceUp: true };
    }

    // 3. QUARTET (賀四大): Always strong when led (4 棟 + instant 賀四大 bonus);
    // prefer saving 四天九 for a 4-tile 四大結 if we only have 5 tiles and a guaranteed single!
    const quartets = allCombos.filter((c) => c.combo.isQuartet);
    if (quartets.length > 0) {
      quartets.sort((a, b) => b.combo.rank - a.combo.rank);
      const q = quartets[0];
      if (hand.length === 5) {
        const qIds = new Set(q.tiles.map((t) => t.id));
        const extra = hand.find((t) => !qIds.has(t.id));
        if (
          extra &&
          ((extra.suit === 'civil' && extra.rank === 11) ||
            (extra.suit === 'military' && extra.militaryValue === 9))
        ) {
          // Lead 單天 / 單武九 first -> then close with 四大結 (×4)!!
          return { tileIds: [extra.id], wantFaceUp: true };
        }
      }
      // In early game, don't randomly lead a vulnerable 四和五 if we have safer plays; 四天九/四地八/四人七 are great
      if (!earlyGame || q.combo.rank >= 2) {
        return { tileIds: q.tiles.map((t) => t.id), wantFaceUp: true };
      }
    }

    // 4. SUPREME PAIR (至尊寶) timing:
    // Remember: 至尊 ONLY wins when led!
    // - In late game (<=4 tiles): lead it now to secure 2 棟 + 賀尊 + keep lead!
    // - In early/mid game (>=5 tiles): if we do NOT hold 天/地/武九 to recapture lead later, lead 至尊 while we hold lead;
    //   if we DO hold strong lead-retakers, save 至尊 for mid/late game instead of blowing it on Turn 1!
    if (supreme) {
      const supIds = new Set(supreme.tiles.map((t) => t.id));
      if (lateGame || !hasStrongLeadKeeper(hand, supIds)) {
        return { tileIds: supreme.tiles.map((t) => t.id), wantFaceUp: true };
      }
    }

    // 5. LATE-GAME MULTI-TILE CONTROL (hand.length <= 5):
    // NOW is the smart time to unleash 3-tile combos (like 三武天九「天九九」/ 三文天九 / 三武地八)
    // or top pairs (雙天 / 雙地 / 天九) to lock 4 棟 or set up 結牌!
    const threeTiles = allCombos
      .filter((c) => c.tiles.length === 3)
      .sort((a, b) => b.combo.rank - a.combo.rank);

    if (!earlyGame && threeTiles.length > 0) {
      const best3 = threeTiles[0];
      // Play top 3-tile (天九/地八) when <= 5 tiles left (especially when it wins 3 棟 & keeps lead!)
      if (best3.combo.rank >= 3 || (hand.length <= 4 && best3.combo.rank >= 2)) {
        return { tileIds: best3.tiles.map((t) => t.id), wantFaceUp: true };
      }
    }

    // 6. SMART 2-TILE LEADS (Pairs / 文武配):
    // - Early game (6..8 tiles): Do NOT waste 雙天 / 天九 / 三武天九 components on Turn 1 unless we have no other play!
    //   Prefer solid mid-strength pairs (e.g. 雙人/雙鵝/雙梅/雙長三 or 雙武八/雙武七) that force opponents to spend pairs
    //   WITHOUT breaking up our 天/武九/至尊 closers.
    // - Mid/Late game (<=5 tiles): Unleash strong pairs (雙天/雙地/雙武九/天九/地八) to dominate the table!
    const pairs = allCombos.filter(
      (c) => c.tiles.length === 2 && !c.combo.isSupreme
    );

    if (pairs.length > 0) {
      if (earlyGame) {
        // Look for a clean mid-strong pair that does NOT waste 天 (rank 11) or 武九 (mil 9) on Turn 1
        const safeEarlyPairs = pairs
          .filter((p) => {
            const usesBoss = p.tiles.some(
              (t) => (t.suit === 'civil' && t.rank === 11) || (t.suit === 'military' && t.militaryValue === 9)
            );
            if (usesBoss) return false;
            if (p.combo.category === 'PAIR_CIVIL') return p.combo.rank >= 5 && p.combo.rank <= 9; // 板凳..人
            if (p.combo.category === 'PAIR_MILITARY') return p.combo.rank >= 4 && p.combo.rank <= 5; // 武七/武八
            if (p.combo.category === 'MIXED_2') return p.combo.rank === 2 || p.combo.rank === 3; // 人七/地八
            return false;
          })
          .sort((a, b) => evaluateRemainingHand(hand, b.tiles) - evaluateRemainingHand(hand, a.tiles));

        if (safeEarlyPairs.length > 0 && playerTricksWon < 2) {
          return { tileIds: safeEarlyPairs[0].tiles.map((t) => t.id), wantFaceUp: true };
        }
      } else {
        // Mid/Late game: play strong pairs/mixed-2 (雙天, 雙地, 雙武九, 天九, 地八, or any high civil pair)
        const strongPairs = pairs
          .filter(
            (p) =>
              (p.combo.category === 'PAIR_CIVIL' && p.combo.rank >= 7) ||
              (p.combo.category === 'PAIR_MILITARY' && p.combo.rank >= 5) ||
              (p.combo.category === 'MIXED_2' && p.combo.rank >= 3)
          )
          .sort((a, b) => b.combo.rank - a.combo.rank);
        if (strongPairs.length > 0) {
          return { tileIds: strongPairs[0].tiles.map((t) => t.id), wantFaceUp: true };
        }
      }
    }

    // 7. SMART SINGLE-TILE LEAD STRATEGY (authentic Cantonese probing & deadwood shedding):
    const singles = allCombos.filter((c) => c.tiles.length === 1);

    if (earlyGame) {
      // Early game (6..8 tiles):
      // - If we already have >= 2 棟: shed a weak isolated tile to save our bosses for 尾巡結牌.
      // - If we have 0..1 棟: lead a solid mid-high single (like 人/鵝/梅/地 or 武八/武七) that does NOT break
      //   a strong pair/至尊/天九九! Avoid blindly slamming 天 or dumping junk if we can test with a clean mid-high card.
      if (playerTricksWon >= 2) {
        const shed = [...singles].sort(
          (a, b) => evaluateRemainingHand(hand, b.tiles) - evaluateRemainingHand(hand, a.tiles)
        );
        return { tileIds: [shed[0].tiles[0].id], wantFaceUp: true };
      }

      const scoredEarlySingles = singles.map((s) => {
        const t = s.tiles[0];
        const remVal = evaluateRemainingHand(hand, s.tiles);
        // Sweet spot for Turn 1–2 single lead: rank 6..10 civil (梅..地) or rank 4..5 military (武七/武八)
        // Slight penalty for burning rank 11 (天) or rank 6 military (武九) on Turn 1 if other decent leads exist
        let leadBonus = 0;
        if (t.suit === 'civil') {
          if (t.rank >= 7 && t.rank <= 10) leadBonus = 18;      // 梅/鵝/人/地 — great probing lead
          else if (t.rank === 11) leadBonus = 6;                // 天 — prefer saving unless isolated
          else if (t.rank >= 4) leadBonus = 10;                 // 斧頭/板凳/長三
          else leadBonus = 4;                                   // 紅頭十/高腳七/拎冧六
        } else {
          if (t.rank === 5 || t.rank === 4) leadBonus = 16;     // 武八 / 武七 — great probing lead
          else if (t.rank === 6) leadBonus = 7;                 // 武九 — prefer saving for 天九/雙武九/結牌
          else leadBonus = 3;
        }
        return { s, score: remVal + leadBonus };
      });
      scoredEarlySingles.sort((a, b) => b.score - a.score);
      return { tileIds: [scoredEarlySingles[0].s.tiles[0].id], wantFaceUp: true };
    }

    // Mid/Late game singles (hand.length <= 5):
    // If we already have >= 2 棟 and >= 3 tiles left, shed a weak tile to save our top boss for 尾巡結牌!
    if (playerTricksWon >= 2 && hand.length >= 3 && singles.length >= 2) {
      const shed = [...singles].sort(
        (a, b) => evaluateRemainingHand(hand, b.tiles) - evaluateRemainingHand(hand, a.tiles)
      );
      return { tileIds: [shed[0].tiles[0].id], wantFaceUp: true };
    }

    // Otherwise fight to take/keep control with our strongest single (preserving intact combos on ties)
    singles.sort((a, b) => {
      if (b.combo.rank !== a.combo.rank) return b.combo.rank - a.combo.rank;
      return evaluateRemainingHand(hand, b.tiles) - evaluateRemainingHand(hand, a.tiles);
    });
    return { tileIds: [singles[0].tiles[0].id], wantFaceUp: true };
  }

  // ==================== FOLLOWING ====================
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

  // Score beating options: prefer cheapest rank that ALSO preserves our remaining hand structure (don't break pairs/至尊!)
  const scoredBeats = beating.map((opt) => ({
    opt,
    remVal: evaluateRemainingHand(hand, opt.tiles),
    rankCost: opt.combo.rank * 3.5,
  }));
  scoredBeats.sort((a, b) => {
    // Primary: maximize remaining hand value minus slight cost for spending a higher rank
    return (b.remVal - b.rankCost) - (a.remVal - a.rankCost);
  });

  const bestBeat = scoredBeats[0].opt;

  // 1. Final trick (結牌!): ALWAYS take the win!
  if (isFinalTrick) {
    return {
      tileIds: bestBeat.tiles.map((t) => t.id),
      wantFaceUp: true,
    };
  }

  // 2. 4th player in trick (playsSoFarCount === 3): beating GUARANTEES winning the trick & taking lead!
  if (playsSoFarCount === 3) {
    // Only pass if we'd have to break 至尊/四大 for a single early trick when we already have >= 2 棟
    const hadSupreme = getAllValidCombos(hand).some((c) => c.combo.isSupreme);
    const keepsSupreme = getAllValidCombos(
      hand.filter((t) => !bestBeat.tiles.some((u) => u.id === t.id))
    ).some((c) => c.combo.isSupreme);

    if (hadSupreme && !keepsSupreme && requiredCount === 1 && playerTricksWon >= 2 && hand.length >= 4) {
      return { tileIds: pickDiscardTiles(hand, requiredCount), wantFaceUp: false };
    }
    return {
      tileIds: bestBeat.tiles.map((t) => t.id),
      wantFaceUp: true,
    };
  }

  // 3. If we have 0 棟, prioritize getting on the board (avoid -5 食白果 & final-trick lock!)
  if (playerTricksWon === 0) {
    return {
      tileIds: bestBeat.tiles.map((t) => t.id),
      wantFaceUp: true,
    };
  }

  // 4. Mid-trick restraint (when players still act after us):
  // Don't blow 天 (rank 11) or 武九 (mil 9) on a 1-tile early trick when we already have >= 2 棟 and >= 4 tiles left,
  // or break 至尊 just to chase a 1-tile trick!
  if (requiredCount === 1 && playerTricksWon >= 2 && hand.length >= 4) {
    const t = bestBeat.tiles[0];
    const isTopBoss = (t.suit === 'civil' && t.rank === 11) || (t.suit === 'military' && t.militaryValue === 9);
    if (isTopBoss) {
      return {
        tileIds: pickDiscardTiles(hand, requiredCount),
        wantFaceUp: false,
      };
    }
  }

  return {
    tileIds: bestBeat.tiles.map((t) => t.id),
    wantFaceUp: true,
  };
}
