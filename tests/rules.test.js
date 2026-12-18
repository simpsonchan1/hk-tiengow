import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_TILES,
  classifyCombo,
  canBeat,
  validateMove,
  calculateInstantBonus,
  calculateRoundScore,
  createShuffledDeck,
} from '../public/shared/tiengow-rules.js';
import { chooseAiMove } from '../server/ai.js';

const byCode = (code, copy = 1) => ALL_TILES.find((t) => t.code === code && t.copy === copy);

test('Deck has exactly 32 authentic Tien Gow tiles (22 civil, 10 military)', () => {
  assert.equal(ALL_TILES.length, 32);
  const civil = ALL_TILES.filter((t) => t.suit === 'civil');
  const military = ALL_TILES.filter((t) => t.suit === 'military');
  assert.equal(civil.length, 22);
  assert.equal(military.length, 10);

  // Verify civil ordering: 天 > 地 > 人 > 鵝 > 梅 > 長三 > 板凳 > 斧頭 > 紅頭十 > 高腳七 > 拎冧六
  const order = ['tin', 'dei', 'yan', 'go', 'mui', 'cheung3', 'bandang', 'futau', 'hung10', 'go7', 'ling6'];
  for (let i = 0; i < order.length - 1; i++) {
    const high = byCode(order[i]);
    const low = byCode(order[i + 1]);
    assert.ok(high.rank > low.rank, `${high.name} should outrank ${low.name}`);
  }
});

test('Singletons: Civil beats Civil, Military beats Military, cross-suit & ties forbidden', () => {
  const tin = classifyCombo([byCode('tin')]);
  const dei = classifyCombo([byCode('dei')]);
  const m9a = classifyCombo([byCode('m9_45')]);
  const m9b = classifyCombo([byCode('m9_36')]);
  const m8 = classifyCombo([byCode('m8_26')]);

  assert.equal(canBeat(tin, dei), true);
  assert.equal(canBeat(dei, tin), false);
  assert.equal(canBeat(tin, m9a), false, 'Civil cannot beat Military');
  assert.equal(canBeat(m9a, dei), false, 'Military cannot beat Civil');
  assert.equal(canBeat(m9a, m8), true);
  assert.equal(canBeat(m9a, m9b), false, 'Equal military rank cannot beat each other');
});

test('Supreme Pair (至尊寶 4-2 + 1-2): unbeatable when led, cannot beat when following', () => {
  const supreme = classifyCombo([byCode('m6_24'), byCode('m3_12')]);
  const doubleTin = classifyCombo([byCode('tin', 1), byCode('tin', 2)]);
  const doubleNine = classifyCombo([byCode('m9_45'), byCode('m9_36')]);
  const doubleFive = classifyCombo([byCode('m5_14'), byCode('m5_23')]);

  assert.equal(supreme.category, 'SUPREME_MILITARY');
  assert.equal(supreme.isSupreme, true);
  assert.equal(canBeat(doubleTin, supreme), false, 'Double Heaven cannot beat led Supreme Pair');
  assert.equal(canBeat(doubleNine, supreme), false, 'Double Nine cannot beat led Supreme Pair');
  assert.equal(canBeat(supreme, doubleFive), false, 'Supreme Pair cannot beat even Double Five when following');
});

