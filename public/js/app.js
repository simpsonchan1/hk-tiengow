import {
  classifyCombo,
  validateMove,
  getAllValidCombos,
  getBeatingCombos,
} from '../shared/tiengow-rules.js';
import { HK_CHARACTERS, getCharacter } from '../shared/characters.js';
import {
  getLang,
  setLang,
  isEn,
  t,
  onLangChange,
  localizeCharacter,
  localizePlayerName,
  localizeTileName,
  localizeTileFullName,
  localizeComboLabel,
  localizeValidationError,
  localizeSettlementRole,
  localizeCloseReason,
  localizeBonusTitle,
  localizeSystemChat,
  getVoiceEnglishSubtitle,
  EMOTE_ITEMS,
  PHRASE_ITEMS,
} from '../shared/i18n.js';
import { renderDominoSvg, renderDominoBackSvg } from './domino-svg.js';
import {
  renderDockedCheatSheetHtml,
  buildDownloadableChartSvg,
} from './reference-chart.js';
import { initInteractiveTutorial } from './tutorial.js';
import { initSkinsWardrobe, applyEquippedCosmeticsToDom } from './skins-ui.js';
import { initArcadeUi } from './arcade-ui.js';
import { getArcadeStage, recordArcadeWin, getTierLabel } from '../shared/arcade-stages.js';
import { recordCareerProgress } from '../shared/cosmetics.js';
import { sound } from './sound.js';

