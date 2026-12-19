/**
 * 單人街機過關模式《香港雀聖爭霸》UI Controller
 *   - View 1: 8-Stage Hong Kong District Campaign Map (#arcadeDialog)
 *   - View 2: Street Fighter-style Pre-Match VS Screen with Boss Cantonese VO & Banter
 */
import { getCharacter } from '../shared/characters.js';
import {
  ARCADE_STAGES,
  getArcadeStage,
  getTierLabel,
  loadArcadeProgress,
} from '../shared/arcade-stages.js';
import { isEn, localizeCharacter } from '../shared/i18n.js';
import { sound } from './sound.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderStars(count = 0) {
  let out = '';
  for (let i = 1; i <= 3; i++) {
    out += `<span class="arc-star ${i <= count ? 'on' : ''}">★</span>`;
  }
  return out;
}

export function initArcadeUi({ dialog, bodyEl, getMyAvatar, getMyName, onStartStage }) {
  if (!dialog || !bodyEl) {
    return { open: () => {}, refresh: () => {}, openStageVs: () => {} };
  }

  let selectedStageNum = null; // null = map view, 1..8 = Pre-Match VS view

  function renderMap() {
    const en = isEn();
    const prog = loadArcadeProgress();
    const totalStars = Object.values(prog.stars).reduce((acc, v) => acc + (Number(v) || 0), 0);
    const clearedCount = Object.values(prog.stars).filter((v) => Number(v) > 0).length;

    const cardsHtml = ARCADE_STAGES.map((st) => {
      const boss = localizeCharacter(getCharacter(st.bossId));
      const unlocked = st.stage <= prog.unlockedStage;
      const starCount = Number(prog.stars[st.stage] || 0);
      const isFinal = st.stage === 8;
      const isNext = unlocked && starCount === 0 && st.stage === prog.unlockedStage;

      return `
        <button
          type="button"
          class="arc-stage-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${starCount > 0 ? 'is-cleared' : ''} ${isFinal ? 'is-final' : ''} ${isNext ? 'is-current' : ''}"
          data-stage="${st.stage}"
          style="--stage-accent:${boss.accent || '#eab949'}"
          ${!unlocked ? 'disabled' : ''}
        >
          <div class="arc-stage-top">
            <span class="arc-stage-num">${en ? `STAGE ${st.stage}` : `第 ${st.stage} 關`}</span>
            <span class="arc-tier-pill tier-${st.tier}">${getTierLabel(st.tier)}</span>
          </div>
          <div class="arc-stage-main">
            <div class="arc-boss-thumb-wrap">
              <img class="arc-boss-thumb" src="${boss.halfImg || boss.img}" alt="${escapeHtml(boss.name)}">
              ${!unlocked ? '<span class="arc-lock-badge" aria-hidden="true">🔒</span>' : ''}
            </div>
            <div class="arc-stage-info">
              <div class="arc-district">${escapeHtml(en ? st.districtEn : st.districtZh)}</div>
              <div class="arc-boss-name">${escapeHtml(boss.name)}</div>
              <div class="arc-stars-row" aria-label="${starCount} / 3">${renderStars(starCount)}</div>
            </div>
          </div>
          <div class="arc-stage-foot">
            ${
              !unlocked
                ? `<span>🔒 ${en ? `Clear Stage ${st.stage - 1}` : `先通關第 ${st.stage - 1} 關`}</span>`
                : starCount > 0
                  ? `<span class="arc-foot-clear">✅ ${en ? 'CLEARED · Rematch' : '已通關・可重挑戰'}</span>`
                  : `<span class="arc-foot-go">⚔️ ${en ? 'CHALLENGE BOSS →' : '立即挑機 →'}</span>`
            }
          </div>
        </button>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="arc-map-hero">
        <div class="arc-progress-group">
          <div class="arc-prog-pill"><span>${en ? 'STAGES' : '過關進度'}</span><strong>${clearedCount} / 8</strong></div>
          <div class="arc-prog-pill gold"><span>${en ? 'STARS' : '累計星章'}</span><strong>★ ${totalStars} / 24</strong></div>
          ${prog.champion ? `<div class="arc-champ-badge">🏆 ${en ? 'HK GRANDMASTER' : '一代香港天九宗師'}</div>` : ''}
        </div>
        <p class="arc-map-lead">${
          en
            ? 'Battle across 8 iconic Hong Kong districts — win each round to unlock the next Boss & collect up to 3★ per stage!'
            : '由深水埗魚蛋檔一路打上九龍霓虹天台！贏出該局即可過關解鎖下一位香港雀神，每關最高 3★！'
        }</p>
      </div>
      <div class="arc-stage-grid">${cardsHtml}</div>
    `;
  }

  function renderVs(stageNum) {
    const en = isEn();
    const st = getArcadeStage(stageNum);
    const myChar = localizeCharacter(getCharacter(getMyAvatar()));
    const bossChar = localizeCharacter(getCharacter(st.bossId));
    const playerName = getMyName() || (en ? 'Challenger' : '挑戰者');

    bodyEl.innerHTML = `
      <div class="arc-vs-screen">
        <div class="arc-vs-topbar">
          <button type="button" id="arcBackToMapBtn" class="btn btn-ghost btn-sm">← ${en ? 'Back to Map' : '返回地圖'}</button>
          <span class="arc-vs-stage-tag">${en ? `STAGE ${st.stage} · ${st.districtEn}` : `第 ${st.stage} 關 · ${st.districtZh}`}</span>
          <span class="arc-tier-pill tier-${st.tier}">${getTierLabel(st.tier)}</span>
        </div>

        <div class="arc-vs-arena">
          <div class="arc-vs-fighter left" style="--fighter-accent:${myChar.accent}">
            <div class="arc-vs-portrait-box">
              <img class="arc-vs-portrait" src="${myChar.halfImg || myChar.img}" alt="${escapeHtml(myChar.name)}">
            </div>
            <div class="arc-vs-meta">
              <span class="arc-vs-role">1P</span>
              <strong>${escapeHtml(playerName)}</strong>
              <small>${escapeHtml(myChar.name)}</small>
            </div>
          </div>

          <div class="arc-vs-center">
            <span class="arc-vs-emblem">VS</span>
          </div>

          <div class="arc-vs-fighter right" style="--fighter-accent:${bossChar.accent}">
            <div class="arc-vs-portrait-box">
              <img class="arc-vs-portrait" src="${bossChar.halfImg || bossChar.img}" alt="${escapeHtml(bossChar.name)}">
            </div>
            <div class="arc-vs-meta">
              <span class="arc-vs-role boss">BOSS</span>
              <strong>${escapeHtml(bossChar.name)}</strong>
              <small>${escapeHtml(en ? st.bossTitleEn : st.bossTitleZh)}</small>
            </div>
          </div>
        </div>

        <div class="arc-vs-dialogue">
          <img class="arc-dlg-avatar" src="${bossChar.img}" alt="${escapeHtml(bossChar.name)}">
          <div class="arc-dlg-body">
            <div class="arc-dlg-speaker">${escapeHtml(bossChar.name)} · ${escapeHtml(en ? st.districtEn : st.districtZh)}</div>
            <p class="arc-dlg-line">${escapeHtml(en ? st.introEn : st.introZh)}</p>
          </div>
        </div>

        <div class="arc-vs-footer">
          <div class="arc-reward-note">
            <span>🎯 ${en ? 'Win Rule: Finish as Round Winner to clear this stage!' : '過關條件：結牌勝出該局即可解鎖下一關！'}</span>
            <span>⭐ ${en ? '3★: Win w/ Supreme / Quartet or +10 pts' : '3★ 條件：勝出兼出至尊／四大或累計 +10 分'}</span>
          </div>
          <button type="button" id="arcStartBattleBtn" class="btn btn-gold btn-lg arc-fight-btn" data-stage="${st.stage}">
            🥊 ${en ? 'FIGHT!' : '開波決戰！'}
          </button>
        </div>
      </div>
    `;
  }

  function render() {
    if (selectedStageNum === null) renderMap();
    else renderVs(selectedStageNum);
  }

  bodyEl.addEventListener('click', (e) => {
    const card = e.target.closest('.arc-stage-card');
    if (card && !card.disabled) {
      const stageNum = Number(card.dataset.stage);
      const st = getArcadeStage(stageNum);
      selectedStageNum = stageNum;
      sound.ensureCtx(true);
      sound.playDealTick(stageNum);
      sound.playVoice('select', st.bossId);
      render();
      return;
    }

    if (e.target.closest('#arcBackToMapBtn')) {
      selectedStageNum = null;
      sound.playDealTick(0);
      render();
      return;
    }

    const fightBtn = e.target.closest('#arcStartBattleBtn');
    if (fightBtn) {
      const stageNum = Number(fightBtn.dataset.stage);
      sound.ensureCtx(true);
      sound.playTileClack();
      dialog.close();
      onStartStage?.(stageNum);
    }
  });

  return {
    open(defaultStage = null) {
      selectedStageNum = defaultStage;
      sound.ensureCtx(true);
      render();
      if (!dialog.open) dialog.showModal();
    },
    openStageVs(stageNum) {
      const st = getArcadeStage(stageNum);
      selectedStageNum = st.stage;
      sound.ensureCtx(true);
      sound.playVoice('select', st.bossId);
      render();
      if (!dialog.open) dialog.showModal();
    },
    refresh() {
      if (dialog.open) render();
    },
  };
}
