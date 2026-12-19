/**
 * Collectible Table Themes & Tile Skins Wardrobe UI (外觀皮膚收藏庫)
 * Clean modular controller for #skinsDialog + Unlock Celebration Banner.
 */
import { ALL_TILES } from '../shared/tiengow-rules.js';
import { isEn } from '../shared/i18n.js';
import {
  TABLE_SKINS,
  TILE_SKINS,
  ALL_SKINS,
  loadCareerStats,
  isSkinUnlocked,
  isDemoUnlockAll,
  setDemoUnlockAll,
  getEquippedSkins,
  equipSkin,
  getSkinName,
  getSkinDesc,
  getSkinUnlockReq,
  getRarityLabel,
} from '../shared/cosmetics.js';
import { renderDominoSvg, renderDominoBackSvg, setActiveTileSkin } from './domino-svg.js';
import { sound } from './sound.js';

const DEMO_TIN = ALL_TILES.find((t) => t.code === 'tin' && t.copy === 1);
const DEMO_BIG6 = ALL_TILES.find((t) => t.code === 'm6_24');
const DEMO_ROOSTER = ALL_TILES.find((t) => t.code === 'm3_12');

export function applyEquippedCosmeticsToDom() {
  const { tableId, tileId } = getEquippedSkins();
  setActiveTileSkin(tileId);

  // Sync table skin class on body (styles .felt-table & accents everywhere cleanly!)
  for (const sk of TABLE_SKINS) {
    document.body.classList.toggle(sk.cssClass, sk.id === tableId);
  }
  for (const sk of TILE_SKINS) {
    document.body.classList.toggle(`tile-skin-active-${sk.id}`, sk.id === tileId);
  }
  return { tableId, tileId };
}