// ---------- DOM References ----------
const el = {
  srAnnouncer: document.getElementById('srAnnouncer'),
  lobbyView: document.getElementById('lobbyView'),
  gameView: document.getElementById('gameView'),
  roomHud: document.getElementById('roomHud'),
  hudRoomCode: document.getElementById('hudRoomCode'),
  hudRoundInfo: document.getElementById('hudRoundInfo'),
  copyInviteBtn: document.getElementById('copyInviteBtn'),

  toggleCheatSheetBtn: document.getElementById('toggleCheatSheetBtn'),
  closeCheatSheetBtn: document.getElementById('closeCheatSheetBtn'),
  cheatSheetDialog: document.getElementById('cheatSheetDialog'),
  cheatSheetBody: document.getElementById('cheatSheetBody'),
  downloadChartBtn: document.getElementById('downloadChartBtn'),

  sidebarRefBtn: document.getElementById('sidebarRefBtn'),
  mobileChatToggleBtn: document.getElementById('mobileChatToggleBtn'),
  mobileUnreadBadge: document.getElementById('mobileUnreadBadge'),
  mobileChatBackdrop: document.getElementById('mobileChatBackdrop'),
  chatSidebar: document.getElementById('chatSidebar'),
  closeMobileChatBtn: document.getElementById('closeMobileChatBtn'),
  toggleTileNamesBtn: document.getElementById('toggleTileNamesBtn'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  settingsDialog: document.getElementById('settingsDialog'),
  settingsLangLabel: document.getElementById('settingsLangLabel'),
  settingsLangPills: document.getElementById('settingsLangPills'),
  settingsLangHint: document.getElementById('settingsLangHint'),
  settingsTimerBadge: document.getElementById('settingsTimerBadge'),
  settingsTimerPills: document.getElementById('settingsTimerPills'),
  settingsTimerHint: document.getElementById('settingsTimerHint'),
  toggleMasterMuteBtn: document.getElementById('toggleMasterMuteBtn'),
  bgmVolSlider: document.getElementById('bgmVolSlider'),
  bgmVolVal: document.getElementById('bgmVolVal'),
  mixerBgmToggle: document.getElementById('mixerBgmToggle'),
  sfxVolSlider: document.getElementById('sfxVolSlider'),
  sfxVolVal: document.getElementById('sfxVolVal'),
  mixerSfxToggle: document.getElementById('mixerSfxToggle'),
  voiceVolSlider: document.getElementById('voiceVolSlider'),
  voiceVolVal: document.getElementById('voiceVolVal'),
  mixerVoiceToggle: document.getElementById('mixerVoiceToggle'),
  testBeatVoiceBtn: document.getElementById('testBeatVoiceBtn'),
  testCutInBtn: document.getElementById('testCutInBtn'),
  settingsSkinsBtn: document.getElementById('settingsSkinsBtn'),
  settingsTutorialBtn: document.getElementById('settingsTutorialBtn'),
  testClackBtn: document.getElementById('testClackBtn'),
  openSkinsBtn: document.getElementById('openSkinsBtn'),
  skinsDialog: document.getElementById('skinsDialog'),
  skinsBody: document.getElementById('skinsBody'),
  openArcadeBtn: document.getElementById('openArcadeBtn'),
  arcadeDialog: document.getElementById('arcadeDialog'),
  arcadeBody: document.getElementById('arcadeBody'),
  arcadeResultBanner: document.getElementById('arcadeResultBanner'),
  arcadeNextStageBtn: document.getElementById('arcadeNextStageBtn'),
  arcadeMapBtn: document.getElementById('arcadeMapBtn'),
  openTutorialBtn: document.getElementById('openTutorialBtn'),
  tutorialDialog: document.getElementById('tutorialDialog'),
  tutorialBody: document.getElementById('tutorialBody'),
  superCutInLayer: document.getElementById('superCutInLayer'),
  voiceSubtitleBar: document.getElementById('voiceSubtitleBar'),
  leaveRoomBtn: document.getElementById('leaveRoomBtn'),

  playerNameInput: document.getElementById('playerNameInput'),
  avatarPicker: document.getElementById('avatarPicker'),
  sfSpotlightCard: document.getElementById('sfSpotlightCard'),
  selectedCharPreview: document.getElementById('selectedCharPreview'),
  startSoloBtn: document.getElementById('startSoloBtn'),
  quickMatchBtn: document.getElementById('quickMatchBtn'),
  createRoomBtn: document.getElementById('createRoomBtn'),
  openJoinPrivateBtn: document.getElementById('openJoinPrivateBtn'),
  joinPrivateDialog: document.getElementById('joinPrivateDialog'),
  joinCodeForm: document.getElementById('joinCodeForm'),
  joinCodeInput: document.getElementById('joinCodeInput'),
  lobbyRoomsList: document.getElementById('lobbyRoomsList'),

  seatTop: document.getElementById('seatSlotTop'),
  seatLeft: document.getElementById('seatSlotLeft'),
  seatRight: document.getElementById('seatSlotRight'),
  seatBottom: document.getElementById('seatSlotBottom'),

  playZoneTop: document.getElementById('playZoneTop'),
  playZoneLeft: document.getElementById('playZoneLeft'),
  playZoneRight: document.getElementById('playZoneRight'),
  playZoneBottom: document.getElementById('playZoneBottom'),
  trickStatusBanner: document.getElementById('trickStatusBanner'),
  bonusBanner: document.getElementById('bonusBanner'),
  playFxLayer: document.getElementById('playFxLayer'),
  feltTable: document.querySelector('.felt-table'),
  trickResultToast: document.getElementById('trickResultToast'),

  waitingOverlay: document.getElementById('waitingOverlay'),
  waitingTitle: document.getElementById('waitingTitle'),
  waitingRoomCode: document.getElementById('waitingRoomCode'),
  waitingCopyBtn: document.getElementById('waitingCopyBtn'),
  waitingSeatsGrid: document.getElementById('waitingSeatsGrid'),
  waitingTimerValue: document.getElementById('waitingTimerValue'),
  waitingTimerPills: document.getElementById('waitingTimerPills'),
  waitingHint: document.getElementById('waitingHint'),
  startMatchBtn: document.getElementById('startMatchBtn'),

  roundOverOverlay: document.getElementById('roundOverOverlay'),
  roundOverBadge: document.getElementById('roundOverBadge'),
  roundOverHeadline: document.getElementById('roundOverHeadline'),
  roundOverSub: document.getElementById('roundOverSub'),
  roundScoreTbody: document.getElementById('roundScoreTbody'),
  nextBankerNotice: document.getElementById('nextBankerNotice'),
  nextRoundBtn: document.getElementById('nextRoundBtn'),
  waitHostNextText: document.getElementById('waitHostNextText'),

  specialHandBanner: document.getElementById('specialHandBanner'),
  actionBar: document.getElementById('actionBar'),
  selectionPreview: document.getElementById('selectionPreview'),
  playFaceUpBtn: document.getElementById('playFaceUpBtn'),
  discardFaceDownBtn: document.getElementById('discardFaceDownBtn'),
  hintComboBtn: document.getElementById('hintComboBtn'),
  clearSelectionBtn: document.getElementById('clearSelectionBtn'),
  myHandContainer: document.getElementById('myHandContainer'),

  chatMessages: document.getElementById('chatMessages'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),

  errorToast: document.getElementById('errorToast'),
};

// ---------- Client State ----------
let ws = null;
let myName = localStorage.getItem('tg_name') || `街坊${Math.floor(100 + Math.random() * 899)}`;
const storedAvatar = localStorage.getItem('tg_avatar');
let myAvatar = HK_CHARACTERS.some((c) => c.id === storedAvatar) ? storedAvatar : HK_CHARACTERS[0].id;
let reconnectToken = sessionStorage.getItem('tg_reconnect_token') || null;
let lastRoomCode = sessionStorage.getItem('tg_room_code') || null;
let pingTimer = null;
let reconnectTimer = null;
let roomState = null;
let selectedTileIds = new Set();
let showTileNames = true;
const storedTimerSec = Number(localStorage.getItem('tg_turn_sec'));
let preferredTurnSec = [0, 15, 25, 45, 60].includes(storedTimerSec) && localStorage.getItem('tg_turn_sec') !== null
  ? storedTimerSec
  : 25;
let mobileChatOpen = false;
let unreadChatCount = 0;
let toastTimer = null;
let lastAnimatedSeq = 0;
let lastBonusId = null;
let lastRoundCompleted = 0;
let lastDealtRoundSeq = 0;
let isDealingRound = false;
let dealingClearTimer = null;
let trickSweepTimer = null;
let serverClockOffset = 0;
let timerRafId = null;
let lastTimerTickSec = null;
let scoreRollupRafId = null;
let hintCycleIdx = 0;
let lastLobbyRooms = [];
let voiceSubTimer = null;
const activeBubbles = new Map(); // seat -> { text, timer }

// ---------- Cinema English Subtitle Bar (for all 104 Cantonese VO clips in English mode) ----------
function hideVoiceSubtitle() {
  if (voiceSubTimer) {
    clearTimeout(voiceSubTimer);
    voiceSubTimer = null;
  }
  if (!el.voiceSubtitleBar) return;
  el.voiceSubtitleBar.classList.remove('active');
  if (typeof el.voiceSubtitleBar.hidePopover === 'function') {
    try {
      if (el.voiceSubtitleBar.matches(':popover-open')) el.voiceSubtitleBar.hidePopover();
    } catch {}
  }
}

function showVoiceSubtitle({ clipKey, charId, durationSec = 1.5 }) {
  if (!isEn() || !el.voiceSubtitleBar) return;
  const sub = getVoiceEnglishSubtitle(clipKey, charId);
  if (!sub.text) return;
  const ch = getCharacter(sub.charId);

  if (voiceSubTimer) {
    clearTimeout(voiceSubTimer);
    voiceSubTimer = null;
  }

  el.voiceSubtitleBar.innerHTML = `
    <div class="vsub-pill">
      <img class="vsub-avatar" src="${ch.img}" alt="${escapeHtml(sub.speaker)}">
      <div class="vsub-body">
        <div class="vsub-meta">
          <span class="vsub-speaker">${escapeHtml(sub.speaker)}</span>
          <span class="vsub-vo-tag">Cantonese VO</span>
        </div>
        <div class="vsub-text">"${escapeHtml(sub.text)}"</div>
      </div>
    </div>
  `;

  if (typeof el.voiceSubtitleBar.showPopover === 'function') {
    try {
      if (!el.voiceSubtitleBar.matches(':popover-open')) el.voiceSubtitleBar.showPopover();
    } catch {}
  }
  requestAnimationFrame(() => el.voiceSubtitleBar?.classList.add('active'));

  const holdMs = Math.max(2400, Math.round((durationSec || 1.4) * 1000) + 1100);
  voiceSubTimer = setTimeout(() => {
    voiceSubTimer = null;
    hideVoiceSubtitle();
  }, holdMs);
}

sound.onVoicePlay = (info) => showVoiceSubtitle(info);

el.playerNameInput.value = myName;

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderAvatarImg(charId, sizeClass = '') {
  const ch = getCharacter(charId);
  const cls = sizeClass ? `char-avatar-img ${sizeClass}` : 'char-avatar-img';
  return `<img class="${cls}" src="${ch.img}" alt="${escapeHtml(ch.name)}" loading="lazy">`;
}

function renderStatPips(val = 4) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="sf-stat-pip ${i <= val ? 'on' : ''}"></span>`;
  }
  return html;
}

function renderCharacterPicker() {
  el.avatarPicker.innerHTML = HK_CHARACTERS.map((rawCh, idx) => {
    const ch = localizeCharacter(rawCh);
    const active = ch.id === myAvatar;
    return `
      <button
        type="button"
        class="sf-roster-tile ${active ? 'active' : ''}"
        data-avatar="${ch.id}"
        data-idx="${idx}"
        aria-pressed="${active}"
      >
        ${active ? '<span class="sf-cursor-1p" aria-hidden="true">1P</span>' : ''}
        <img class="sf-roster-img" src="${ch.img}" alt="${escapeHtml(ch.name)}">
        <span class="sf-roster-name">${escapeHtml(ch.name)}</span>
      </button>
    `;
  }).join('');

  const sel = localizeCharacter(getCharacter(myAvatar));
  const stats = sel.stats || { power: 4, speed: 4, luck: 4 };
  if (el.sfSpotlightCard && sel.accent) {
    el.sfSpotlightCard.style.setProperty('--fighter-accent', sel.accent);
  }

  const quoteWrap = isEn() ? `"${escapeHtml(sel.tagline)}"` : `「${escapeHtml(sel.tagline)}」`;
  el.selectedCharPreview.innerHTML = `
    <div class="sf-portrait-stage">
      <span class="sf-p1-ribbon" aria-hidden="true">1P READY</span>
      <img class="sf-big-portrait" src="${sel.halfImg || sel.img}" alt="${escapeHtml(sel.name)}">
    </div>
    <div class="sf-fighter-info">
      <span class="sf-fighter-title-pill">${escapeHtml(sel.title)}</span>
      <h2 class="sf-fighter-name">${escapeHtml(sel.name)}</h2>
      <p class="sf-fighter-quote">${quoteWrap}</p>
      <div class="sf-stat-bars" aria-label="${isEn() ? 'Fighter stats' : '角色特色數值'}">
        <div class="sf-stat-row">
          <span class="sf-stat-lbl">${t('statPower')}</span>
          <div class="sf-stat-pips">${renderStatPips(stats.power)}</div>
        </div>
        <div class="sf-stat-row">
          <span class="sf-stat-lbl">${t('statSpeed')}</span>
          <div class="sf-stat-pips">${renderStatPips(stats.speed)}</div>
        </div>
        <div class="sf-stat-row">
          <span class="sf-stat-lbl">${t('statLuck')}</span>
          <div class="sf-stat-pips">${renderStatPips(stats.luck)}</div>
        </div>
      </div>
    </div>
  `;
}

renderCharacterPicker();

// Preload all 8 half-body fighter illustrations for instant arcade switching
for (const ch of HK_CHARACTERS) {
  if (ch.halfImg) {
    const img = new Image();
    img.src = ch.halfImg;
  }
}

// Render Popup Cheat Sheet once
el.cheatSheetBody.innerHTML = renderDockedCheatSheetHtml();

// Safari light-dismiss fallback for <dialog closedby="any"> (Modern Web Guidance)
function attachLightDismissFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) {
      dialog.close();
    }
  });
}
attachLightDismissFallback(el.cheatSheetDialog);
attachLightDismissFallback(el.settingsDialog);
attachLightDismissFallback(el.joinPrivateDialog);
attachLightDismissFallback(el.tutorialDialog);
attachLightDismissFallback(el.skinsDialog);
attachLightDismissFallback(el.arcadeDialog);

// Apply persisted Table & Tile Skins immediately on boot
applyEquippedCosmeticsToDom();

// ---------- Street Fighter Super Move Cut-In (至尊 / 賀四大 / 天九地八人七和五 / 雙天雙地) ----------
let superCutInTimer = null;
function triggerSuperCutIn({ kind = 'supreme', charId = myAvatar, actorName = myName, comboLabel = '', tiles = [] }) {
  if (!el.superCutInLayer) return;
  const ch = localizeCharacter(getCharacter(charId));
  const en = isEn();
  const locCombo = localizeComboLabel(comboLabel);
  const locActor = localizePlayerName(actorName);

  let superTag = en ? 'SUPER MOVE · SUPREME PAIR' : 'SUPER MOVE · 賀尊';
  let headline = en ? 'SUPREME PAIR!' : '至尊無敵！';
  let durationMs = 1520;

  if (kind === 'quartet') {
    superTag = en ? 'SUPER MOVE · GRAND QUARTET' : 'SUPER MOVE · 賀四大';
    headline = en
      ? `${locCombo ? `${locCombo.toUpperCase()}!` : 'GRAND QUARTET!'}`
      : `${comboLabel ? `${comboLabel}！` : '賀四大！'}大殺三方！`;
    durationMs = 1520;
  } else if (kind === 'mixed') {
    superTag = en ? 'SPECIAL COMBO · MIXED PAIR' : 'SPECIAL COMBO · 文武配';
    headline = en ? `${(locCombo || 'HEAVEN 9').toUpperCase()}!` : `${comboLabel || '天九'}！`;
    durationMs = 1140;
  } else if (kind === 'pair') {
    const isMilPair = comboLabel.includes('武九') || comboLabel.includes('武八') || comboLabel.includes('雙9') || comboLabel.includes('雙8');
    superTag = en
      ? (isMilPair ? 'POWER PAIR · MILITARY' : 'POWER PAIR · CIVIL')
      : (isMilPair ? 'POWER PAIR · 武子大對' : 'POWER PAIR · 文子大對');
    if (en) {
      headline = `${locCombo.toUpperCase()}!`;
    } else if (comboLabel === '雙天') headline = '雙天壓陣！';
    else if (comboLabel === '雙地') headline = '雙地出擊！';
    else if (comboLabel.includes('武九') || comboLabel.includes('雙9')) headline = '雙九出擊！';
    else if (comboLabel.includes('武八') || comboLabel.includes('雙8')) headline = '雙八壓陣！';
    else headline = `${comboLabel}！`;
    durationMs = 1140;
  }

  const tilesHtml = tiles.length > 0
    ? `<div class="cutin-tiles-strip">${tiles.map((t) => renderDominoSvg(t)).join('')}</div>`
    : '';

  if (superCutInTimer) {
    clearTimeout(superCutInTimer);
    superCutInTimer = null;
  }

  el.superCutInLayer.className = `super-cutin-layer active kind-${kind}`;
  el.superCutInLayer.innerHTML = `
    <div class="cutin-backdrop-flash"></div>
    <div class="cutin-band">
      <div class="cutin-speedlines"></div>
      <div class="cutin-portrait-wrap">
        <img class="cutin-portrait-img" src="${ch.halfImg || ch.img}" alt="${escapeHtml(ch.name)}">
      </div>
      <div class="cutin-text-block">
        <span class="cutin-super-tag">${escapeHtml(superTag)}</span>
        <h2 class="cutin-headline">${escapeHtml(headline)}</h2>
        <div class="cutin-actor-row">
          <span class="cutin-actor-name">${escapeHtml(locActor)} · ${escapeHtml(ch.title)}</span>
          ${tilesHtml}
        </div>
      </div>
    </div>
  `;

  if (typeof el.superCutInLayer.showPopover === 'function') {
    try {
      if (el.superCutInLayer.matches(':popover-open')) {
        el.superCutInLayer.hidePopover();
      }
      el.superCutInLayer.showPopover();
    } catch {}
  }

  superCutInTimer = setTimeout(() => {
    superCutInTimer = null;
    if (typeof el.superCutInLayer.hidePopover === 'function') {
      try {
        if (el.superCutInLayer.matches(':popover-open')) {
          el.superCutInLayer.hidePopover();
        }
      } catch {}
    }
    el.superCutInLayer.classList.remove('active');
    el.superCutInLayer.innerHTML = '';
  }, durationMs);
}

function getCutInKindForPlay(play) {
  if (!play || !play.faceUp || !play.combo) return null;
  const c = play.combo;
  const cat = c.category || c.type;
  if (c.isSupreme) return 'supreme';
  if (c.isQuartet) return 'quartet';
  if (cat === 'MIXED_2' || cat === 'MIXED_3_2C1M' || cat === 'MIXED_3_1C2M') {
    return 'mixed';
  }
  if (cat === 'PAIR_CIVIL' && (c.rank === 11 || c.rank === 10)) {
    return 'pair';
  }
  if (cat === 'PAIR_MILITARY' && (c.rank === 6 || c.rank === 5)) {
    return 'pair';
  }
  return null;
}

// Initialize 單人街機過關模式《香港雀聖爭霸》
let pendingArcadeNextStage = null;
const arcadeUi = initArcadeUi({
  dialog: el.arcadeDialog,
  bodyEl: el.arcadeBody,
  getMyAvatar: () => myAvatar,
  getMyName: () => myName,
  onStartStage: (stageNum) => {
    const st = getArcadeStage(stageNum);
    saveProfile();
    sound.ensureCtx(true);
    sound.playTileClack();
    sendWs({
      type: 'create_room',
      name: myName,
      avatar: myAvatar,
      title: isEn() ? `Stage ${st.stage}: ${st.districtEn}` : `第 ${st.stage} 關 · ${st.districtZh}`,
      isSolo: true,
      arcadeStage: st.stage,
      turnTimeoutSec: preferredTurnSec,
    });
  },
});

// Initialize Collectible Table & Tile Skins Wardrobe
const skinsWardrobe = initSkinsWardrobe({
  dialog: el.skinsDialog,
  bodyEl: el.skinsBody,
  onSkinsChanged: () => {
    if (el.cheatSheetBody) el.cheatSheetBody.innerHTML = renderDockedCheatSheetHtml();
    if (roomState) {
      renderSeats(roomState);
      renderTrickBoard(roomState, null);
      renderMyHand(roomState);
    }
    tutorial.refresh?.();
  },
});

// Initialize 5-Stage Interactive Tutorial
const tutorial = initInteractiveTutorial({
  dialog: el.tutorialDialog,
  bodyEl: el.tutorialBody,
  getMyAvatar: () => myAvatar,
  onTriggerCutIn: triggerSuperCutIn,
  onTutorialComplete: () => {
    const { newlyUnlocked } = recordCareerProgress({ tutorialDone: true });
    if (newlyUnlocked.length > 0) {
      skinsWardrobe.showUnlockBanner(newlyUnlocked);
    }
  },
  onFinishAndPlay: () => {
    saveProfile();
    sound.ensureCtx(true);
    sound.playTileClack();
    sendWs({
      type: 'create_room',
      name: myName,
      avatar: myAvatar,
      title: `${myName} 冰室練牌枱`,
      isSolo: true,
      turnTimeoutSec: preferredTurnSec,
    });
  },
});

// Audio auto-unlock on first user gesture + Settings UI sync
function syncAudioButtons() {
  const allMuted = !sound.bgmEnabled && !sound.sfxEnabled && !sound.voiceEnabled;
  if (el.toggleMasterMuteBtn) {
    el.toggleMasterMuteBtn.textContent = allMuted ? t('unmuteAll') : t('muteAll');
  }
  const bgmPct = Math.round(sound.bgmVolume * 100);
  const sfxPct = Math.round(sound.sfxVolume * 100);
  const voicePct = Math.round(sound.voiceVolume * 100);

  if (el.bgmVolSlider) el.bgmVolSlider.value = String(bgmPct);
  if (el.bgmVolVal) el.bgmVolVal.textContent = `${bgmPct}%`;
  if (el.mixerBgmToggle) {
    el.mixerBgmToggle.setAttribute('aria-pressed', String(sound.bgmEnabled));
    el.mixerBgmToggle.textContent = sound.bgmEnabled ? t('onLabel') : t('offLabel');
  }
  if (el.sfxVolSlider) el.sfxVolSlider.value = String(sfxPct);
  if (el.sfxVolVal) el.sfxVolVal.textContent = `${sfxPct}%`;
  if (el.mixerSfxToggle) {
    el.mixerSfxToggle.setAttribute('aria-pressed', String(sound.sfxEnabled));
    el.mixerSfxToggle.textContent = sound.sfxEnabled ? t('onLabel') : t('offLabel');
  }
  if (el.voiceVolSlider) el.voiceVolSlider.value = String(voicePct);
  if (el.voiceVolVal) el.voiceVolVal.textContent = `${voicePct}%`;
  if (el.mixerVoiceToggle) {
    el.mixerVoiceToggle.setAttribute('aria-pressed', String(sound.voiceEnabled));
    el.mixerVoiceToggle.textContent = sound.voiceEnabled ? t('onLabel') : t('offLabel');
  }
  if (el.toggleTileNamesBtn) {
    el.toggleTileNamesBtn.textContent = showTileNames ? t('onLabel') : t('offLabel');
  }
  syncTimerControls();
}

function formatTimerLabel(sec) {
  return sec === 0 ? t('timerOff') : t('timerSecUnit', { n: sec });
}

function syncTimerControls() {
  const activeSec = roomState
    ? Math.round((roomState.turnDurationMs || 0) / 1000)
    : preferredTurnSec;

  if (el.settingsTimerBadge) {
    el.settingsTimerBadge.textContent = formatTimerLabel(roomState && !roomState.isHost ? preferredTurnSec : activeSec);
  }
  if (el.settingsTimerPills) {
    const shownSec = roomState && roomState.isHost ? activeSec : preferredTurnSec;
    el.settingsTimerPills.querySelectorAll('.timer-opt-btn').forEach((btn) => {
      const s = Number(btn.dataset.sec);
      btn.textContent = s === 0 ? t('timerOff') : t('timerBtnSec', { n: s });
      const isAct = s === shownSec;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
  }
  if (el.waitingTimerPills) {
    el.waitingTimerPills.querySelectorAll('.timer-opt-btn').forEach((btn) => {
      const s = Number(btn.dataset.sec);
      btn.textContent = s === 0 ? t('timerOff') : t('timerBtnSec', { n: s });
    });
  }
  if (el.settingsTimerHint) {
    if (isEn()) {
      if (roomState && !roomState.isHost) {
        el.settingsTimerHint.textContent = `Current table timer: ${formatTimerLabel(activeSec)} (host controlled). Your preference applies to new tables.`;
      } else if (roomState && roomState.isHost) {
        el.settingsTimerHint.textContent = 'You are the host — changing this updates the live table immediately!';
      } else {
        el.settingsTimerHint.textContent = 'Applied automatically when creating tables, or live if you are host.';
      }
    } else if (roomState && !roomState.isHost) {
      el.settingsTimerHint.textContent = `目前牌枱限時：${formatTimerLabel(activeSec)}（由枱主控制）；你嘅設定會喺下次開枱套用`;
    } else if (roomState && roomState.isHost) {
      el.settingsTimerHint.textContent = '你係枱主 — 切換限時會即時套用到當前牌枱！';
    } else {
      el.settingsTimerHint.textContent = '開新枱時自動套用；若你係房主亦會即時更新當前牌枱';
    }
  }
}
sound.bindAutoUnlock(syncAudioButtons);
syncAudioButtons();

function openCheatSheet() {
  if (el.cheatSheetDialog && !el.cheatSheetDialog.open) {
    el.cheatSheetDialog.showModal();
  }
}

function toggleCheatSheet() {
  if (!el.cheatSheetDialog) return;
  if (el.cheatSheetDialog.open) el.cheatSheetDialog.close();
  else el.cheatSheetDialog.showModal();
}

function setMobileChatOpen(flag) {
  mobileChatOpen = Boolean(flag);
  el.chatSidebar.classList.toggle('mobile-open', mobileChatOpen);
  el.mobileChatBackdrop.hidden = !mobileChatOpen;
  el.mobileChatToggleBtn.setAttribute('aria-expanded', String(mobileChatOpen));
  if (mobileChatOpen) {
    unreadChatCount = 0;
    el.mobileUnreadBadge.hidden = true;
    el.mobileUnreadBadge.textContent = '0';
    requestAnimationFrame(() => {
      el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
    });
  }
}

function showToast(message) {
  el.errorToast.textContent = message;
  el.errorToast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.errorToast.hidden = true;
  }, 3400);
}

function announce(text) {
  el.srAnnouncer.textContent = '';
  requestAnimationFrame(() => {
    el.srAnnouncer.textContent = text;
  });
}

function saveProfile() {
  const name = el.playerNameInput.value.trim() || '街坊';
  myName = name;
  localStorage.setItem('tg_name', myName);
  localStorage.setItem('tg_avatar', myAvatar);
}

function sendWs(payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
    return true;
  }
  return false;
}

// ---------- WebSocket Connection (with Heartbeat & Automatic Room Reclaim) ----------
function connect() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
    return;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${proto}//${location.host}`);

  ws.addEventListener('open', () => {
    saveProfile();
    sendWs({ type: 'set_profile', name: myName, avatar: myAvatar });

    // Start 20s keep-alive ping so Render proxy / mobile Safari never drop active games
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        sendWs({ type: 'ping', ts: Date.now() });
      }
    }, 20000);

    // If we were in a room before a brief disconnect, reclaim our exact seat!
    if (lastRoomCode && reconnectToken) {
      sendWs({ type: 'reconnect_room', code: lastRoomCode, token: reconnectToken });
      return;
    }

    const params = new URLSearchParams(location.search);
    const inviteCode = params.get('room');
    if (inviteCode && !roomState) {
      el.joinCodeInput.value = inviteCode.toUpperCase();
      sendWs({ type: 'join_room', code: inviteCode.toUpperCase(), name: myName, avatar: myAvatar });
    }
  });

  ws.addEventListener('message', (ev) => {
    let msg;
    try {
      msg = JSON.parse(ev.data);
    } catch {
      return;
    }
    handleServerMessage(msg);
  });

  ws.addEventListener('close', () => {
    if (pingTimer) {
      clearInterval(pingTimer);
      pingTimer = null;
    }
    if (roomState) {
      showToast('🔄 連線暫時中斷，正自動重連返牌枱...');
    }
    reconnectTimer = setTimeout(connect, 1500);
  });
}

