/**
 * Interactive 3-Minute Cantonese Tien Gow Tutorial (5 Hands-On Stages)
 * Fully bilingual: 繁體中文 / Easy-to-Understand English (keeps authentic Cantonese VO!)
 */
import { ALL_TILES } from '../shared/tiengow-rules.js';
import { isEn, localizeTileName } from '../shared/i18n.js';
import { renderDominoSvg } from './domino-svg.js';
import { sound } from './sound.js';

const tileByCode = (code, copy = 1) =>
  ALL_TILES.find((t) => t.code === code && t.copy === copy) || ALL_TILES.find((t) => t.code === code);

function buildStages() {
  const en = isEn();
  return [
    {
      id: 1,
      badge: en ? 'STAGE 1 / 5 · TWO SUITS' : '第 1 / 5 關 · 文武單支',
      title: en ? 'Civil vs. Military: Which tile beats [Harmony]?' : '文武分家：邊隻牌打贏【單鵝】？',
      prompt: en
        ? 'Your opponent led a Civil tile: [Harmony] (#4 Civil). Rule #1: Civil ONLY beats Civil, and Military ONLY beats Military! Pick 1 tile below that beats Harmony, then click "Beat It!".'
        : '對家領出文子【單鵝 (和)】。記住：文子只可以打文子，武子只可以打武子！請喺下方揀 1 隻可以壓贏佢嘅牌，然後按「打！」。',
      tableLabel: en ? 'Opponent Played: Civil [Harmony] (#4 Rank)' : '對家出牌：文子【單鵝 (和)】(第 4 大)',
      tableTiles: [tileByCode('go', 1)],
      hand: [tileByCode('dei', 1), tileByCode('mui', 1), tileByCode('m9_45', 1)],
      mode: 'pick',
      requiredCount: 1,
      actionText: en ? '⚡ Beat It!' : '⚡ 打！',
      validate(selected) {
        if (selected.length !== 1) {
          return { ok: false, msg: en ? 'Tap 1 tile from your hand first!' : '請先點選 1 隻手牌！' };
        }
        const t = selected[0];
        if (t.code === 'dei') {
          return {
            ok: true,
            voice: 'beat',
            msg: en
              ? '✅ Spot on! [Earth] is #2 Civil (Heaven > Earth > Man > Harmony), so it cleanly beats Harmony! Remember: Civil and Military never cross-beat.'
              : '✅ 啱晒！【地】係文子第 2 大（天 > 地 > 人 > 鵝），成功壓贏單鵝！記住：文武唔可以互打！',
          };
        }
        if (t.suit === 'military') {
          return {
            ok: false,
            msg: en
              ? '❌ Not allowed! [Mil 9] is a Military tile — even with 9 pips, Military tiles CANNOT beat a Civil tile! Try a higher Civil tile.'
              : '❌ 唔得！【武九】係武子，就算點數大都唔可以打文子【鵝】！試吓揀更大嘅文子。',
          };
        }
        return {
          ok: false,
          msg: en
            ? '❌ Too small! [Plum] is #5 Civil, which ranks below #4 [Harmony]. Try picking [Earth] (#2 Civil)!'
            : '❌ 唔夠大！【梅】喺文子排第 5，細過排第 4 嘅【鵝】！試吓揀【地】（第 2 大）！',
        };
      },
    },
    {
      id: 2,
      badge: en ? 'STAGE 2 / 5 · MIXED COMBOS' : '第 2 / 5 關 · 文武組合',
      title: en ? 'The 4 Mixed Pairs: Build [Heaven 9] to beat [Earth 8]' : '四大文武配：砌出【天九】壓贏【地八】',
      prompt: en
        ? 'Opponent played a 2-tile mixed combo: [Earth 8] (Earth + Mil 8). Mixed combo rank: Heaven 9 > Earth 8 > Man 7 > Harmony 5. Pick 2 tiles to form [Heaven 9] and hit "Beat It!"'
        : '對家出 2 隻文武組合【地八】（地＋武八）。四大文武配順序：天九 > 地八 > 人七 > 和五。請揀 2 隻牌組成【天九】按「打！」',
      tableLabel: en ? 'Opponent Played: 2-Tile [Earth 8]' : '對家出牌：2 隻【地八】',
      tableTiles: [tileByCode('dei', 1), tileByCode('m8_26', 1)],
      hand: [tileByCode('tin', 1), tileByCode('m9_45', 1), tileByCode('yan', 1), tileByCode('m7_34', 1)],
      mode: 'pick',
      requiredCount: 2,
      actionText: en ? '⚡ Play [Heaven 9]!' : '⚡ 打出【天九】！',
      validate(selected) {
        if (selected.length !== 2) {
          return { ok: false, msg: en ? 'Opponent played 2 tiles — you must select exactly 2 tiles!' : '對家出 2 隻牌，你要揀剛好 2 隻牌先可以打！' };
        }
        const codes = new Set(selected.map((t) => t.code));
        if (codes.has('tin') && codes.has('m9_45')) {
          return {
            ok: true,
            cutIn: 'mixed',
            cutInLabel: '天九',
            voice: 'tin_gow',
            msg: en
              ? '✅ Awesome! [Heaven] + [Mil 9] = [Heaven 9], the strongest mixed combo! You can also play 3-tile combos or all 4 tiles for a Grand Quartet!'
              : '✅ 靚爆！【天】配【武九】＝【天九】，係四大文武組合最大！進階仲可以出 3 隻（天九九）或 4 隻（四天九賀四大）！',
          };
        }
        if (codes.has('yan') && codes.has('m7_34')) {
          return {
            ok: false,
            msg: en
              ? '❌ [Man 7] is smaller than [Earth 8]! Pick [Heaven] + [Mil 9] to make [Heaven 9]!'
              : '❌ 【人七】細過【地八】！試吓揀【天】＋【武九】組成最大嘅【天九】！',
          };
        }
        return {
          ok: false,
          msg: en
            ? '❌ Not a valid mixed pair! Pairs are Heaven+9, Earth+8, Man+7, Harmony+5. Select [Heaven] + [Mil 9]!'
            : '❌ 呢兩隻唔係合法文武組合！天配九、地配八、人配七、鵝配五 — 試吓揀【天】＋【武九】！',
        };
      },
    },
    {
      id: 3,
      badge: en ? 'STAGE 3 / 5 · FOLDING SMART' : '第 3 / 5 關 · 暗墊技巧',
      title: en ? "Can't beat it? Fold Face-Down strategically!" : '冇牌大過點算？醒目「暗墊（躝牌）」',
      prompt: en
        ? 'Opponent played [Twin Heaven] — the highest Civil pair, unbeatable! You must still put in 2 tiles, so pick your 2 WEAKEST tiles to Fold Face-Down and save [Earth] and [Mil 8] for later tricks!'
        : '對家出咗文子最大對子【雙天】，冇任何牌大過佢！跟牌必須出返 2 隻，請揀手牌最細嘅 2 隻散牌按「暗墊」，留住大牌【地】同【武八】之後搶棟！',
      tableLabel: en ? 'Opponent Played: Unbeatable [Twin Heaven]' : '對家出牌：文子最大【雙天】',
      tableTiles: [tileByCode('tin', 1), tileByCode('tin', 2)],
      hand: [tileByCode('dei', 1), tileByCode('go7', 1), tileByCode('ling6', 1), tileByCode('m8_26', 1)],
      mode: 'discard',
      requiredCount: 2,
      actionText: en ? '💨 Fold Face-Down (2 Tiles)' : '💨 暗墊（躝 2 隻）',
      validate(selected) {
        if (selected.length !== 2) {
          return { ok: false, msg: en ? 'Must select exactly 2 tiles to fold!' : '對家出 2 隻，暗墊亦必須揀剛好 2 隻牌！' };
        }
        const codes = new Set(selected.map((t) => t.code));
        if (codes.has('go7') && codes.has('ling6')) {
          return {
            ok: true,
            sfx: 'discard',
            msg: en
              ? '✅ Smart play! Folded tiles stay face-down (opponents cannot see what you threw away). Folding [Tall 7] + [Low 6] saves your strong [Earth] & [Mil 8]!'
              : '✅ 識打！暗墊嘅牌會反轉面蓋住（對手唔知你墊咗乜），墊走【高腳七】同【拎冧六】，完美保住【地】同【武八】！',
          };
        }
        return {
          ok: false,
          msg: en
            ? '💡 Tip: [Earth] and [Mil 8] are strong tiles — keep them! Fold your two weakest tiles: [Tall 7] + [Low 6]!'
            : '💡 貼士：【地】同【武八】都係大牌，墊走太可惜啦！試吓揀最細嘅【高腳七】＋【拎冧六】暗墊！',
        };
      },
    },
    {
      id: 4,
      badge: en ? 'STAGE 4 / 5 · SUPREME PAIR' : '第 4 / 5 關 · 必殺技至尊',
      title: en ? 'Unleash the Ultimate Combo: [👑 Supreme Pair]' : '發動傳說必殺技：【👑 至尊（大頭六＋山雞）】',
      prompt: en
        ? 'It is YOUR turn to lead first! You hold [Big 6 (2+4)] and [Rooster 3 (1+2)]. Select both tiles to unleash the unbeatable [Supreme Pair] Super Cut-In!'
        : '輪到你做莊先出（領牌）！你手上有【大頭六】同【山雞】，快啲揀齊呢 2 隻發動【至尊】必殺特寫！',
      tableLabel: en ? 'Your Lead! (Supreme Pair is UNBEATABLE when led first!)' : '輪到你領牌！（至尊先出無敵，無人打到！）',
      tableTiles: [],
      hand: [tileByCode('cheung3', 1), tileByCode('bandang', 1), tileByCode('m6_24', 1), tileByCode('m3_12', 1)],
      mode: 'pick',
      requiredCount: 2,
      actionText: en ? '👑 Unleash [Supreme Pair]!' : '👑 發動【至尊】！',
      validate(selected) {
        if (selected.length !== 2) {
          return { ok: false, msg: en ? 'Select [Big 6] + [Rooster 3] (2 tiles)!' : '請點選【大頭六】＋【山雞】共 2 隻牌！' };
        }
        const codes = new Set(selected.map((t) => t.code));
        if (codes.has('m6_24') && codes.has('m3_12')) {
          return {
            ok: true,
            cutIn: 'supreme',
            voice: 'supreme',
            msg: en
              ? '🔥 Legendary! Leading [Supreme Pair] is 100% unbeatable, awards an instant Supreme Bonus, and doubles your win if played on the final trick! (Remember: it only works when LEADING, not following!)'
              : '🔥 勁爆！【至尊】領出無敵兼即時「賀尊」收分，如果尾巡結牌更加係「至尊結 ×2」！但切記：跟人出牌時至尊唔可以打人，只可以暗墊！',
          };
        }
        return {
          ok: false,
          msg: en
            ? '❌ The Supreme Pair is [Big 6 (2+4)] + [Rooster 3 (1+2)]. Select those two blue Military tiles!'
            : '❌ 至尊係由武子【大頭六 (2+4)】＋【山雞 (1+2)】組成！試吓揀呢兩隻！',
        };
      },
    },
    {
      id: 5,
      badge: en ? 'STAGE 5 / 5 · FINAL TRICK & SCORING' : '第 5 / 5 關 · 結牌與計分',
      title: en ? 'Final Rule: The 0-Trick Final Rule & Easy Scoring' : '終極規矩：尾巡 0 棟「禁單結」＆計分口訣',
      prompt: en
        ? 'Final question! On the very last tile of the round (Final Trick), you currently have [0 Tricks] and hold [Heaven]. Opponent leads [Harmony] (1 tile). Can you win the round with your single [Heaven]?'
        : '最後一關！假設打到最後第 8 隻牌（尾巡），你之前仲係【0 棟】，手剩最後 1 隻【天】，對家出【單鵝】——你可以單支打贏結牌嗎？',
      mode: 'quiz',
      options: [
        {
          id: 'yes',
          label: en ? 'A. Yes! Heaven is the highest tile, so I win the round!' : 'A. 可以！【天】最大，照打贏結牌！',
          correct: false,
          feedback: en
            ? '❌ Close! Authentic Tien Gow rule: if you still have 0 Tricks on the final trick, you CANNOT win a 1-tile final trick (must finish with ≥2 tricks — only a 2+ tile final trick lets a 0-Trick player win!).'
            : '❌ 差少少！正宗廣東天九規定：如果去到尾巡仲係「0 棟」，唔可以用單支牌打贏結牌（必須暗墊輸 5 分），只可以用 2 隻以上組合（例如對子／天九／至尊）先可以「0 棟爆冷結牌」！',
        },
        {
          id: 'no',
          label: en ? 'B. No! On 0 Tricks you cannot win a 1-tile final trick (must fold, unless it is a 2+ tile combo)' : 'B. 唔可以！0 棟尾巡禁單結，必須暗墊（除非出 2 隻以上組合）',
          correct: true,
          feedback: en
            ? '✅ 100% Graduated! You now know all authentic Cantonese Tien Gow rules: 4 Tricks = Break Even, 0 Tricks = -5, Banker ×2 (stacks on win streaks)! Jump in and sweep the table!'
            : '✅ 滿分過關！你已經完全掌握正宗廣東天九規矩：4 棟打和、0 棟輸 5、贏家結牌兼連莊加倍！即刻落場大殺三方啦！',
        },
      ],
    },
  ];
}

