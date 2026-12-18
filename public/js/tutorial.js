/**
 * Interactive 3-Minute Cantonese Tien Gow Tutorial (互動式新手實戰教學 — 5 關)
 * Hands-on mini-table teaching:
 *   1. Civil vs Military (文子只打文子、武子只打武子，天地人和大細)
 *   2. Mixed Combos (天九 > 地八 > 人七 > 和五)
 *   3. Face-down Discard Strategy (暗墊躝牌，留大牌搶尾巡)
 *   4. Supreme Pair (至尊 = 大頭六 + 山雞) with LIVE Street Fighter Super Cut-In!
 *   5. Final-Trick 0-棟 Single Rule & Authentic Scoring (4棟打和・0棟輸5・莊家加倍)
 */
import { ALL_TILES } from '../shared/tiengow-rules.js';
import { renderDominoSvg } from './domino-svg.js';
import { sound } from './sound.js';

const tileByCode = (code, copy = 1) =>
  ALL_TILES.find((t) => t.code === code && t.copy === copy) || ALL_TILES.find((t) => t.code === code);

const STAGES = [
  {
    id: 1,
    badge: '第 1 / 5 關 · 文武單支',
    title: '文武分家：邊隻牌打贏【單鵝】？',
    prompt: '對家領出文子【單鵝 (和)】。記住：文子只可以打文子，武子只可以打武子！請喺下方揀 1 隻可以壓贏佢嘅牌，然後按「打！」。',
    tableLabel: '對家出牌：文子【單鵝 (和)】(第 4 大)',
    tableTiles: [tileByCode('go', 1)],
    hand: [tileByCode('dei', 1), tileByCode('mui', 1), tileByCode('m9_45', 1)],
    mode: 'pick',
    requiredCount: 1,
    actionText: '⚡ 打！',
    validate(selected) {
      if (selected.length !== 1) {
        return { ok: false, msg: '請先點選 1 隻手牌！' };
      }
      const t = selected[0];
      if (t.code === 'dei') {
        return {
          ok: true,
          voice: 'beat',
          msg: '✅ 啱晒！【地】係文子第 2 大（天 > 地 > 人 > 鵝），成功壓贏單鵝！記住：文武唔可以互打！',
        };
      }
      if (t.suit === 'military') {
        return {
          ok: false,
          msg: '❌ 唔得！【武九】係武子，就算點數大都唔可以打文子【鵝】！試吓揀更大嘅文子。',
        };
      }
      return {
        ok: false,
        msg: '❌ 唔夠大！【梅】喺文子排第 5，細過排第 4 嘅【鵝】！試吓揀【地】（第 2 大）！',
      };
    },
  },
  {
    id: 2,
    badge: '第 2 / 5 關 · 文武組合',
    title: '四大文武配：砌出【天九】壓贏【地八】',
    prompt: '對家出 2 隻文武組合【地八】（地＋武八）。四大文武配順序：天九 > 地八 > 人七 > 和五。請揀 2 隻牌組成【天九】按「打！」',
    tableLabel: '對家出牌：2 隻【地八】',
    tableTiles: [tileByCode('dei', 1), tileByCode('m8_26', 1)],
    hand: [tileByCode('tin', 1), tileByCode('m9_45', 1), tileByCode('yan', 1), tileByCode('m7_34', 1)],
    mode: 'pick',
    requiredCount: 2,
    actionText: '⚡ 打出【天九】！',
    validate(selected) {
      if (selected.length !== 2) {
        return { ok: false, msg: '對家出 2 隻牌，你要揀剛好 2 隻牌先可以打！' };
      }
      const codes = new Set(selected.map((t) => t.code));
      if (codes.has('tin') && codes.has('m9_45')) {
        return {
          ok: true,
          cutIn: 'mixed',
          cutInLabel: '天九',
          voice: 'tin_gow',
          msg: '✅ 靚爆！【天】配【武九】＝【天九】，係四大文武組合最大！進階仲可以出 3 隻（天九九）或 4 隻（四天九賀四大）！',
        };
      }
      if (codes.has('yan') && codes.has('m7_34')) {
        return {
          ok: false,
          msg: '❌ 【人七】細過【地八】！試吓揀【天】＋【武九】組成最大嘅【天九】！',
        };
      }
      return {
        ok: false,
        msg: '❌ 呢兩隻唔係合法文武組合！天配九、地配八、人配七、鵝配五 — 試吓揀【天】＋【武九】！',
      };
    },
  },
  {
    id: 3,
    badge: '第 3 / 5 關 · 暗墊技巧',
    title: '冇牌大過點算？醒目「暗墊（躝牌）」',
    prompt: '對家出咗文子最大對子【雙天】，冇任何牌大過佢！跟牌必須出返 2 隻，請揀手牌最細嘅 2 隻散牌按「暗墊」，留住大牌【地】同【武八】之後搶棟！',
    tableLabel: '對家出牌：文子最大【雙天】',
    tableTiles: [tileByCode('tin', 1), tileByCode('tin', 2)],
    hand: [tileByCode('dei', 1), tileByCode('go7', 1), tileByCode('ling6', 1), tileByCode('m8_26', 1)],
    mode: 'discard',
    requiredCount: 2,
    actionText: '💨 暗墊（躝 2 隻）',
    validate(selected) {
      if (selected.length !== 2) {
        return { ok: false, msg: '對家出 2 隻，暗墊亦必須揀剛好 2 隻牌！' };
      }
      const codes = new Set(selected.map((t) => t.code));
      if (codes.has('go7') && codes.has('ling6')) {
        return {
          ok: true,
          sfx: 'discard',
          msg: '✅ 識打！暗墊嘅牌會反轉面蓋住（對手唔知你墊咗乜），墊走【高腳七】同【拎冧六】，完美保住【地】同【武八】！',
        };
      }
      return {
        ok: false,
        msg: '💡 貼士：【地】同【武八】都係大牌，墊走太可惜啦！試吓揀最細嘅【高腳七】＋【拎冧六】暗墊！',
      };
    },
  },
  {
    id: 4,
    badge: '第 4 / 5 關 · 必殺技至尊',
    title: '發動傳說必殺技：【👑 至尊（大頭六＋山雞）】',
    prompt: '輪到你做莊先出（領牌）！你手上有【大頭六】同【山雞】，快啲揀齊呢 2 隻發動【至尊】必殺特寫！',
    tableLabel: '輪到你領牌！（至尊先出無敵，無人打到！）',
    tableTiles: [],
    hand: [tileByCode('cheung3', 1), tileByCode('bandang', 1), tileByCode('m6_24', 1), tileByCode('m3_12', 1)],
    mode: 'pick',
    requiredCount: 2,
    actionText: '👑 發動【至尊】！',
    validate(selected) {
      if (selected.length !== 2) {
        return { ok: false, msg: '請點選【大頭六】＋【山雞】共 2 隻牌！' };
      }
      const codes = new Set(selected.map((t) => t.code));
      if (codes.has('m6_24') && codes.has('m3_12')) {
        return {
          ok: true,
          cutIn: 'supreme',
          voice: 'supreme',
          msg: '🔥 勁爆！【至尊】領出無敵兼即時「賀尊」收分，如果尾巡結牌更加係「至尊結 ×2」！但切記：跟人出牌時至尊唔可以打人，只可以暗墊！',
        };
      }
      return {
        ok: false,
        msg: '❌ 至尊係由武子【大頭六 (2+4)】＋【山雞 (1+2)】組成！試吓揀呢兩隻！',
      };
    },
  },
  {
    id: 5,
    badge: '第 5 / 5 關 · 結牌與計分',
    title: '終極規矩：尾巡 0 棟「禁單結」＆計分口訣',
    prompt: '最後一關！假設打到最後第 8 隻牌（尾巡），你之前仲係【0 棟】，手剩最後 1 隻【天】，對家出【單鵝】——你可以單支打贏結牌嗎？',
    mode: 'quiz',
    options: [
      {
        id: 'yes',
        label: 'A. 可以！【天】最大，照打贏結牌！',
        correct: false,
        feedback: '❌ 差少少！正宗廣東天九規定：如果去到尾巡仲係「0 棟」，唔可以用單支牌打贏結牌（必須暗墊輸 5 分），只可以用 2 隻以上組合（例如對子／天九／至尊）先可以「0 棟爆冷結牌」！',
      },
      {
        id: 'no',
        label: 'B. 唔可以！0 棟尾巡禁單結，必須暗墊（除非出 2 隻以上組合）',
        correct: true,
        feedback: '✅ 滿分過關！你已經完全掌握正宗廣東天九規矩：4 棟打和、0 棟輸 5、贏家結牌兼連莊加倍！即刻落場大殺三方啦！',
      },
    ],
  },
];