// Instant reconnect check when user returns to phone browser tab
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      connect();
    } else {
      sendWs({ type: 'ping', ts: Date.now() });
    }
  }
});

function handleServerMessage(msg) {
  switch (msg.type) {
    case 'pong':
      break;
    case 'welcome':
      if (msg.reconnectToken && !lastRoomCode) {
        reconnectToken = msg.reconnectToken;
        sessionStorage.setItem('tg_reconnect_token', reconnectToken);
      }
      renderLobby(msg.lobby || []);
      break;
    case 'reconnect_failed':
      lastRoomCode = null;
      sessionStorage.removeItem('tg_room_code');
      roomState = null;
      selectedTileIds.clear();
      showLobbyView();
      renderLobby(msg.lobby || []);
      showToast('牌枱已經完結，已返回大廳。');
      break;
    case 'profile_ok':
    case 'lobby_update':
      renderLobby(msg.lobby || []);
      break;
    case 'left_room':
      lastRoomCode = null;
      sessionStorage.removeItem('tg_room_code');
      roomState = null;
      selectedTileIds.clear();
      showLobbyView();
      renderLobby(msg.lobby || []);
      break;
    case 'room_state':
      lastRoomCode = msg.state.code;
      sessionStorage.setItem('tg_room_code', lastRoomCode);
      onRoomState(msg.state);
      break;
    case 'chat_event':
      appendChatEntry(msg.entry);
      if (msg.entry.kind === 'chat' && msg.entry.seat !== undefined && msg.entry.seat !== null) {
        showSeatBubble(msg.entry.seat, msg.entry.text);
        sound.playChatPop();
        if (!mobileChatOpen && window.innerWidth <= 1024) {
          unreadChatCount = Math.min(99, unreadChatCount + 1);
          el.mobileUnreadBadge.textContent = String(unreadChatCount);
          el.mobileUnreadBadge.hidden = false;
        }
      }
      break;
    case 'emote_event':
      appendChatEntry(msg.entry);
      if (msg.entry.seat !== undefined && msg.entry.seat !== null) {
        const bubbleText = `${msg.entry.emoji || ''} ${msg.entry.text || ''}`.trim();
        showSeatBubble(msg.entry.seat, bubbleText);
        sound.playChatPop();
      }
      break;
    case 'error':
      showToast(msg.message || '發生錯誤');
      break;
    default:
      break;
  }
}

// ---------- Lobby Rendering ----------
// Sync real visible viewport height (fixes iOS Safari floating address & bottom glass bars!)
function syncViewportHeight() {
  const h = window.visualViewport?.height || window.innerHeight;
  if (h && h > 300) {
    document.documentElement.style.setProperty('--app-vh', `${Math.round(h)}px`);
  }
}
syncViewportHeight();
window.addEventListener('resize', syncViewportHeight, { passive: true });
window.visualViewport?.addEventListener('resize', syncViewportHeight, { passive: true });
window.visualViewport?.addEventListener('scroll', syncViewportHeight, { passive: true });

function showLobbyView() {
  stopTurnTimerLoop();
  if (trickSweepTimer) {
    clearTimeout(trickSweepTimer);
    trickSweepTimer = null;
  }
  document.body.classList.remove('in-game');
  setMobileChatOpen(false);
  el.lobbyView.hidden = false;
  el.gameView.hidden = true;
  el.roomHud.hidden = true;
  el.leaveRoomBtn.hidden = true;
  el.mobileChatToggleBtn.hidden = true;
  window.scrollTo(0, 0);
}

function showGameView() {
  document.body.classList.add('in-game');
  el.lobbyView.hidden = true;
  el.gameView.hidden = false;
  el.roomHud.hidden = false;
  el.leaveRoomBtn.hidden = false;
  el.mobileChatToggleBtn.hidden = false;
  syncViewportHeight();
  // Always reset scroll to top so opponent cards NEVER tuck under the topbar on iOS Safari!
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function renderLobby(rooms) {
  lastLobbyRooms = rooms;
  const openRooms = rooms.filter((r) => r.phase === 'waiting');
  if (openRooms.length === 0) {
    el.lobbyRoomsList.innerHTML = `<div class="empty-lobby">${t('emptyLobby')}</div>`;
    return;
  }

  el.lobbyRoomsList.innerHTML = openRooms
    .map((r) => {
      const names = r.players
        .map((p) => `${renderAvatarImg(p.avatar, 'sm')} ${escapeHtml(localizePlayerName(p.name))}`)
        .join(isEn() ? ', ' : '、');
      const full = r.humanCount >= 4;
      return `
        <div class="room-list-card">
          <div class="room-list-top">
            <span class="room-list-title">${escapeHtml(r.title)}</span>
            <span class="room-list-code">${escapeHtml(r.code)}</span>
          </div>
          <div class="room-list-meta">${isEn() ? `Waiting (${r.humanCount}/4): ` : `等待中 (${r.humanCount}/4 人)：`}${names}</div>
          <button type="button" class="btn btn-emerald btn-sm join-lobby-btn" data-code="${escapeHtml(r.code)}" ${full ? 'disabled' : ''}>
            ${full ? (isEn() ? 'Full' : '已滿座') : (isEn() ? 'Join Table' : '入枱對打')}
          </button>
        </div>
      `;
    })
    .join('');
}

// ---------- Cantonese Character Voice Mapping ----------
function getVoiceClipForPlay(play) {
  if (!play || !play.faceUp || !play.combo) return null;
  const c = play.combo;
  const cat = c.category || c.type;
  if (c.isSupreme) return 'supreme';
  if (c.isQuartet) return 'quartet';
  if (cat === 'MIXED_2' || cat === 'MIXED_3_2C1M' || cat === 'MIXED_3_1C2M') {
    if (c.rank === 4) return 'tin_gow';
    if (c.rank === 3) return 'dei_bat';
    if (c.rank === 2) return 'yan_chat';
    if (c.rank === 1) return 'woh_ng';
  }
  if (cat === 'PAIR_CIVIL') {
    if (c.rank === 11) return 'double_tin';
    if (c.rank === 10) return 'double_dei';
  }
  if (cat === 'PAIR_MILITARY') {
    if (c.rank === 6) return 'double_gow';
    if (c.rank === 5) return 'double_bat';
  }
  if (play.mode === 'beat') return 'beat';
  return null;
}

// ---------- Authoritative Turn Countdown Timer Ring Loop ----------
function stopTurnTimerLoop() {
  if (timerRafId) {
    cancelAnimationFrame(timerRafId);
    timerRafId = null;
  }
  lastTimerTickSec = null;
}

function updateTurnTimerFrame() {
  if (
    !roomState ||
    roomState.phase !== 'playing' ||
    roomState.trickResolving ||
    !roomState.turnDeadline
  ) {
    stopTurnTimerLoop();
    return;
  }

  const totalMs = Math.max(1000, roomState.turnDurationMs || 25000);
  const nowServer = Date.now() + serverClockOffset;
  const remMs = Math.max(0, roomState.turnDeadline - nowServer);
  const ratio = Math.max(0, Math.min(1, remMs / totalMs));
  const secs = Math.ceil(remMs / 1000);

  const wrap = document.querySelector(`.avatar-timer-wrap[data-timer-seat="${roomState.turnSeat}"]`);
  if (wrap) {
    const progress = wrap.querySelector('.timer-progress');
    const badge = wrap.querySelector('.turn-timer-badge');
    if (progress) {
      const offsetStr = ((1 - ratio) * 100).toFixed(2);
      progress.style.strokeDashoffset = offsetStr;
      progress.setAttribute('stroke-dashoffset', offsetStr);
    }
    if (badge) {
      badge.textContent = `${secs}`;
    }
    wrap.classList.toggle('timer-warn', secs <= 10 && secs > 5);
    wrap.classList.toggle('timer-urgent', secs <= 5);
  }

  // Subtle countdown tick in final 5 seconds when it's YOUR turn
  if (roomState.turnSeat === roomState.mySeat && secs <= 5 && secs >= 1 && secs !== lastTimerTickSec) {
    lastTimerTickSec = secs;
    sound.playTimerTick(secs <= 3);
  }

  if (remMs > 0) {
    timerRafId = requestAnimationFrame(updateTurnTimerFrame);
  } else {
    stopTurnTimerLoop();
  }
}

function startTurnTimerLoop() {
  stopTurnTimerLoop();
  if (
    roomState &&
    roomState.phase === 'playing' &&
    !roomState.trickResolving &&
    roomState.turnDeadline
  ) {
    timerRafId = requestAnimationFrame(updateTurnTimerFrame);
  }
}

// ---------- Trick-Sweep & +k 棟! Pop Animation ----------
function triggerTrickSweep(state) {
  if (trickSweepTimer) {
    clearTimeout(trickSweepTimer);
    trickSweepTimer = null;
  }
  const result = state.lastTrickResult;
  if (!result) return;

  const winnerPos = getRelativePosition(result.winnerSeat, state.mySeat);
  const tricksGained = result.tricksGained || 1;
  const roundNum = state.roundNumber;
  const trickNum = state.trickNumber;

  trickSweepTimer = setTimeout(() => {
    trickSweepTimer = null;
    if (!roomState || !roomState.trickResolving || roomState.roundNumber !== roundNum || roomState.trickNumber !== trickNum) {
      return;
    }

    const clusters = document.querySelectorAll('#trickBoard .play-cluster');
    if (clusters.length > 0) {
      sound.playSweepWhoosh();
      clusters.forEach((c) => {
        c.classList.remove('just-played', 'from-top', 'from-bottom', 'from-left', 'from-right');
        c.classList.add('sweeping', `sweep-to-${winnerPos}`);
      });
    }

    const slotMap = {
      bottom: el.seatBottom,
      right: el.seatRight,
      top: el.seatTop,
      left: el.seatLeft,
    };
    const targetSlot = slotMap[winnerPos];
    if (targetSlot) {
      const pop = document.createElement('div');
      pop.className = 'trick-gain-pop';
      pop.textContent = `+${tricksGained} 棟！`;
      targetSlot.appendChild(pop);
      setTimeout(() => pop.remove(), 1100);
    }
  }, 720);
}

// ---------- Animated Round-End Score Rollup ----------
function animateRoundScoreRollup() {
  if (scoreRollupRafId) {
    cancelAnimationFrame(scoreRollupRafId);
    scoreRollupRafId = null;
  }
  const nodes = [...el.roundScoreTbody.querySelectorAll('[data-rollup-target]')];
  if (nodes.length === 0) return;

  const duration = 680;
  const startTime = performance.now();

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic

    for (const node of nodes) {
      const from = Number(node.dataset.rollupFrom || 0);
      const target = Number(node.dataset.rollupTarget || 0);
      const cur = Math.round(from + (target - from) * eased);
      node.textContent = cur > 0 ? `+${cur}` : `${cur}`;
    }

    if (t < 1) {
      scoreRollupRafId = requestAnimationFrame(step);
    } else {
      scoreRollupRafId = null;
      nodes.forEach((node) => node.classList.add('rollup-done'));
    }
  };
  scoreRollupRafId = requestAnimationFrame(step);
}