test('Mixed combos (2, 3, 4 tiles) respect strict structure and ranking', () => {
  const tinGow = classifyCombo([byCode('tin', 1), byCode('m9_45')]);
  const deiBat = classifyCombo([byCode('dei', 1), byCode('m8_26')]);
  const doubleTin = classifyCombo([byCode('tin', 1), byCode('tin', 2)]);

  assert.equal(tinGow.category, 'MIXED_2');
  assert.equal(canBeat(tinGow, deiBat), true);
  assert.equal(canBeat(tinGow, doubleTin), false, 'Mixed-2 cannot beat Civil Pair');
  assert.equal(canBeat(doubleTin, tinGow), false, 'Civil Pair cannot beat Mixed-2');

  // Invalid mixed pair (天 + 八)
  assert.equal(classifyCombo([byCode('tin', 1), byCode('m8_26')]), null);

  // Triplets: 2C1M vs 1C2M cannot cross-beat
  const tri2C1M_tin = classifyCombo([byCode('tin', 1), byCode('tin', 2), byCode('m9_45')]);
  const tri1C2M_tin = classifyCombo([byCode('tin', 1), byCode('m9_45'), byCode('m9_36')]);
  const tri2C1M_dei = classifyCombo([byCode('dei', 1), byCode('dei', 2), byCode('m8_26')]);

  assert.equal(tri2C1M_tin.category, 'MIXED_3_2C1M');
  assert.equal(tri1C2M_tin.category, 'MIXED_3_1C2M');
  assert.equal(canBeat(tri2C1M_tin, tri2C1M_dei), true);
  assert.equal(canBeat(tri2C1M_tin, tri1C2M_tin), false, '2C1M cannot beat 1C2M');

  // Quartets (四大)
  const quadTin = classifyCombo([byCode('tin', 1), byCode('tin', 2), byCode('m9_45'), byCode('m9_36')]);
  const quadDei = classifyCombo([byCode('dei', 1), byCode('dei', 2), byCode('m8_26'), byCode('m8_35')]);
  assert.equal(quadTin.category, 'MIXED_4');
  assert.equal(quadTin.isQuartet, true);
  assert.equal(canBeat(quadTin, quadDei), true);
  assert.equal(canBeat(quadDei, quadTin), false);
});

test('Final trick 結棟 rule: 0-棟 player cannot beat single final trick, but CAN beat multi-tile final trick', () => {
  const tin = classifyCombo([byCode('tin')]);
  const dei = classifyCombo([byCode('dei')]);
  const doubleTin = classifyCombo([byCode('tin', 1), byCode('tin', 2)]);
  const doubleDei = classifyCombo([byCode('dei', 1), byCode('dei', 2)]);

  // 0 棟 on 1-tile final trick -> forbidden
  assert.equal(canBeat(tin, dei, { isFinalTrick: true, playerTricksWon: 0 }), false);
  // 1 棟 on 1-tile final trick -> allowed (1 + 1 = 2 棟)
  assert.equal(canBeat(tin, dei, { isFinalTrick: true, playerTricksWon: 1 }), true);
  // 0 棟 on 2-tile final trick -> allowed (0 + 2 = 2 棟)
  assert.equal(canBeat(doubleTin, doubleDei, { isFinalTrick: true, playerTricksWon: 0 }), true);

  // Also verified via validateMove
  const hand = [byCode('tin')];
  const res = validateMove({
    hand,
    tileIds: [hand[0].id],
    isLead: false,
    currentWinningCombo: dei,
    requiredCount: 1,
    wantFaceUp: true,
    isFinalTrick: true,
    playerTricksWon: 0,
  });
  assert.equal(res.ok, false);
});

test('Authentic Cantonese Tien Gow scoring (4棟打和, 0棟輸5, 入一賠付, 莊倍, 至尊結, 賀尊/賀四大)', () => {
  // Banker = seat 0 (streak 0 => mult 2), Winner = seat 0 (Banker wins!)
  // Tricks: [2, 0, 1, 5] => sum = 8
  // Seat 1 (0 棟): -5 * 2 = -10
  // Seat 2 (1 棟): -3 * 2 = -6
  // Seat 3 (5 棟 入一): +1 * 2 = +2 (paid BY winner seat 0!)
  // Seat 0 (winner): +10 + 6 - 2 = +14
  const score = calculateRoundScore({
    tricksWon: [2, 0, 1, 5],
    winnerSeat: 0,
    bankerSeat: 0,
    bankerStreak: 0,
    winningCombo: classifyCombo([byCode('tin')]),
  });
  assert.deepEqual(score.deltas, [14, -10, -6, 2]);
  assert.equal(score.deltas.reduce((a, b) => a + b, 0), 0);
  assert.equal(score.bankerRetained, true);
  assert.equal(score.nextBankerStreak, 1);

  // Non-banker (seat 1) wins with 至尊結 (×2), Banker is seat 0 (streak 1 => mult 3)
  // Tricks: [0, 4, 4, 0] -> Seat 0 (Banker, 0棟): -5 * 3 * 2 = -30; Seat 2 (4棟): 0; Seat 3 (0棟): -5 * 1 * 2 = -10; Winner Seat 1: +40
  const score2 = calculateRoundScore({
    tricksWon: [0, 4, 4, 0],
    winnerSeat: 1,
    bankerSeat: 0,
    bankerStreak: 1,
    winningCombo: classifyCombo([byCode('m6_24'), byCode('m3_12')]),
  });
  assert.deepEqual(score2.deltas, [-30, 40, 0, -10]);
  assert.equal(score2.deltas.reduce((a, b) => a + b, 0), 0);
  assert.equal(score2.nextBankerSeat, 1);
  assert.equal(score2.nextBankerStreak, 0);

  // Instant bonus: Non-banker (seat 2) leads 至尊寶 when seat 0 is Banker (streak 0 => mult 2)
  // Seat 0 pays 2*2=4; Seat 1 pays 2*1=2; Seat 3 pays 2*1=2; Seat 2 gets +8
  const bonus = calculateInstantBonus({
    actorSeat: 2,
    combo: classifyCombo([byCode('m6_24'), byCode('m3_12')]),
    bankerSeat: 0,
    bankerStreak: 0,
  });
  assert.deepEqual(bonus.deltas, [-4, -2, 8, -2]);
});