export function initSkinsWardrobe({ dialog, bodyEl, onSkinsChanged }) {
  if (!dialog || !bodyEl) {
    return { open: () => {}, refresh: () => {}, showUnlockBanner: () => {} };
  }

  let activeTab = 'table'; // 'table' | 'tile'
  let unlockBannerTimer = null;

  function render() {
    const en = isEn();
    const stats = loadCareerStats();
    const equipped = getEquippedSkins();
    const demoAll = isDemoUnlockAll();

    const unlockedCount = ALL_SKINS.filter((sk) => isSkinUnlocked(sk, stats)).length;
    const list = activeTab === 'table' ? TABLE_SKINS : TILE_SKINS;

    const cardsHtml = list
      .map((sk) => {
        const unlocked = isSkinUnlocked(sk, stats);
        const isEq = activeTab === 'table' ? equipped.tableId === sk.id : equipped.tileId === sk.id;
        const prog = sk.progress(stats);
        const progText = en ? prog.textEn : prog.textZh;
        const pct = unlocked ? 100 : prog.pct;

        let previewHtml = '';
        if (activeTab === 'table') {
          previewHtml = sk.thumb
            ? `<div class="skin-table-preview" style="background-image:url('${sk.thumb}')">
                 <span class="skin-rarity-badge rarity-${sk.rarity}">${getRarityLabel(sk.rarity)}</span>
                 ${isEq ? `<span class="skin-equipped-badge">${en ? '✓ EQUIPPED' : '✓ 使用中'}</span>` : ''}
                 ${!unlocked ? `<span class="skin-lock-overlay" aria-hidden="true">🔒</span>` : ''}
               </div>`
            : `<div class="skin-table-preview is-classic-felt">
                 <span class="skin-rarity-badge rarity-${sk.rarity}">${getRarityLabel(sk.rarity)}</span>
                 ${isEq ? `<span class="skin-equipped-badge">${en ? '✓ EQUIPPED' : '✓ 使用中'}</span>` : ''}
                 <span class="skin-classic-emblem">天九 SKY-9</span>
               </div>`;
        } else {
          previewHtml = `
            <div class="skin-tile-preview skin-tile-bg-${sk.id}">
              <span class="skin-rarity-badge rarity-${sk.rarity}">${getRarityLabel(sk.rarity)}</span>
              ${isEq ? `<span class="skin-equipped-badge">${en ? '✓ EQUIPPED' : '✓ 使用中'}</span>` : ''}
              <div class="skin-tile-fan">
                ${renderDominoSvg(DEMO_TIN, { className: 'skin-demo-domino', skinId: sk.id })}
                ${renderDominoSvg(DEMO_BIG6, { className: 'skin-demo-domino', skinId: sk.id })}
                ${renderDominoSvg(DEMO_ROOSTER, { className: 'skin-demo-domino', skinId: sk.id })}
                ${renderDominoBackSvg({ className: 'skin-demo-domino is-back', skinId: sk.id })}
              </div>
              ${!unlocked ? `<span class="skin-lock-overlay" aria-hidden="true">🔒</span>` : ''}
            </div>
          `;
        }

        const actionBtn = isEq
          ? `<button type="button" class="btn btn-emerald btn-sm skin-card-btn" disabled>${en ? '✓ Equipped' : '✓ 使用中'}</button>`
          : unlocked
            ? `<button type="button" class="btn btn-gold btn-sm skin-card-btn" data-equip-kind="${sk.kind}" data-equip-id="${sk.id}">${en ? '✨ Equip Now' : '✨ 立即裝備'}</button>`
            : `<button type="button" class="btn btn-ghost btn-sm skin-card-btn" disabled>🔒 ${en ? 'Locked' : '未解鎖'}</button>`;

        return `
          <article class="skin-card ${isEq ? 'is-equipped' : ''} ${!unlocked ? 'is-locked' : ''}" style="--skin-accent:${sk.accent}">
            ${previewHtml}
            <div class="skin-card-body">
              <div class="skin-card-title-row">
                <h3 class="skin-card-name">${getSkinName(sk)}</h3>
              </div>
              <p class="skin-card-desc">${getSkinDesc(sk)}</p>
              <div class="skin-unlock-box">
                <div class="skin-unlock-row">
                  <span class="skin-unlock-req">${unlocked ? (en ? '✅ Unlocked' : '✅ 已解鎖') : `🎯 ${getSkinUnlockReq(sk)}`}</span>
                  <span class="skin-unlock-prog-txt">${unlocked ? '100%' : progText}</span>
                </div>
                <div class="skin-prog-track"><div class="skin-prog-fill" style="width:${pct}%"></div></div>
              </div>
              <div class="skin-card-actions">${actionBtn}</div>
            </div>
          </article>
        `;
      })
      .join('');

    bodyEl.innerHTML = `
      <div class="skins-career-strip">
        <div class="skins-stat-pill"><span>${en ? 'Rounds' : '已完成局數'}</span><strong>${stats.roundsPlayed}</strong></div>
        <div class="skins-stat-pill"><span>${en ? 'Wins' : '勝出局數'}</span><strong>${stats.roundsWon}</strong></div>
        <div class="skins-stat-pill"><span>${en ? 'Tricks Won' : '累計贏棟'}</span><strong>${stats.totalTricksWon}</strong></div>
        <div class="skins-stat-pill highlight"><span>${en ? 'Collected' : '已解鎖外觀'}</span><strong>${unlockedCount} / ${ALL_SKINS.length}</strong></div>
      </div>

      <div class="skins-tab-row" role="tablist" aria-label="${en ? 'Cosmetic categories' : '外觀分類'}">
        <button type="button" role="tab" aria-selected="${activeTab === 'table'}" class="skins-tab-btn ${activeTab === 'table' ? 'active' : ''}" data-skin-tab="table">
          🏮 ${en ? `Table Themes (${TABLE_SKINS.length})` : `牌枱皮膚 (${TABLE_SKINS.length})`}
        </button>
        <button type="button" role="tab" aria-selected="${activeTab === 'tile'}" class="skins-tab-btn ${activeTab === 'tile' ? 'active' : ''}" data-skin-tab="tile">
          🀄 ${en ? `Tile Skins (${TILE_SKINS.length})` : `骨牌皮膚 (${TILE_SKINS.length})`}
        </button>
      </div>

      <div class="skins-grid">${cardsHtml}</div>

      <div class="skins-demo-bar">
        <span class="skins-demo-hint">${
          en
            ? 'Want to try every Nano Banana table & tile skin right away during Web Beta?'
            : '想喺網頁試玩版即刻搶先體驗全部 Nano Banana 牌枱同骨牌皮膚？'
        }</span>
        <button type="button" id="toggleDemoUnlockBtn" class="btn ${demoAll ? 'btn-danger-soft' : 'btn-gold-soft'} btn-sm">
          ${
            demoAll
              ? (en ? '🔒 Restore Normal Unlocks' : '🔒 恢復正常解鎖進度')
              : (en ? '🎁 Beta Preview: Unlock All' : '🎁 試玩模式：一鍵體驗全部')
          }
        </button>
      </div>
    `;
  }

  bodyEl.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-skin-tab]');
    if (tabBtn) {
      activeTab = tabBtn.dataset.skinTab === 'tile' ? 'tile' : 'table';
      sound.ensureCtx(true);
      sound.playDealTick(activeTab === 'table' ? 1 : 3);
      render();
      return;
    }

    const eqBtn = e.target.closest('[data-equip-id]');
    if (eqBtn) {
      const kind = eqBtn.dataset.equipKind;
      const id = eqBtn.dataset.equipId;
      equipSkin(kind, id);
      applyEquippedCosmeticsToDom();
      sound.ensureCtx(true);
      sound.playTileClack();
      render();
      onSkinsChanged?.();
      return;
    }

    if (e.target.closest('#toggleDemoUnlockBtn')) {
      const next = !isDemoUnlockAll();
      setDemoUnlockAll(next);
      applyEquippedCosmeticsToDom();
      sound.ensureCtx(true);
      if (next) sound.playFanfare();
      else sound.playDealTick(0);
      render();
      onSkinsChanged?.();
    }
  });

  function showUnlockBanner(newlyUnlocked) {
    if (!newlyUnlocked || newlyUnlocked.length === 0) return;
    const toastEl = document.getElementById('skinUnlockToast');
    if (!toastEl) return;
    const sk = newlyUnlocked[0];
    const en = isEn();
    const kindLbl = sk.kind === 'table'
      ? (en ? 'Table Theme' : '牌枱皮膚')
      : (en ? 'Tile Skin' : '骨牌皮膚');
    const extraCount = newlyUnlocked.length > 1
      ? (en ? ` (+${newlyUnlocked.length - 1} more!)` : `（另加 ${newlyUnlocked.length - 1} 款！）`)
      : '';

    toastEl.innerHTML = `
      <div class="unlock-toast-card">
        <div class="unlock-toast-icon">${sk.kind === 'table' ? '🏮' : '🀄'}</div>
        <div class="unlock-toast-text">
          <span class="unlock-toast-tag">🎉 ${en ? `NEW ${kindLbl.toUpperCase()} UNLOCKED!` : `新${kindLbl}解鎖！`}</span>
          <strong>${getSkinName(sk)}${extraCount}</strong>
        </div>
        <button type="button" class="btn btn-gold btn-sm" id="quickEquipUnlockedBtn" data-kind="${sk.kind}" data-id="${sk.id}">
          ${en ? 'Equip Now' : '立即裝備'}
        </button>
      </div>
    `;
    toastEl.hidden = false;
    sound.playFanfare();

    const quickBtn = toastEl.querySelector('#quickEquipUnlockedBtn');
    quickBtn?.addEventListener('click', () => {
      equipSkin(sk.kind, sk.id);
      applyEquippedCosmeticsToDom();
      sound.playTileClack();
      onSkinsChanged?.();
      toastEl.hidden = true;
    });

    if (unlockBannerTimer) clearTimeout(unlockBannerTimer);
    unlockBannerTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 6500);
  }

  return {
    open(defaultTab = 'table') {
      activeTab = defaultTab === 'tile' ? 'tile' : 'table';
      sound.ensureCtx(true);
      render();
      if (!dialog.open) dialog.showModal();
    },
    refresh() {
      if (dialog.open) render();
    },
    showUnlockBanner,
  };
}