// ---------- Play FX Animations ----------
function triggerPlayFx(play, actorName) {
  if (!el.playFxLayer || !play) return;
  const en = isEn();
  const locActor = localizePlayerName(actorName);
  const locCombo = localizeComboLabel(play.combo);

  let fxKind = 'lead';
  let stampText = '';

  if (!play.faceUp) {
    fxKind = 'discard';
    stampText = en ? `💨 ${locActor} folded ${play.count}` : `💨 ${actorName} 暗墊 ${play.count} 隻`;
  } else if (play.combo?.isSupreme) {
    fxKind = 'supreme';
    stampText = en ? `👑 ${locActor} — SUPREME PAIR!` : `👑 ${actorName} 至尊山雞・先出無敵！`;
  } else if (play.combo?.isQuartet) {
    fxKind = 'quartet';
    stampText = en ? `🔥 ${locActor} GRAND QUARTET! [${locCombo}]` : `🔥 ${actorName} 賀四大！【${play.combo.label}】`;
  } else if (play.mode === 'beat') {
    fxKind = 'beat';
    stampText = en ? `⚡ ${locActor} Beat It! [${locCombo}]` : `⚡ ${actorName} 打！【${play.combo?.label || ''}】`;
  } else {
    fxKind = 'lead';
    stampText = en ? `🀄 ${locActor} led [${locCombo}]` : `🀄 ${actorName} 打出【${play.combo?.label || ''}】`;
  }

  if (play.faceUp) {
    const ring = document.createElement('div');
    ring.className = `fx-ring fx-${fxKind}`;
    el.playFxLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 920);
  }

  const stamp = document.createElement('div');
  stamp.className = `fx-stamp fx-${fxKind}`;
  stamp.textContent = stampText;
  el.playFxLayer.appendChild(stamp);
  setTimeout(() => stamp.remove(), 1250);

  if ((fxKind === 'supreme' || fxKind === 'quartet') && el.feltTable) {
    el.feltTable.classList.remove('table-impact');
    void el.feltTable.offsetWidth;
    el.feltTable.classList.add('table-impact');
    setTimeout(() => el.feltTable.classList.remove('table-impact'), 420);
  }
}

// ---------- Game Table Rendering ----------
function onRoomState(state) {
  const prevState = roomState;
  roomState = state;
  if (typeof state.serverNow === 'number') {
    serverClockOffset = state.serverNow - Date.now();
  }
  showGameView();

  if (!prevState || prevState.code !== state.code) {
    lastAnimatedSeq = 0;
    lastDealtRoundSeq = 0;
    lastRoundCompleted = 0;
  }

  // Trigger round-start 8-tile dealing fan animation + sequential bone clicks
  if (
    state.phase === 'playing' &&
    state.roundSeq &&
    state.roundSeq !== lastDealtRoundSeq &&
    state.myHand?.length === 8 &&
    state.trickNumber === 1 &&
    state.trickPlays.length === 0
  ) {
    lastDealtRoundSeq = state.roundSeq;
    isDealingRound = true;
    if (dealingClearTimer) clearTimeout(dealingClearTimer);
    for (let i = 0; i < 8; i++) {
      setTimeout(() => sound.playDealTick(i), i * 58);
    }
    dealingClearTimer = setTimeout(() => {
      isDealingRound = false;
      dealingClearTimer = null;
    }, 920);
  }

  let newlyPlayedSeq = null;
  let justFinishedRound = false;
  if (state.phase === 'playing' && state.trickPlays.length > 0) {
    const latest = state.trickPlays[state.trickPlays.length - 1];
    if (latest && latest.seq && latest.seq > lastAnimatedSeq) {
      newlyPlayedSeq = latest.seq;
      lastAnimatedSeq = latest.seq;
      if (latest.faceUp) sound.playTileClack();
      else sound.playDiscardThud();

      const actorSeat = state.seats[latest.seat];
      const actorName = actorSeat?.name || '玩家';
      triggerPlayFx(latest, actorName);

      // Street Fighter Half-Body Cut-In on 至尊, 賀四大, 天九/地八/人七/和五, and 雙天/雙地!
      const cutInKind = getCutInKindForPlay(latest);
      if (cutInKind) {
        triggerSuperCutIn({
          kind: cutInKind,
          charId: actorSeat?.avatar || myAvatar,
          actorName,
          comboLabel: latest.combo.label,
          tiles: latest.tiles || [],
        });
      }

      // Punchy Cantonese character voice line on signature plays!
      const voiceKey = getVoiceClipForPlay(latest);
      if (voiceKey) {
        sound.playVoice(voiceKey, actorSeat?.avatar);
      }

      // Track player's own 至尊 / 賀四大 career milestones for skin unlocks!
      if (latest.seat === state.mySeat && latest.faceUp && latest.combo) {
        if (latest.combo.isSupreme || latest.combo.isQuartet) {
          const { newlyUnlocked } = recordCareerProgress({
            supremePlayed: latest.combo.isSupreme ? 1 : 0,
            quartetPlayed: latest.combo.isQuartet ? 1 : 0,
          });
          if (newlyUnlocked.length > 0) skinsWardrobe.showUnlockBanner(newlyUnlocked);
        }
      }
    }
    if (state.trickResolving && !prevState?.trickResolving) {
      sound.playTrickWin();
      triggerTrickSweep(state);
      if (state.lastTrickResult && state.lastTrickResult.winnerSeat === state.mySeat) {
        const { newlyUnlocked } = recordCareerProgress({
          tricksGained: state.lastTrickResult.tricksGained || 1,
        });
        if (newlyUnlocked.length > 0) skinsWardrobe.showUnlockBanner(newlyUnlocked);
      }
    }
    if (state.lastBonusEvent && state.lastBonusEvent.id !== lastBonusId) {
      lastBonusId = state.lastBonusEvent.id;
      sound.playFanfare();
    }
  } else if (state.phase === 'round_over' && state.roundNumber !== lastRoundCompleted) {
    lastRoundCompleted = state.roundNumber;
    justFinishedRound = true;
    sound.playFanfare();
    const winnerAvatar = state.lastRoundSummary?.players?.[state.lastRoundSummary.winnerSeat]?.avatar;
    setTimeout(() => sound.playVoice('win_round', winnerAvatar), 280);

    // Record completed round, win & career score -> unlock collectible skins!
    const myRow = state.lastRoundSummary?.players?.[state.mySeat];
    const { newlyUnlocked } = recordCareerProgress({
      roundsPlayed: 1,
      roundsWon: state.lastRoundSummary?.winnerSeat === state.mySeat ? 1 : 0,
      totalScore: myRow?.totalScore,
    });
    if (newlyUnlocked.length > 0) {
      setTimeout(() => skinsWardrobe.showUnlockBanner(newlyUnlocked), 900);
    }
  }

  if (!state.trickResolving && trickSweepTimer) {
    clearTimeout(trickSweepTimer);
    trickSweepTimer = null;
  }

  const handIds = new Set(state.myHand.map((t) => t.id));
  for (const id of [...selectedTileIds]) {
    if (!handIds.has(id)) selectedTileIds.delete(id);
  }
  hintCycleIdx = 0;

  el.hudRoomCode.textContent = state.code;
  if (state.phase === 'waiting') {
    el.hudRoundInfo.textContent = isEn() ? `${state.title} · Waiting` : `${state.title} · 等待開局`;
  } else {
    const banker = state.seats[state.bankerSeat];
    const bankerName = localizePlayerName(banker?.name || '');
    if (isEn()) {
      const streakTxt = state.bankerStreak === 0 ? `1st Banker ×${state.bankerMult}` : `Streak ${state.bankerStreak} · ×${state.bankerMult}`;
      el.hudRoundInfo.textContent = `Round ${state.roundNumber} · Banker: ${bankerName} (${streakTxt})`;
    } else {
      const streakTxt = state.bankerStreak === 0 ? `初莊 ×${state.bankerMult}` : `連莊 ${state.bankerStreak} · ×${state.bankerMult}`;
      el.hudRoundInfo.textContent = `第 ${state.roundNumber} 局 · 莊家：${banker?.name || ''} (${streakTxt})`;
    }
  }

  // Sync own avatar on reconnect so local test buttons always match active seat
  const mySeatAvatar = state.seats?.[state.mySeat]?.avatar;
  if (mySeatAvatar && mySeatAvatar !== myAvatar) {
    myAvatar = mySeatAvatar;
  }

  renderSeats(state);
  renderTrickBoard(state, newlyPlayedSeq);
  renderOverlays(state, justFinishedRound);
  renderSpecialHandBanner(state);
  renderMyHand(state);
  renderActionBar(state);
  startTurnTimerLoop();
  syncTimerControls();

  if (!prevState || prevState.code !== state.code) {
    el.chatMessages.innerHTML = '';
    for (const entry of state.chat || []) {
      appendChatEntry(entry);
    }
  }
}

function getRelativePosition(seat, mySeat) {
  const diff = (seat - mySeat + 4) % 4;
  return ['bottom', 'right', 'top', 'left'][diff];
}