test('Full 20-round simulated 4-AI Tien Gow match obeys all rules & invariants', () => {
  let bankerSeat = 0;
  let bankerStreak = 0;
  const totalScores = [0, 0, 0, 0];

  for (let round = 0; round < 20; round++) {
    const deck = createShuffledDeck();
    const hands = [
      deck.slice(0, 8),
      deck.slice(8, 16),
      deck.slice(16, 24),
      deck.slice(24, 32),
    ];
    const tricksWon = [0, 0, 0, 0];
    let leader = bankerSeat;
    let lastWinningCombo = null;

    while (hands[0].length > 0) {
      let currentWinningCombo = null;
      let currentWinner = leader;
      let requiredCount = 0;

      for (let step = 0; step < 4; step++) {
        const seat = (leader + step) % 4;
        const isLead = step === 0;
        const isFinalTrick = !isLead && hands[seat].length === requiredCount;

        const move = chooseAiMove({
          hand: hands[seat],
          isLead,
          currentWinningCombo,
          requiredCount,
          isFinalTrick,
          playerTricksWon: tricksWon[seat],
          playsSoFarCount: step,
        });

        const check = validateMove({
          hand: hands[seat],
          tileIds: move.tileIds,
          isLead,
          currentWinningCombo,
          requiredCount,
          wantFaceUp: move.wantFaceUp,
          isFinalTrick,
          playerTricksWon: tricksWon[seat],
        });
        assert.equal(check.ok, true, `AI move must be legal: ${check.error}`);

        // Remove played tiles
        const playedSet = new Set(move.tileIds);
        hands[seat] = hands[seat].filter((t) => !playedSet.has(t.id));

        if (isLead) {
          requiredCount = move.tileIds.length;
          currentWinningCombo = check.combo;
          currentWinner = seat;
          const bonus = calculateInstantBonus({
            actorSeat: seat,
            combo: check.combo,
            bankerSeat,
            bankerStreak,
          });
          if (bonus) {
            for (let i = 0; i < 4; i++) totalScores[i] += bonus.deltas[i];
          }
        } else if (check.mode === 'beat') {
          currentWinningCombo = check.combo;
          currentWinner = seat;
        }
      }

      tricksWon[currentWinner] += requiredCount;
      leader = currentWinner;
      lastWinningCombo = currentWinningCombo;
    }

    // Invariants at end of round
    assert.equal(tricksWon.reduce((a, b) => a + b, 0), 8, 'Total tricks must always equal 8');
    assert.ok(tricksWon[leader] >= 2, 'Round winner must always finish with at least 2 棟');

    const result = calculateRoundScore({
      tricksWon,
      winnerSeat: leader,
      bankerSeat,
      bankerStreak,
      winningCombo: lastWinningCombo,
    });
    for (let i = 0; i < 4; i++) totalScores[i] += result.deltas[i];
    bankerSeat = result.nextBankerSeat;
    bankerStreak = result.nextBankerStreak;
  }

  assert.equal(totalScores.reduce((a, b) => a + b, 0), 0, 'Total match scores must remain strictly zero-sum');
});