export function initInteractiveTutorial({ dialog, bodyEl, getMyAvatar, onTriggerCutIn, onFinishAndPlay }) {
  if (!dialog || !bodyEl) return { open: () => {} };

  let stageIdx = 0;
  let selectedIds = new Set();
  let solved = false;
  let feedbackText = '';
  let feedbackKind = '';

  function resetStage(idx) {
    stageIdx = Math.max(0, Math.min(STAGES.length - 1, idx));
    selectedIds = new Set();
    solved = false;
    feedbackText = '';
    feedbackKind = '';
    render();
  }

  function render() {
    const st = STAGES[stageIdx];
    const progressPct = Math.round(((stageIdx + (solved ? 1 : 0)) / STAGES.length) * 100);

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
          <div class="tut-score-chip"><b>4 棟</b> 打和 (0 分)</div>
          <div class="tut-score-chip"><b>0 棟</b> 食白果 (-5)</div>
          <div class="tut-score-chip"><b>莊家</b> 贏輸 ×2（連莊再 +1）</div>
          <div class="tut-score-chip"><b>至尊結</b> ×2 ｜ <b>四大結</b> ×4</div>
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
                <span class="tile-name-pill ${t.suit}">${t.name}</span>
              </div>
            `
            )
            .join('')}</div>`
        : `<div class="tut-lead-pill">👑 你係今巡領牌玩家（任意出合法牌型）</div>`;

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
              <span class="tile-name-pill ${t.suit}">${t.name}</span>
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
          <div class="tut-hand-hint">你嘅示範手牌（已揀 ${selectedIds.size} / ${st.requiredCount} 隻）</div>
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

    const isLast = stageIdx === STAGES.length - 1;
    const footerNavHtml = solved
      ? isLast
        ? `
          <div class="tut-done-banner">
            <button type="button" id="tutPlayNowBtn" class="btn btn-gold btn-lg">🎲 畢業！立即即時開枱 (vs 電腦)</button>
            <button type="button" id="tutReplayBtn" class="btn btn-ghost btn-sm">重溫教學</button>
          </div>
        `
        : `<button type="button" id="tutNextStageBtn" class="btn btn-emerald btn-lg">下一關（第 ${stageIdx + 2} / ${STAGES.length} 關）→</button>`
      : `
        <div class="tut-skip-row">
          ${stageIdx > 0 ? `<button type="button" id="tutPrevStageBtn" class="btn btn-ghost btn-sm">← 上一關</button>` : '<span></span>'}
          ${!isLast ? `<button type="button" id="tutSkipNextBtn" class="btn btn-ghost btn-sm">跳去下一關 →</button>` : '<span></span>'}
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
    const st = STAGES[stageIdx];

    // Toggle mini hand tile selection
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

    // Submit interactive move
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
            actorName: '你（新手實戰）',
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

    // Stage 5 quiz option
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
  };
}