function renderSeats(state) {
  const slotMap = {
    bottom: el.seatBottom,
    right: el.seatRight,
    top: el.seatTop,
    left: el.seatLeft,
  };

  for (let s = 0; s < 4; s++) {
    const pos = getRelativePosition(s, state.mySeat);
    const slot = slotMap[pos];
    const seatObj = state.seats[s];

    if (!seatObj) {
      slot.innerHTML = `
        <div class="seat-card">
          <div class="seat-name" style="color: var(--text-muted)">${isEn() ? 'Open Seat (AI Fill)' : '空位（可補電腦）'}</div>
        </div>
      `;
      continue;
    }

    const isTurn = state.phase === 'playing' && !state.trickResolving && state.turnSeat === s;
    const hasTimer = isTurn && Boolean(state.turnDeadline);
    const isBanker = state.phase !== 'waiting' && state.bankerSeat === s;
    const isMe = s === state.mySeat;
    const scoreCls = seatObj.score > 0 ? 'pos' : seatObj.score < 0 ? 'neg' : '';
    const scoreStr = seatObj.score > 0 ? `+${seatObj.score}` : `${seatObj.score}`;

    const backsHtml = !isMe && state.phase === 'playing'
      ? `<div class="seat-backs" aria-label="剩餘 ${seatObj.handCount} 隻牌">${'<span class="mini-back-dot"></span>'.repeat(seatObj.handCount)}</div>`
      : '';

    const bubble = activeBubbles.get(s);
    const bubbleHtml = bubble ? `<div class="seat-bubble">${escapeHtml(bubble.text)}</div>` : '';

    const timerInitSecs = hasTimer
      ? Math.max(1, Math.ceil((state.turnDeadline - (Date.now() + serverClockOffset)) / 1000))
      : '';
    const avatarWrapHtml = `
      <div class="avatar-timer-wrap ${hasTimer ? 'has-timer' : ''}" data-timer-seat="${s}">
        ${renderAvatarImg(seatObj.avatar, isMe ? 'lg-me' : '')}
        ${hasTimer ? `
          <svg class="turn-timer-svg" viewBox="0 0 100 100" aria-hidden="true">
            <rect class="timer-track" x="3.5" y="3.5" width="93" height="93" rx="18" ry="18" />
            <rect class="timer-progress" x="3.5" y="3.5" width="93" height="93" rx="18" ry="18" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0" />
          </svg>
          <span class="turn-timer-badge" aria-live="off">${timerInitSecs}</span>
        ` : ''}
      </div>
    `;

    const en = isEn();
    const dispName = localizePlayerName(seatObj.name);
    slot.innerHTML = `
      <div class="seat-card ${isTurn ? 'is-turn' : ''} ${isMe ? 'is-me' : ''}" data-seat="${s}">
        ${bubbleHtml}
        <div class="seat-header-line">
          ${avatarWrapHtml}
          <div class="seat-name-row">
            <span class="seat-name">${escapeHtml(dispName)}${isMe ? (en ? ' (You)' : ' (你)') : ''}</span>
            ${isBanker ? `<span class="banker-chip">${en ? 'BNK' : '莊'}</span>` : ''}
          </div>
        </div>
        <div class="seat-stats">
          <span class="stat-tricks">${en ? `${seatObj.tricksWon} Tricks` : `${seatObj.tricksWon} 棟`}</span>
          <span class="stat-score ${scoreCls}">${en ? `Pts ${scoreStr}` : `總分 ${scoreStr}`}</span>
        </div>
        ${backsHtml}
      </div>
    `;
  }
}

function renderTrickBoard(state, newlyPlayedSeq = null) {
  const zoneMap = {
    bottom: el.playZoneBottom,
    right: el.playZoneRight,
    top: el.playZoneTop,
    left: el.playZoneLeft,
  };
  Object.values(zoneMap).forEach((z) => { z.innerHTML = ''; });

  const en = isEn();
  if (state.phase !== 'playing') {
    el.trickStatusBanner.textContent = state.phase === 'waiting'
      ? (en ? 'Waiting for players to start' : '等待街坊齊腳開局')
      : (en ? `Round ${state.roundNumber} Complete` : `第 ${state.roundNumber} 局已結束`);
    el.bonusBanner.hidden = true;
    el.trickResultToast.hidden = true;
    return;
  }

  const turnPlayer = state.seats[state.turnSeat];
  const turnName = localizePlayerName(turnPlayer?.name || '');
  const isMyTurn = state.turnSeat === state.mySeat && !state.trickResolving;
  if (state.trickResolving && state.lastTrickResult) {
    el.trickStatusBanner.textContent = en ? `Settling Trick ${state.trickNumber}...` : `第 ${state.trickNumber} 巡結算中...`;
  } else if (state.trickPlays.length === 0) {
    el.trickStatusBanner.textContent = isMyTurn
      ? (en ? `Trick ${state.trickNumber} · Your Turn to Lead!` : `第 ${state.trickNumber} 巡 · 輪到你先出（領牌）！`)
      : (en ? `Trick ${state.trickNumber} · Waiting for ${turnName} to lead...` : `第 ${state.trickNumber} 巡 · 等待 ${turnPlayer?.name} 領出...`);
  } else {
    const winPlayer = state.seats[state.currentWinnerSeat];
    const winName = localizePlayerName(winPlayer?.name || '');
    const winCombo = localizeComboLabel(state.currentWinningCombo);
    el.trickStatusBanner.textContent = isMyTurn
      ? (en ? `Trick ${state.trickNumber} · Leading: ${winName} [${winCombo}] · Play ${state.requiredCount}!` : `第 ${state.trickNumber} 巡 · 現時最大：${winPlayer?.name}【${state.currentWinningCombo?.label}】· 到你出 ${state.requiredCount} 隻！`)
      : (en ? `Trick ${state.trickNumber} · Leading: ${winName} [${winCombo}] · ${turnName}'s turn` : `第 ${state.trickNumber} 巡 · 現時最大：${winPlayer?.name}【${state.currentWinningCombo?.label}】· 等 ${turnPlayer?.name}`);
  }

  if (state.lastBonusEvent) {
    const bActor = localizePlayerName(state.lastBonusEvent.actorName);
    const bTitle = localizeBonusTitle(state.lastBonusEvent.title);
    const bPts = state.lastBonusEvent.deltas[state.lastBonusEvent.actorSeat];
    el.bonusBanner.textContent = en
      ? `🎉 ${bActor} ${bTitle} (+${bPts} pts)`
      : `🎉 ${state.lastBonusEvent.actorName} ${state.lastBonusEvent.title} (+${bPts} 分)`;
    el.bonusBanner.hidden = false;
  } else {
    el.bonusBanner.hidden = true;
  }

  if (state.trickResolving && state.lastTrickResult) {
    const rwName = localizePlayerName(state.lastTrickResult.winnerName);
    const rwCombo = localizeComboLabel(state.lastTrickResult.comboLabel);
    el.trickResultToast.textContent = en
      ? `✨ ${rwName} won +${state.lastTrickResult.tricksGained} trick${state.lastTrickResult.tricksGained > 1 ? 's' : ''} (${rwCombo})`
      : `✨ ${state.lastTrickResult.winnerName} 贏得 +${state.lastTrickResult.tricksGained} 棟（${state.lastTrickResult.comboLabel}）`;
    el.trickResultToast.hidden = false;
  } else {
    el.trickResultToast.hidden = true;
  }

  for (const play of state.trickPlays) {
    const pos = getRelativePosition(play.seat, state.mySeat);
    const zone = zoneMap[pos];
    const isWin = play.faceUp && state.currentWinnerSeat === play.seat;
    const isJustPlayed = newlyPlayedSeq !== null && play.seq === newlyPlayedSeq;

    const tilesHtml = play.tiles
      .map((t, idx) => {
        const idxStyle = `style="--tile-idx:${idx}"`;
        // Always render discarded tiles face-down so a discarded tile (e.g. 地) NEVER looks like a face-up losing play!
        if (!play.faceUp || t.hidden) {
          return `<div class="play-tile-wrap is-facedown" ${idxStyle}>${renderDominoBackSvg()}</div>`;
        }
        return `
          <div class="play-tile-wrap" ${idxStyle}>
            ${renderDominoSvg(t)}
            <span class="tile-name-pill ${t.suit}">${escapeHtml(localizeTileName(t))}</span>
          </div>
        `;
      })
      .join('');

    const ownDiscardNames = !play.faceUp && play.seat === state.mySeat
      ? play.tiles.filter((t) => !t.hidden && t.name).map((t) => localizeTileName(t)).join('+')
      : '';

    const tagHtml = play.faceUp
      ? `<span class="play-combo-tag">${isWin ? '👑 ' : ''}${escapeHtml(localizeComboLabel(play.combo))}</span>`
      : `<span class="play-combo-tag discard">${en ? `Folded ${play.count}` : `已暗墊 ${play.count} 隻`}${ownDiscardNames ? ` (${escapeHtml(ownDiscardNames)})` : ''}</span>`;

    const animCls = isJustPlayed
      ? `just-played from-${pos} ${play.faceUp ? '' : 'is-discard'}`
      : '';

    zone.innerHTML = `
      <div class="play-cluster ${isWin ? 'is-winning' : ''} ${animCls}">
        <div class="play-cluster-tiles">${tilesHtml}</div>
        ${tagHtml}
      </div>
    `;
  }
}

function renderOverlays(state, animateRollup = false) {
  const en = isEn();
  if (state.phase === 'waiting') {
    el.waitingOverlay.hidden = false;
    el.roundOverOverlay.hidden = true;
    el.waitingTitle.textContent = en ? `${state.title} — Waiting Room` : `${state.title} — 等待開局`;
    el.waitingRoomCode.textContent = state.code;
    el.waitingSeatsGrid.innerHTML = state.seats
      .map((s, idx) => {
        if (!s) {
          return `<div class="waiting-seat-pill empty">${en ? `Seat ${idx + 1}: Open (AI fills on start)` : `座位 ${idx + 1}：空位（開局自動補電腦）`}</div>`;
        }
        return `<div class="waiting-seat-pill">${renderAvatarImg(s.avatar, 'md')} <span>${en ? `Seat ${idx + 1}: ` : `座位 ${idx + 1}：`}${escapeHtml(localizePlayerName(s.name))}</span></div>`;
      })
      .join('');
    el.startMatchBtn.hidden = !state.isHost;
    const roomSec = Math.round((state.turnDurationMs || 0) / 1000);
    if (el.waitingTimerValue) {
      el.waitingTimerValue.textContent = formatTimerLabel(roomSec);
    }
    if (el.waitingTimerPills) {
      el.waitingTimerPills.hidden = !state.isHost;
      el.waitingTimerPills.querySelectorAll('.timer-opt-btn').forEach((btn) => {
        const s = Number(btn.dataset.sec);
        const isAct = s === roomSec;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-pressed', String(isAct));
      });
    }
    el.waitingHint.textContent = state.isHost ? t('waitingHintHost') : t('waitingHintGuest');
    return;
  }

  el.waitingOverlay.hidden = true;

  if (state.phase === 'round_over' && state.lastRoundSummary) {
    const sum = state.lastRoundSummary;
    el.roundOverOverlay.hidden = false;
    el.roundOverBadge.textContent = en ? `Round ${sum.roundNumber} Results` : `第 ${sum.roundNumber} 局結算`;
    const winnerPlayer = sum.players[sum.winnerSeat];
    const winDispName = localizePlayerName(winnerPlayer.name);
    el.roundOverHeadline.innerHTML = en
      ? `🏆 ${renderAvatarImg(winnerPlayer.avatar, 'md')} ${escapeHtml(winDispName)} Wins the Round!`
      : `🏆 ${renderAvatarImg(winnerPlayer.avatar, 'md')} ${escapeHtml(winnerPlayer.name)} 結牌勝出！`;
    el.roundOverSub.textContent = en
      ? `Winning Play: [${localizeComboLabel(sum.winningComboLabel)}] · ${localizeCloseReason(sum.closeReason)} · Banker ×${sum.bankerMult}`
      : `結牌牌型：【${sum.winningComboLabel}】· ${sum.closeReason} · 本局莊家倍數 ×${sum.bankerMult}`;

    el.roundScoreTbody.innerHTML = sum.breakdown
      .map((row) => {
        const p = sum.players[row.seat];
        const pName = localizePlayerName(p.name);
        const isW = row.seat === sum.winnerSeat;
        const isB = row.seat === sum.bankerSeat;
        const deltaStr = row.delta > 0 ? `+${row.delta}` : `${row.delta}`;
        const deltaCls = row.delta > 0 ? 'delta-pos' : row.delta < 0 ? 'delta-neg' : '';
        const prevTot = p.totalScore - row.delta;
        const totStr = p.totalScore > 0 ? `+${p.totalScore}` : `${p.totalScore}`;
        const prevTotStr = prevTot > 0 ? `+${prevTot}` : `${prevTot}`;
        return `
          <tr class="${isW ? 'winner-row' : ''}">
            <td>${renderAvatarImg(p.avatar, 'md')} ${escapeHtml(pName)} ${isB ? `<span class="banker-chip">${en ? 'BNK' : '莊'}</span>` : ''}</td>
            <td><strong>${en ? `${row.tricks} Tricks` : `${row.tricks} 棟`}</strong></td>
            <td>${escapeHtml(localizeSettlementRole(row.role))}</td>
            <td class="${deltaCls}"><span ${animateRollup ? `data-rollup-from="0" data-rollup-target="${row.delta}"` : ''}>${animateRollup ? '0' : deltaStr}</span></td>
            <td><strong ${animateRollup ? `data-rollup-from="${prevTot}" data-rollup-target="${p.totalScore}"` : ''}>${animateRollup ? prevTotStr : totStr}</strong></td>
          </tr>
        `;
      })
      .join('');

    if (animateRollup) {
      animateRoundScoreRollup();
    }

    const nextBanker = sum.players[sum.nextBankerSeat];
    const nextBName = localizePlayerName(nextBanker.name);
    const nextMult = sum.nextBankerStreak + 2;
    el.nextBankerNotice.textContent = en
      ? (sum.bankerRetained
          ? `🔥 ${nextBName} keeps the Banker Streak! Round ${sum.roundNumber + 1} multiplier rises to ×${nextMult}!`
          : `🔄 New Banker! ${nextBName} becomes Banker for Round ${sum.roundNumber + 1} (×${nextMult})!`)
      : (sum.bankerRetained
          ? `🔥 ${nextBanker.name} 成功連莊！下一局（第 ${sum.roundNumber + 1} 局）莊家倍數升級至 ×${nextMult}！`
          : `🔄 過莊！下一局（第 ${sum.roundNumber + 1} 局）由 ${nextBanker.name} 做新莊家（×${nextMult}）！`);

    el.nextRoundBtn.textContent = en ? `🎲 Start Round ${sum.roundNumber + 1}` : `🎲 開始第 ${sum.roundNumber + 1} 局`;
    el.nextRoundBtn.hidden = !state.isHost;
    el.waitHostNextText.hidden = state.isHost;

    // Arcade Story Mode Victory / Defeat Progression Banner
    if (state.arcadeStage && el.arcadeResultBanner) {
      const st = getArcadeStage(state.arcadeStage);
      const won = sum.winnerSeat === state.mySeat;
      const myDelta = sum.breakdown.find((r) => r.seat === state.mySeat)?.delta ?? 0;
      const bossChar = localizeCharacter(getCharacter(st.bossId));
      const someoneSkunked = sum.breakdown.some((r) => r.seat !== state.mySeat && r.tricks === 0);
      const specialWin = sum.closeMult >= 2;
      let stars = 0;
      if (won) {
        stars = 1;
        if (myDelta >= 6) stars = 2;
        if (specialWin || someoneSkunked || myDelta >= 10) stars = 3;
        recordArcadeWin(st.stage, stars);
      }
      const starsStr = '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
      const line = won
        ? (en ? st.winEn : st.winZh)
        : (en ? st.loseEn : st.loseZh);

      el.arcadeResultBanner.hidden = false;
      el.arcadeResultBanner.className = `arcade-result-banner ${won ? 'is-win' : 'is-lose'}`;
      el.arcadeResultBanner.innerHTML = `
        <div class="arc-res-head">
          <span>${won
            ? (en ? `🏆 STAGE ${st.stage} CLEARED! ${starsStr}` : `🏆 第 ${st.stage} 關過關成功！ ${starsStr}`)
            : (en ? `⚔️ STAGE ${st.stage} — DEFEATED` : `⚔️ 第 ${st.stage} 關挑戰未成功`)}</span>
        </div>
        <div class="arc-res-quote">
          <img class="arc-dlg-avatar sm" src="${bossChar.img}" alt="${escapeHtml(bossChar.name)}">
          <span><b>${escapeHtml(bossChar.name)}:</b> ${escapeHtml(line)}</span>
        </div>
      `;

      if (won && st.stage < 8) {
        pendingArcadeNextStage = st.stage + 1;
        el.arcadeNextStageBtn.hidden = false;
        el.arcadeNextStageBtn.textContent = en ? `🥋 Challenge Stage ${st.stage + 1} →` : `🥋 挑戰第 ${st.stage + 1} 關 →`;
      } else {
        pendingArcadeNextStage = null;
        el.arcadeNextStageBtn.hidden = true;
      }
      el.arcadeMapBtn.hidden = false;
      el.arcadeMapBtn.textContent = en ? '🗺️ Arcade Map' : '🗺️ 返回關卡地圖';
      if (!won) {
        el.nextRoundBtn.textContent = en ? `🔄 Rematch Stage ${st.stage}` : `🔄 再戰第 ${st.stage} 關`;
      } else if (st.stage === 8) {
        el.nextRoundBtn.textContent = en ? '🏆 Play Final Again' : '🏆 再戰決賽場';
      }
    } else if (el.arcadeResultBanner) {
      el.arcadeResultBanner.hidden = true;
      if (el.arcadeNextStageBtn) el.arcadeNextStageBtn.hidden = true;
      if (el.arcadeMapBtn) el.arcadeMapBtn.hidden = true;
    }
    return;
  }

  el.roundOverOverlay.hidden = true;
}