test('Exhaustive 32x32 single-tile & Dei-vs-Go (地 vs 鵝/和) ranking verification', () => {
  const dei1 = byCode('dei', 1);
  const dei2 = byCode('dei', 2);
  const go1 = byCode('go', 1);
  const go2 = byCode('go', 2);

  // Explicit 地 vs 鵝(和) checks across single, pair, mixed-2, mixed-3, mixed-4
  assert.equal(canBeat(classifyCombo([dei1]), classifyCombo([go1])), true, '單地 must beat 單鵝(和)');
  assert.equal(canBeat(classifyCombo([go1]), classifyCombo([dei1])), false, '單鵝(和) must NEVER beat 單地');
  assert.equal(canBeat(classifyCombo([dei1, dei2]), classifyCombo([go1, go2])), true, '雙地 must beat 雙鵝');
  assert.equal(canBeat(classifyCombo([go1, go2]), classifyCombo([dei1, dei2])), false, '雙鵝 must NEVER beat 雙地');
  assert.equal(
    canBeat(classifyCombo([dei1, byCode('m8_26')]), classifyCombo([go1, byCode('m5_14')])),
    true,
    '地八 must beat 和五'
  );
  assert.equal(
    canBeat(classifyCombo([go1, byCode('m5_14')]), classifyCombo([dei1, byCode('m8_26')])),
    false,
    '和五 must NEVER beat 地八'
  );

  // Exhaustive 32x32 single-tile matrix (1024 matchups)
  for (const a of ALL_TILES) {
    for (const b of ALL_TILES) {
      const ca = classifyCombo([a]);
      const cb = classifyCombo([b]);
      const expected = a.suit === b.suit && a.rank > b.rank;
      assert.equal(
        canBeat(ca, cb),
        expected,
        `Single matchup mismatch: ${a.fullName}(${a.suit}#${a.rank}) vs ${b.fullName}(${b.suit}#${b.rank})`
      );
    }
  }
});

test('AI Strategy: does NOT open Turn 1 with 天九九 (三武天九), and sets up 單天 -> 至尊結 at 3 tiles', () => {
  // Hand containing 天九九 (天 + 武九 + 武九) plus 5 normal tiles on Turn 1
  const openingHand = [
    byCode('tin', 1),
    byCode('m9_45'),
    byCode('m9_36'),
    byCode('yan', 1),
    byCode('mui', 1),
    byCode('futau', 1),
    byCode('ling6', 1),
    byCode('m8_26'),
  ];
  const openMove = chooseAiMove({
    hand: openingHand,
    isLead: true,
    currentWinningCombo: null,
    requiredCount: 0,
    isFinalTrick: false,
    playerTricksWon: 0,
    playsSoFarCount: 0,
  });
  const openCombo = classifyCombo(openingHand.filter((t) => openMove.tileIds.includes(t.id)));
  assert.ok(openCombo, 'Opening AI move must be a valid combo');
  assert.notEqual(
    openCombo.category,
    'MIXED_3_1C2M',
    `AI should NOT waste 三武天九 (天九九) on Turn 1; got ${openCombo.label}`
  );
  assert.ok(openMove.tileIds.length <= 2, 'Turn 1 lead without 四大 should not dump 3 tiles');

  // At 3 tiles left: 天 + 至尊 (大頭六 + 山雞) -> smart AI leads 單天 first to guarantee 至尊結 (×2)!
  const threeTileHand = [byCode('tin', 1), byCode('m6_24'), byCode('m3_12')];
  const setupMove = chooseAiMove({
    hand: threeTileHand,
    isLead: true,
    currentWinningCombo: null,
    requiredCount: 0,
    isFinalTrick: false,
    playerTricksWon: 2,
    playsSoFarCount: 0,
  });
  assert.deepEqual(
    setupMove.tileIds,
    [byCode('tin', 1).id],
    'With 3 tiles (天 + 至尊), AI should lead 單天 first to guarantee 至尊結 (×2)'
  );
});