export function initInteractiveTutorial({ dialog, bodyEl, getMyAvatar, onTriggerCutIn, onFinishAndPlay, onTutorialComplete }) {
  if (!dialog || !bodyEl) return { open: () => {}, refresh: () => {} };

  let stageIdx = 0;
  let selectedIds = new Set();
  let solved = false;
  let feedbackText = '';
  let feedbackKind = '';

  function resetStage(idx) {
    const stages = buildStages();
    stageIdx = Math.max(0, Math.min(stages.length - 1, idx));
    selectedIds = new Set();
    solved = false;
    feedbackText = '';
    feedbackKind = '';
    render();
  }

  function render() {
    const en = isEn();
    const stages = buildStages();
    const st = stages[stageIdx];
    const progressPct = Math.round(((stageIdx + (solved ? 1 : 0)) / stages.length) * 100);

    let stageContentHtml = '';

    if (st.mode === 'quiz') {
      const optsHtml = st.options
        .map(
          (opt) => `
          <button type="button" class="tut-quiz-btn ${solved && opt.correct ? 'is-correct' : ''}" data-quiz-id="${opt.id}" ${solved ? 'disabled' : ''}>
            ${opt.label}
          </button>
        `
        )
        .join('');

      stageContentHtml = `
        <div class="tut-scoring-card">
          ${
            en
              ? `<div class="tut-score-chip"><b>4 Tricks</b> Break Even (0)</div>
                 <div class="tut-score-chip"><b>0 Tricks</b> Skunked (-5)</div>
                 <div class="tut-score-chip"><b>Banker</b> ×2 (+1 per streak)</div>
                 <div class="tut-score-chip"><b>Supreme Win</b> ×2 | <b>Quartet</b> ×4</div>`
              : `<div class="tut-score-chip"><b>4 棟</b> 打和 (0 分)</div>
                 <div class="tut-score-chip"><b>0 棟</b> 食白果 (-5)</div>
                 <div class="tut-score-chip"><b>莊家</b> 贏輸 ×2（連莊再 +1）</div>
                 <div class="tut-score-chip"><b>至尊結</b> ×2 ｜ <b>四大結</b> ×4</div>`
          }
        </div>
        <div class="tut-quiz-list">${optsHtml}</div>
      `;
    } else {
      const tableHtml = st.tableTiles.length > 0
        ? `<div class="tut-table-tiles">${st.tableTiles
            .map(
              (t) => `
              <div class="tut-tile-unit">
                ${renderDominoSvg(t)}
                <span class="tile-name-pill ${t.suit}">${localizeTileName(t)}</span>
              </div>
            `
            )
            .join('')}</div>`
        : `<div class="tut-lead-pill">${en ? '👑 You lead this trick (play any valid combo)' : '👑 你係今巡領牌玩家（任意出合法牌型）'}</div>`;

      const handHtml = st.hand
        .map((t) => {
          const isSel = selectedIds.has(t.id);
          return `
            <button
              type="button"
              class="hand-tile-btn tut-hand-btn ${isSel ? 'selected' : ''}"
              data-tut-tile="${t.id}"
              aria-pressed="${isSel}"
              ${solved ? 'disabled' : ''}
            >
              ${renderDominoSvg(t)}
              <span class="tile-name-pill ${t.suit}">${localizeTileName(t)}</span>
            </button>
          `;
        })
        .join('');

      stageContentHtml = `
        <div class="tut-mini-felt">
          <div class="tut-table-label">${st.tableLabel}</div>
          ${tableHtml}
        </div>
        <div class="tut-hand-section">
          <div class="tut-hand-hint">${
            en
              ? `Your Demo Hand (Selected ${selectedIds.size} / ${st.requiredCount})`
              : `你嘅示範手牌（已揀 ${selectedIds.size} / ${st.requiredCount} 隻）`
          }</div>
          <div class="tut-hand-row">${handHtml}</div>
          ${
            !solved
              ? `<div class="tut-action-row">
                  <button type="button" id="tutSubmitMoveBtn" class="btn ${st.mode === 'discard' ? 'btn-secondary' : 'btn-primary'}" ${selectedIds.size !== st.requiredCount ? 'disabled' : ''}>
                    ${st.actionText}
                  </button>
                </div>`
              : ''
          }
        </div>
      `;
    }

    const isLast = stageIdx === stages.length - 1;
    const footerNavHtml = solved
      ? isLast
        ? `
          <div class="tut-done-banner">
            <button type="button" id="tutPlayNowBtn" class="btn btn-gold btn-lg">${en ? '🎲 Graduated! Quick Play (vs AI)' : '🎲 畢業！立即即時開枱 (vs 電腦)'}</button>
            <button type="button" id="tutReplayBtn" class="btn btn-ghost btn-sm">${en ? 'Replay Tutorial' : '重溫教學'}</button>
          </div>
        `
        : `<button type="button" id="tutNextStageBtn" class="btn btn-emerald btn-lg">${
            en ? `Next Stage (${stageIdx + 2} / ${stages.length}) →` : `下一關（第 ${stageIdx + 2} / ${stages.length} 關）→`
          }</button>`
      : `
        <div class="tut-skip-row">
          ${stageIdx > 0 ? `<button type="button" id="tutPrevStageBtn" class="btn btn-ghost btn-sm">${en ? '← Previous' : '← 上一關'}</button>` : '<span></span>'}
          ${!isLast ? `<button type="button" id="tutSkipNextBtn" class="btn btn-ghost btn-sm">${en ? 'Skip Stage →' : '跳去下一關 →'}</button>` : '<span></span>'}
        </div>
      `;

    bodyEl.innerHTML = `
      <div class="tut-progress-wrap">
        <div class="tut-progress-bar"><div class="tut-progress-fill" style="width:${progressPct}%"></div></div>
        <span class="tut-stage-badge">${st.badge}</span>
      </div>
      <h3 class="tut-stage-title">${st.title}</h3>
      <p class="tut-stage-prompt">${st.prompt}</p>
      ${stageContentHtml}
      ${feedbackText ? `<div class="tut-feedback ${feedbackKind}">${feedbackText}</div>` : ''}
      <div class="tut-footer-nav">${footerNavHtml}</div>
    `;
  }

  bodyEl.addEventListener('click', (e) => {
    const stages = buildStages();
    const st = stages[stageIdx];

    const tileBtn = e.target.closest('[data-tut-tile]');
    if (tileBtn && !solved) {
      sound.ensureCtx(true);
      const id = Number(tileBtn.dataset.tutTile);
      if (selectedIds.has(id)) {
        selectedIds.delete(id);
      } else {
        if (st.requiredCount === 1) {
          selectedIds = new Set([id]);
        } else {
          if (selectedIds.size >= st.requiredCount) {
            const first = selectedIds.values().next().value;
            selectedIds.delete(first);
          }
          selectedIds.add(id);
        }
      }
      sound.playDealTick(selectedIds.size);
      render();
      return;
    }

    if (e.target.closest('#tutSubmitMoveBtn') && !solved) {
      sound.ensureCtx(true);
      const picked = st.hand.filter((t) => selectedIds.has(t.id));
      const res = st.validate(picked);
      feedbackText = res.msg;
      feedbackKind = res.ok ? 'ok' : 'err';
      if (res.ok) {
        solved = true;
        if (res.sfx === 'discard') sound.playDiscardThud();
        else sound.playTileClack();
        if (res.cutIn) {
          sound.playFanfare();
          onTriggerCutIn?.({
            kind: res.cutIn,
            charId: getMyAvatar(),
            actorName: isEn() ? 'You (Tutorial)' : '你（新手實戰）',
            comboLabel: res.cutInLabel || '至尊 (大頭六+山雞)',
            tiles: picked,
          });
        }
        if (res.voice) {
          sound.playVoice(res.voice, getMyAvatar());
        }
      } else {
        sound.playDiscardThud();
      }
      render();
      return;
    }

    const quizBtn = e.target.closest('[data-quiz-id]');
    if (quizBtn && st.mode === 'quiz' && !solved) {
      sound.ensureCtx(true);
      const opt = st.options.find((o) => o.id === quizBtn.dataset.quizId);
      if (!opt) return;
      feedbackText = opt.feedback;
      feedbackKind = opt.correct ? 'ok' : 'err';
      if (opt.correct) {
        solved = true;
        sound.playFanfare();
        sound.playVoice('win_round', getMyAvatar());
        try { localStorage.setItem('tg_tutorial_done', '1'); } catch {}
        onTutorialComplete?.();
      } else {
        sound.playDiscardThud();
      }
      render();
      return;
    }

    if (e.target.closest('#tutNextStageBtn') || e.target.closest('#tutSkipNextBtn')) {
      resetStage(stageIdx + 1);
      return;
    }
    if (e.target.closest('#tutPrevStageBtn')) {
      resetStage(stageIdx - 1);
      return;
    }
    if (e.target.closest('#tutReplayBtn')) {
      resetStage(0);
      return;
    }
    if (e.target.closest('#tutPlayNowBtn')) {
      dialog.close();
      onFinishAndPlay?.();
    }
  });

  return {
    open() {
      sound.ensureCtx(true);
      resetStage(0);
      if (!dialog.open) dialog.showModal();
    },
    refresh() {
      if (dialog.open) render();
    },
  };
}