/**
 * Highlights special combos in the player's own hand (至尊山雞 / 四大) with 1-click quick select!
 */
function renderSpecialHandBanner(state) {
  if (state.phase !== 'playing' || !state.myHand?.length) {
    el.specialHandBanner.hidden = true;
    el.specialHandBanner.innerHTML = '';
    return;
  }

  const all = getAllValidCombos(state.myHand);
  const specials = all.filter((c) => c.combo.isSupreme || c.combo.isQuartet);

  if (specials.length === 0) {
    el.specialHandBanner.hidden = true;
    el.specialHandBanner.innerHTML = '';
    return;
  }

  el.specialHandBanner.hidden = false;
  const en = isEn();
  el.specialHandBanner.innerHTML = specials
    .map((sp) => {
      const idsAttr = sp.tiles.map((t) => t.id).join(',');
      if (sp.combo.isSupreme) {
        return `<button type="button" class="special-combo-chip" data-combo-ids="${idsAttr}">${
          en ? '👑 You hold [Supreme Pair] (Big 6 + Rooster 3)! Tap to select (Unbeatable Lead)' : '👑 你手上有【至尊】(大頭六＋山雞)！撳呢度即揀（先出無敵）'
        }</button>`;
      }
      return `<button type="button" class="special-combo-chip" data-combo-ids="${idsAttr}">${
        en ? `🔥 You hold [${escapeHtml(localizeComboLabel(sp.combo))}] (Grand Quartet)! Tap to select` : `🔥 你手上有【${escapeHtml(sp.combo.label)}】(四大)！撳呢度即揀`
      }</button>`;
    })
    .join('');
}

function renderMyHand(state) {
  if (state.phase !== 'playing') {
    el.myHandContainer.innerHTML = '';
    return;
  }

  const en = isEn();
  const isMyTurn = state.turnSeat === state.mySeat && !state.trickResolving;
  const dealCls = isDealingRound ? 'dealing' : '';
  el.myHandContainer.innerHTML = state.myHand
    .map((tile, idx) => {
      const sel = selectedTileIds.has(tile.id);
      const shortTag = localizeTileName(tile);
      const suitLabel = tile.suit === 'civil' ? (en ? 'Civil' : '文子') : (en ? 'Military' : '武子');
      return `
        <button
          type="button"
          class="hand-tile-btn ${sel ? 'selected' : ''} ${dealCls}"
          style="--deal-idx:${idx}"
          data-tile-id="${tile.id}"
          aria-pressed="${sel}"
          aria-label="${escapeHtml(localizeTileFullName(tile))} (${suitLabel})"
          ${!isMyTurn ? 'data-wait="1"' : ''}
        >
          ${renderDominoSvg(tile)}
          <span class="tile-name-pill ${tile.suit}">${escapeHtml(shortTag)}</span>
        </button>
      `;
    })
    .join('');
}

function renderActionBar(state) {
  if (state.phase !== 'playing') {
    el.actionBar.hidden = true;
    return;
  }
  el.actionBar.hidden = false;

  const en = isEn();
  const isMyTurn = state.turnSeat === state.mySeat && !state.trickResolving;
  const isLead = state.trickPlays.length === 0;
  const ids = [...selectedTileIds];
  const selectedTiles = state.myHand.filter((t) => selectedTileIds.has(t.id));
  const myTricksWon = state.seats[state.mySeat]?.tricksWon ?? 0;
  const isFinalTrick = !isLead && state.myHand.length === state.requiredCount;

  el.discardFaceDownBtn.hidden = isLead;
  el.hintComboBtn.disabled = !isMyTurn;
  el.clearSelectionBtn.disabled = ids.length === 0;
  el.playFaceUpBtn.classList.remove('btn-ready-pulse');
  el.discardFaceDownBtn.classList.remove('btn-discard-ready');

  if (!isMyTurn) {
    const turnName = localizePlayerName(state.seats[state.turnSeat]?.name || (en ? 'opponent' : '其他玩家'));
    el.playFaceUpBtn.textContent = isLead ? t('playFaceUpLead') : t('playFaceUpBeat');
    if (!isLead) el.discardFaceDownBtn.textContent = en ? `Fold ${state.requiredCount}` : `暗墊 ${state.requiredCount} 隻`;
    el.selectionPreview.textContent = state.trickResolving
      ? (en ? 'Settling this trick...' : '結算呢棟牌緊...')
      : (en ? `Waiting for ${turnName}... (you can pre-select tiles)` : `等待 ${turnName} 出牌...（可先預揀手牌）`);
    el.playFaceUpBtn.disabled = true;
    el.discardFaceDownBtn.disabled = true;
    return;
  }

  if (isLead) {
    el.playFaceUpBtn.textContent = t('playFaceUpLead');
    if (ids.length === 0) {
      el.selectionPreview.textContent = en
        ? 'Your lead! Pick 1–4 tiles forming any valid Tien Gow combo.'
        : '輪到你先出（領牌）！揀 1～4 隻合法天九牌型打出';
      el.playFaceUpBtn.disabled = true;
      return;
    }
    const check = validateMove({
      hand: state.myHand,
      tileIds: ids,
      isLead: true,
      currentWinningCombo: null,
      requiredCount: 0,
      wantFaceUp: true,
      isFinalTrick: false,
      playerTricksWon: myTricksWon,
    });
    if (check.ok) {
      const extra = check.combo.isSupreme
        ? (en ? ' 👑 Unbeatable Lead!' : ' 👑 山雞先出無敵！')
        : check.combo.isQuartet
          ? (en ? ' 🔥 Grand Quartet!' : ' 🔥 賀四大！')
          : '';
      el.selectionPreview.textContent = en
        ? `✅ Valid Combo: [${localizeComboLabel(check.combo)}]${extra}`
        : `✅ 合法牌型：【${check.combo.label}】${extra}`;
      el.playFaceUpBtn.disabled = false;
      el.playFaceUpBtn.classList.add('btn-ready-pulse');
    } else {
      el.selectionPreview.textContent = `⚠️ ${localizeValidationError(check.error)}`;
      el.playFaceUpBtn.disabled = true;
    }
  } else {
    el.playFaceUpBtn.textContent = t('playFaceUpBeat');
    el.discardFaceDownBtn.textContent = en ? `Fold ${state.requiredCount}` : `暗墊 ${state.requiredCount} 隻`;

    const possibleBeats = getBeatingCombos(state.myHand, state.currentWinningCombo, {
      isFinalTrick,
      playerTricksWon: myTricksWon,
    });

    if (ids.length !== state.requiredCount) {
      const winLbl = localizeComboLabel(state.currentWinningCombo);
      if (isFinalTrick && myTricksWon === 0 && state.requiredCount === 1) {
        el.selectionPreview.textContent = en
          ? '⚠️ 0-Trick Final Rule: cannot win 1-tile final trick — select 1 tile and Fold.'
          : '⚠️ 尾巡 0 棟規矩：不可單支結牌，請揀 1 隻按「暗墊」';
      } else if (possibleBeats.length === 0) {
        el.selectionPreview.textContent = en
          ? `Can't beat [${winLbl}] → select ${state.requiredCount} to Fold (${ids.length}/${state.requiredCount})`
          : `冇牌大過【${state.currentWinningCombo?.label}】→ 揀 ${state.requiredCount} 隻按「暗墊」(已揀 ${ids.length})`;
      } else {
        el.selectionPreview.textContent = en
          ? `Select exactly ${state.requiredCount} tile${state.requiredCount > 1 ? 's' : ''} (${ids.length}/${state.requiredCount})`
          : `請揀選剛好 ${state.requiredCount} 隻牌（已揀 ${ids.length} 隻）`;
      }
      el.playFaceUpBtn.disabled = true;
      el.discardFaceDownBtn.disabled = true;
      return;
    }

    el.discardFaceDownBtn.disabled = false;

    const beatCheck = validateMove({
      hand: state.myHand,
      tileIds: ids,
      isLead: false,
      currentWinningCombo: state.currentWinningCombo,
      requiredCount: state.requiredCount,
      wantFaceUp: true,
      isFinalTrick,
      playerTricksWon: myTricksWon,
    });

    if (beatCheck.ok) {
      el.selectionPreview.textContent = en
        ? `✅ [${localizeComboLabel(beatCheck.combo)}] beats [${localizeComboLabel(state.currentWinningCombo)}]! Click "Beat It!" or Fold`
        : `✅ 【${beatCheck.combo.label}】大過【${state.currentWinningCombo?.label}】！按「打！」或「暗墊」`;
      el.playFaceUpBtn.disabled = false;
      el.playFaceUpBtn.classList.add('btn-ready-pulse');
    } else {
      const previewCombo = classifyCombo(selectedTiles);
      const comboPrefix = previewCombo
        ? (en ? `[${localizeComboLabel(previewCombo)}] ` : `【${previewCombo.label}】`)
        : '';
      el.selectionPreview.textContent = `${comboPrefix}${localizeValidationError(beatCheck.error)}`;
      el.playFaceUpBtn.disabled = true;
      el.discardFaceDownBtn.classList.add('btn-discard-ready');
    }
  }
}

// ---------- Chat & Floating Bubbles ----------
function appendChatEntry(entry) {
  if (!entry) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${entry.kind || 'chat'}`;

  if (entry.kind === 'system') {
    div.textContent = localizeSystemChat(entry.text);
  } else if (entry.kind === 'emote') {
    div.innerHTML = `<span class="chat-author">${renderAvatarImg(entry.avatar, 'sm')} ${escapeHtml(localizePlayerName(entry.name))}:</span> ${escapeHtml(entry.emoji || '')} ${escapeHtml(entry.text || '')}`;
  } else {
    div.innerHTML = `<span class="chat-author">${renderAvatarImg(entry.avatar, 'sm')} ${escapeHtml(localizePlayerName(entry.name))}:</span> ${escapeHtml(entry.text)}`;
  }

  el.chatMessages.appendChild(div);
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
}

function showSeatBubble(seat, text) {
  if (activeBubbles.has(seat)) {
    clearTimeout(activeBubbles.get(seat).timer);
  }
  const timer = setTimeout(() => {
    activeBubbles.delete(seat);
    if (roomState) renderSeats(roomState);
  }, 3600);

  activeBubbles.set(seat, { text, timer });
  if (roomState) renderSeats(roomState);
}

function copyInviteLink() {
  if (!roomState) return;
  const url = `${location.origin}/?room=${roomState.code}`;
  navigator.clipboard?.writeText(url).then(
    () => {
      showToast(isEn()
        ? `Invite link copied (Room ${roomState.code})! Share it with friends to join.`
        : `已複製邀請連結（房號 ${roomState.code}）！直接貼去群組即可邀請朋友`);
      announce(isEn() ? 'Invite link copied' : '已複製邀請連結');
    },
    () => {
      showToast(isEn() ? `Invite link: ${url}` : `邀請連結：${url}`);
    }
  );
}

// ---------- Event Listeners ----------
el.toggleCheatSheetBtn.addEventListener('click', toggleCheatSheet);
el.sidebarRefBtn.addEventListener('click', () => {
  setMobileChatOpen(false);
  openCheatSheet();
});
el.mobileChatToggleBtn.addEventListener('click', () => setMobileChatOpen(!mobileChatOpen));
el.closeMobileChatBtn.addEventListener('click', () => setMobileChatOpen(false));
el.mobileChatBackdrop.addEventListener('click', () => setMobileChatOpen(false));

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'h' || e.key === 'H' || e.key === '?') {
    e.preventDefault();
    toggleCheatSheet();
    return;
  }

  // Street Fighter Arcade Arrow-Key Character Selection across the Single-Row 8-Fighter Roster
  const inLobby =
    !el.lobbyView.hidden &&
    !el.cheatSheetDialog?.open &&
    !el.settingsDialog?.open &&
    !el.joinPrivateDialog?.open &&
    !el.tutorialDialog?.open;
  if (!inLobby) return;
  const moveMap = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
  if (e.key in moveMap) {
    e.preventDefault();
    const curIdx = Math.max(0, HK_CHARACTERS.findIndex((c) => c.id === myAvatar));
    const nextIdx = (curIdx + moveMap[e.key] + HK_CHARACTERS.length) % HK_CHARACTERS.length;
    myAvatar = HK_CHARACTERS[nextIdx].id;
    renderCharacterPicker();
    saveProfile();
    sound.ensureCtx(true);
    sound.playDealTick(nextIdx);
    sound.playVoice('select', myAvatar);
    sendWs({ type: 'set_profile', name: myName, avatar: myAvatar });
  }
});

el.downloadChartBtn.addEventListener('click', () => {
  const svg = buildDownloadableChartSvg();
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hk-tiengow-cheatsheet.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

el.toggleTileNamesBtn?.addEventListener('click', () => {
  showTileNames = !showTileNames;
  document.body.classList.toggle('hide-tile-names', !showTileNames);
  el.toggleTileNamesBtn.setAttribute('aria-pressed', String(showTileNames));
  el.toggleTileNamesBtn.textContent = showTileNames ? t('onLabel') : t('offLabel');
});

// Language Switcher inside Settings (繁體中文 / English with Cantonese VO + English Subtitles)
function applyLanguageToStaticDom() {
  const en = isEn();
  document.documentElement.lang = en ? 'en' : 'zh-HK';
  document.title = t('pageTitle');
  if (!en) hideVoiceSubtitle();

  const setText = (sel, val) => {
    const node = document.querySelector(sel);
    if (node) node.textContent = val;
  };
  const setHtml = (sel, val) => {
    const node = document.querySelector(sel);
    if (node) node.innerHTML = val;
  };

  // Topbar & HUD
  setText('.hud-code > span', t('roomCodeLbl'));
  setText('#copyInviteBtn .btn-lbl-long', t('copyLinkLong'));
  setText('#copyInviteBtn .btn-lbl-short', t('copyLinkShort'));
  setText('#toggleCheatSheetBtn .btn-lbl-long', t('cheatSheetLong'));
  setText('#toggleCheatSheetBtn .btn-lbl-short', t('cheatSheetShort'));
  setText('#openSettingsBtn .btn-lbl-long', t('settingsLong'));
  setText('#leaveRoomBtn .btn-lbl-long', t('leaveRoomLong'));
  setText('#leaveRoomBtn .btn-lbl-short', t('leaveRoomShort'));
  if (el.mobileChatToggleBtn) {
    const badgeHtml = el.mobileUnreadBadge ? el.mobileUnreadBadge.outerHTML : '';
    el.mobileChatToggleBtn.innerHTML = `💬 ${t('chatMobile')} ${badgeHtml}`;
    el.mobileUnreadBadge = document.getElementById('mobileUnreadBadge');
  }

  // Lobby Street Fighter Header & Buttons
  setText('.sf-main-title', t('sfMainTitle'));
  setText('#openArcadeBtn .btn-lbl-long', t('arcadeLong'));
  setText('#openArcadeBtn .btn-lbl-short', t('arcadeShort'));
  setText('#openSkinsBtn .btn-lbl-long', t('skinsLong'));
  setText('#openSkinsBtn .btn-lbl-short', t('skinsShort'));
  setText('#openTutorialBtn .btn-lbl-long', t('tutorialLong'));
  setText('#openTutorialBtn .btn-lbl-short', t('tutorialShort'));
  setText('.sf-name-label', t('playerNameLabel'));
  if (el.playerNameInput) el.playerNameInput.placeholder = t('playerNamePlaceholder');
  setText('#avatarPickerLabel', t('rosterTitle'));
  setText('.sf-roster-hint', t('rosterHint'));
  setHtml('#startSoloBtn .sf-btn-label', t('soloBtnLabel'));
  setText('#startSoloBtn .sf-btn-sub', t('soloBtnSub'));
  setText('#quickMatchBtn .sf-btn-label', t('quickBtnLabel'));
  setText('#quickMatchBtn .sf-btn-sub', t('quickBtnSub'));
  setText('.sf-private-head .sf-btn-badge', t('privateBadge'));
  setText('.sf-private-head .sf-private-sub', t('privateSub'));
  setText('#createRoomBtn .sf-sub-text', t('createPrivateBtn'));
  setText('#openJoinPrivateBtn .sf-sub-text', t('joinPrivateBtn'));
  setText('.sf-open-tables-head h2', t('openTablesHeading'));
  setText('.sf-open-tables-head .muted-text', t('openTablesSub'));
  setText('.felt-watermark .wm-sub', t('wmSub'));

  // Waiting & Round Over Static Labels
  setText('.waiting-code-box > span', t('waitingCodeLabel'));
  setText('#waitingCopyBtn', t('waitingCopyBtn'));
  setText('.waiting-timer-lbl', t('waitingTimerLbl'));
  setText('#startMatchBtn', t('startMatchBtn'));
  setText('#waitHostNextText', t('waitHostNext'));
  const ths = document.querySelectorAll('.score-table thead th');
  if (ths.length >= 5) {
    ths[0].textContent = t('thPlayer');
    ths[1].textContent = t('thTricks');
    ths[2].textContent = t('thStatus');
    ths[3].textContent = t('thRoundScore');
    ths[4].textContent = t('thTotalScore');
  }

  // Action Bar
  setText('#playFaceUpBtn', t('playFaceUpLead'));
  setText('#hintComboBtn', t('hintBtn'));
  setText('#clearSelectionBtn', t('clearBtn'));

  // Chat Sidebar & Emotes
  setText('.sidebar-header h2', t('sidebarHeading'));
  setText('#sidebarRefBtn', t('sidebarCheatSheet'));
  setText('#closeMobileChatBtn', t('closeMobileChat'));
  if (el.chatInput) el.chatInput.placeholder = t('chatPlaceholder');
  setText('#chatForm button[type="submit"]', t('chatSend'));

  const emoteRow = document.querySelector('.emote-row');
  if (emoteRow) {
    emoteRow.innerHTML = EMOTE_ITEMS.map(
      (it) => `<button type="button" class="emote-btn" data-emoji="${it.emoji}" data-text="${escapeHtml(en ? it.en : it.zh)}" title="${escapeHtml(en ? it.en : it.zh)}">${it.emoji}</button>`
    ).join('');
  }
  const phraseRow = document.querySelector('.phrase-row');
  if (phraseRow) {
    phraseRow.innerHTML = PHRASE_ITEMS.map(
      (it) => `<button type="button" class="phrase-btn" data-emoji="${it.emoji}" data-text="${escapeHtml(en ? it.enText : it.zhText)}">${escapeHtml(en ? it.enLabel : it.zhLabel)}</button>`
    ).join('');
  }

  // Cheat Sheet Dialog
  setText('#cheatSheetTitle', t('csTitle'));
  setText('.cs-dialog-sub', t('csSub'));
  setText('#downloadChartBtn', t('csDownload'));
  if (el.cheatSheetBody) el.cheatSheetBody.innerHTML = renderDockedCheatSheetHtml();

  // Settings Dialog
  setText('#settingsDialogTitle', t('settingsTitle'));
  setText('#settingsDialog .audio-dialog-sub', t('settingsSub'));
  setText('#settingsLangLabel', t('langLabel'));
  setText('#settingsLangHint', t('langHint'));
  setText('label[for="bgmVolSlider"]', t('bgmLabel'));
  setText('label[for="sfxVolSlider"]', t('sfxLabel'));
  setText('label[for="voiceVolSlider"]', t('voiceLabel'));
  const timerLblEl = el.settingsTimerBadge?.previousElementSibling;
  if (timerLblEl) timerLblEl.textContent = t('timerLabel');
  const tileNamesLblEl = el.toggleTileNamesBtn?.previousElementSibling;
  if (tileNamesLblEl) tileNamesLblEl.textContent = t('tileNamesLabel');
  setText('#settingsSkinsBtn', t('settingsSkinsBtn'));
  setText('#testBeatVoiceBtn', t('testBeatBtn'));
  setText('#testCutInBtn', t('testCutInBtn'));
  setText('#settingsTutorialBtn', t('settingsTutBtn'));
  setText('#testClackBtn', t('testClackBtn'));

  // Sync Language Pills active state
  if (el.settingsLangPills) {
    const cur = getLang();
    el.settingsLangPills.querySelectorAll('.lang-opt-btn').forEach((btn) => {
      const act = btn.dataset.lang === cur;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    });
  }

  // Join Private Dialog & Tutorial Dialog Headers
  setText('#joinPrivateTitle', t('joinTitle'));
  setText('#joinPrivateDialog .audio-dialog-sub', t('joinSub'));
  setText('label[for="joinCodeInput"]', t('joinCodeLabel'));
  if (el.joinCodeInput) el.joinCodeInput.placeholder = t('joinCodePlaceholder');
  setText('#joinCodeForm button[type="submit"]', t('joinSubmitBtn'));
  setText('#tutorialDialogTitle', t('tutTitle'));
  setText('#tutorialDialog .audio-dialog-sub', t('tutSub'));
  setText('#skinsDialogTitle', t('skinsDialogTitle'));
  setText('#skinsDialog .audio-dialog-sub', t('skinsDialogSub'));
  setText('#arcadeDialogTitle', t('arcadeDialogTitle'));
  setText('#arcadeDialog .audio-dialog-sub', t('arcadeDialogSub'));

  // Re-render dynamic views live
  renderCharacterPicker();
  renderLobby(lastLobbyRooms);
  syncAudioButtons();
  tutorial.refresh?.();
  skinsWardrobe.refresh?.();
  arcadeUi.refresh?.();
  if (roomState) {
    if (roomState.phase === 'waiting') {
      el.hudRoundInfo.textContent = en ? `${roomState.title} · Waiting` : `${roomState.title} · 等待開局`;
    } else {
      const banker = roomState.seats[roomState.bankerSeat];
      const bankerName = localizePlayerName(banker?.name || '');
      if (en) {
        const streakTxt = roomState.bankerStreak === 0 ? `1st Banker ×${roomState.bankerMult}` : `Streak ${roomState.bankerStreak} · ×${roomState.bankerMult}`;
        el.hudRoundInfo.textContent = `Round ${roomState.roundNumber} · Banker: ${bankerName} (${streakTxt})`;
      } else {
        const streakTxt = roomState.bankerStreak === 0 ? `初莊 ×${roomState.bankerMult}` : `連莊 ${roomState.bankerStreak} · ×${roomState.bankerMult}`;
        el.hudRoundInfo.textContent = `第 ${roomState.roundNumber} 局 · 莊家：${banker?.name || ''} (${streakTxt})`;
      }
    }
    renderSeats(roomState);
    renderTrickBoard(roomState, null);
    renderOverlays(roomState, false);
    renderSpecialHandBanner(roomState);
    renderMyHand(roomState);
    renderActionBar(roomState);
  }
}

onLangChange(() => applyLanguageToStaticDom());

el.settingsLangPills?.addEventListener('click', (e) => {
  const btn = e.target.closest('.lang-opt-btn');
  if (!btn) return;
  const targetLang = btn.dataset.lang === 'en' ? 'en' : 'zh';
  setLang(targetLang);
  sound.ensureCtx(true);
  sound.playDealTick(targetLang === 'en' ? 4 : 2);
});

el.openSettingsBtn?.addEventListener('click', () => {
  sound.ensureCtx(true);
  syncAudioButtons();
  if (el.settingsDialog && !el.settingsDialog.open) {
    el.settingsDialog.showModal();
  }
});

function handleTimerSelect(sec) {
  preferredTurnSec = sec;
  try { localStorage.setItem('tg_turn_sec', String(sec)); } catch {}
  if (roomState && roomState.isHost) {
    sendWs({ type: 'set_turn_timer', seconds: sec });
  }
  syncTimerControls();
}

el.settingsTimerPills?.addEventListener('click', (e) => {
  const btn = e.target.closest('.timer-opt-btn');
  if (!btn) return;
  handleTimerSelect(Number(btn.dataset.sec));
});

el.waitingTimerPills?.addEventListener('click', (e) => {
  const btn = e.target.closest('.timer-opt-btn');
  if (!btn) return;
  handleTimerSelect(Number(btn.dataset.sec));
});

el.toggleMasterMuteBtn?.addEventListener('click', () => {
  sound.ensureCtx(true);
  const allMuted = !sound.bgmEnabled && !sound.sfxEnabled && !sound.voiceEnabled;
  const target = allMuted;
  sound.setBgmEnabled(target);
  sound.setSfxEnabled(target);
  sound.setVoiceEnabled(target);
  syncAudioButtons();
});

el.mixerBgmToggle?.addEventListener('click', () => {
  sound.setBgmEnabled(!sound.bgmEnabled);
  syncAudioButtons();
});
el.mixerSfxToggle?.addEventListener('click', () => {
  sound.setSfxEnabled(!sound.sfxEnabled);
  syncAudioButtons();
});
el.mixerVoiceToggle?.addEventListener('click', () => {
  sound.setVoiceEnabled(!sound.voiceEnabled);
  syncAudioButtons();
});

el.bgmVolSlider?.addEventListener('input', (e) => {
  sound.setBgmVolume(Number(e.target.value) / 100);
});
el.sfxVolSlider?.addEventListener('input', (e) => {
  sound.setSfxVolume(Number(e.target.value) / 100);
});
el.voiceVolSlider?.addEventListener('input', (e) => {
  sound.setVoiceVolume(Number(e.target.value) / 100);
});

el.testBeatVoiceBtn?.addEventListener('click', () => {
  sound.ensureCtx(true);
  sound.playVoice('beat', myAvatar);
});
el.testCutInBtn?.addEventListener('click', () => {
  sound.ensureCtx(true);
  sound.playFanfare();
  sound.playVoice('supreme', myAvatar);
  triggerSuperCutIn({
    kind: 'supreme',
    charId: myAvatar,
    actorName: myName,
    comboLabel: '至尊 (大頭六+山雞)',
    tiles: [],
  });
});
el.settingsSkinsBtn?.addEventListener('click', () => {
  if (el.settingsDialog?.open) el.settingsDialog.close();
  skinsWardrobe.open('table');
});
el.openArcadeBtn?.addEventListener('click', () => {
  arcadeUi.open(null);
});
el.arcadeNextStageBtn?.addEventListener('click', () => {
  if (pendingArcadeNextStage) {
    arcadeUi.openStageVs(pendingArcadeNextStage);
  }
});
el.arcadeMapBtn?.addEventListener('click', () => {
  arcadeUi.open(null);
});
el.openSkinsBtn?.addEventListener('click', () => {
  skinsWardrobe.open('table');
});
el.settingsTutorialBtn?.addEventListener('click', () => {
  if (el.settingsDialog?.open) el.settingsDialog.close();
  tutorial.open();
});
el.openTutorialBtn?.addEventListener('click', () => {
  tutorial.open();
});
el.testClackBtn?.addEventListener('click', () => {
  sound.ensureCtx(true);
  sound.playTileClack();
});

el.copyInviteBtn.addEventListener('click', copyInviteLink);
el.waitingCopyBtn.addEventListener('click', copyInviteLink);

el.leaveRoomBtn.addEventListener('click', () => {
  sendWs({ type: 'leave_room' });
});

el.avatarPicker.addEventListener('click', (e) => {
  const btn = e.target.closest('.sf-roster-tile');
  if (!btn) return;
  const idx = Number(btn.dataset.idx || 0);
  myAvatar = btn.dataset.avatar;
  renderCharacterPicker();
  saveProfile();
  sound.ensureCtx(true);
  sound.playDealTick(idx);
  sound.playVoice('select', myAvatar);
  sendWs({ type: 'set_profile', name: myName, avatar: myAvatar });
});

el.playerNameInput.addEventListener('change', () => {
  saveProfile();
  sendWs({ type: 'set_profile', name: myName, avatar: myAvatar });
});

// Button 1: 即時開枱 (vs 電腦)
el.startSoloBtn.addEventListener('click', () => {
  saveProfile();
  sound.ensureCtx(true);
  sound.playTileClack();
  sendWs({
    type: 'create_room',
    name: myName,
    avatar: myAvatar,
    title: `${myName} 冰室練牌枱`,
    isSolo: true,
    turnTimeoutSec: preferredTurnSec,
  });
});

// Button 2: 快速找尋玩家
el.quickMatchBtn.addEventListener('click', () => {
  saveProfile();
  sound.ensureCtx(true);
  sound.playTileClack();
  sendWs({
    type: 'quick_match',
    name: myName,
    avatar: myAvatar,
    turnTimeoutSec: preferredTurnSec,
  });
});

// Button 3.1: 開私家枱 (Private invite-only room)
el.createRoomBtn.addEventListener('click', () => {
  saveProfile();
  sound.ensureCtx(true);
  sound.playTileClack();
  sendWs({
    type: 'create_room',
    name: myName,
    avatar: myAvatar,
    title: `${myName}嘅私家枱`,
    isSolo: false,
    isPrivate: true,
    turnTimeoutSec: preferredTurnSec,
  });
});

// Button 3.2: 加入私家枱 (Opens private room code dialog)
el.openJoinPrivateBtn?.addEventListener('click', () => {
  if (el.joinPrivateDialog && !el.joinPrivateDialog.open) {
    el.joinCodeInput.value = '';
    el.joinPrivateDialog.showModal();
    requestAnimationFrame(() => el.joinCodeInput.focus());
  }
});

el.joinCodeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  saveProfile();
  const code = el.joinCodeInput.value.trim().toUpperCase();
  if (!code) return;
  if (el.joinPrivateDialog?.open) el.joinPrivateDialog.close();
  sound.playTileClack();
  sendWs({ type: 'join_room', code, name: myName, avatar: myAvatar });
});

el.lobbyRoomsList.addEventListener('click', (e) => {
  const btn = e.target.closest('.join-lobby-btn');
  if (!btn) return;
  saveProfile();
  sendWs({ type: 'join_room', code: btn.dataset.code, name: myName, avatar: myAvatar });
});

el.startMatchBtn.addEventListener('click', () => {
  sendWs({ type: 'start_match' });
});

el.nextRoundBtn.addEventListener('click', () => {
  sendWs({ type: 'next_round' });
});

// 1-click special combo select (至尊山雞 / 四大)
el.specialHandBanner.addEventListener('click', (e) => {
  const btn = e.target.closest('.special-combo-chip');
  if (!btn || !roomState) return;
  const ids = btn.dataset.comboIds.split(',').map(Number).filter((n) => !Number.isNaN(n));
  selectedTileIds = new Set(ids);
  renderMyHand(roomState);
  renderActionBar(roomState);
});

el.myHandContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('.hand-tile-btn');
  if (!btn || !roomState) return;
  const id = Number(btn.dataset.tileId);
  const isFollowingSingle =
    roomState.phase === 'playing' &&
    roomState.trickPlays.length > 0 &&
    roomState.requiredCount === 1;

  if (selectedTileIds.has(id)) {
    selectedTileIds.delete(id);
  } else if (isFollowingSingle) {
    // Smart 1-tap selection when following a 1-tile trick: replace previous pick cleanly!
    selectedTileIds = new Set([id]);
  } else {
    if (selectedTileIds.size >= 4) {
      showToast('每次最多只可以揀 4 隻牌。');
      return;
    }
    selectedTileIds.add(id);
  }
  renderMyHand(roomState);
  renderActionBar(roomState);
});

el.clearSelectionBtn.addEventListener('click', () => {
  selectedTileIds.clear();
  if (roomState) {
    renderMyHand(roomState);
    renderActionBar(roomState);
  }
});

el.hintComboBtn.addEventListener('click', () => {
  if (!roomState || roomState.phase !== 'playing') return;
  const isLead = roomState.trickPlays.length === 0;
  const myTricksWon = roomState.seats[roomState.mySeat]?.tricksWon ?? 0;

  let options = [];
  if (isLead) {
    options = getAllValidCombos(roomState.myHand).sort((a, b) => {
      if (b.combo.count !== a.combo.count) return b.combo.count - a.combo.count;
      return b.combo.rank - a.combo.rank;
    });
  } else {
    const isFinalTrick = roomState.myHand.length === roomState.requiredCount;
    options = getBeatingCombos(roomState.myHand, roomState.currentWinningCombo, {
      isFinalTrick,
      playerTricksWon: myTricksWon,
    }).sort((a, b) => a.combo.rank - b.combo.rank);
  }

  if (options.length === 0) {
    const sorted = [...roomState.myHand].sort((a, b) => a.rank - b.rank);
    selectedTileIds = new Set(sorted.slice(0, roomState.requiredCount).map((t) => t.id));
    renderMyHand(roomState);
    renderActionBar(roomState);
    showToast(isEn()
      ? 'No beating combo available — auto-selected your weakest tiles to Fold Face-Down!'
      : '手牌冇得打大，已自動幫你揀咗最細嘅牌，可以按「暗墊 (躝牌)」！');
    return;
  }

  const pick = options[hintCycleIdx % options.length];
  hintCycleIdx++;
  selectedTileIds = new Set(pick.tiles.map((t) => t.id));
  renderMyHand(roomState);
  renderActionBar(roomState);
});

el.playFaceUpBtn.addEventListener('click', () => {
  if (!roomState) return;
  const sent = sendWs({ type: 'play_tiles', tileIds: [...selectedTileIds], wantFaceUp: true });
  if (!sent) {
    showToast('⚠️ 連線重連中，請等 1 秒再按「打出牌」！');
    connect();
  }
});

el.discardFaceDownBtn.addEventListener('click', () => {
  if (!roomState) return;
  const sent = sendWs({ type: 'play_tiles', tileIds: [...selectedTileIds], wantFaceUp: false });
  if (!sent) {
    showToast('⚠️ 連線重連中，請等 1 秒再按「暗墊」！');
    connect();
  }
});

el.chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = el.chatInput.value.trim();
  if (!text) return;
  sendWs({ type: 'chat', text });
  el.chatInput.value = '';
});

document.querySelector('.emote-panel').addEventListener('click', (e) => {
  const btn = e.target.closest('.emote-btn, .phrase-btn');
  if (!btn) return;
  sendWs({
    type: 'emote',
    emoji: btn.dataset.emoji || '',
    text: btn.dataset.text || '',
  });
});

// Boot!
applyLanguageToStaticDom();
connect();
