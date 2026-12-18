import {
  classifyCombo,
  validateMove,
  getAllValidCombos,
  getBeatingCombos,
} from '../shared/tiengow-rules.js';
import { HK_CHARACTERS, getCharacter } from '../shared/characters.js';
import { renderDominoSvg, renderDominoBackSvg } from './domino-svg.js';
import {
  renderDockedCheatSheetHtml,
  buildDownloadableChartSvg,
} from './reference-chart.js';
import { initInteractiveTutorial } from './tutorial.js';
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
  settingsTutorialBtn: document.getElementById('settingsTutorialBtn'),
  testClackBtn: document.getElementById('testClackBtn'),
  openTutorialBtn: document.getElementById('openTutorialBtn'),
  tutorialDialog: document.getElementById('tutorialDialog'),
  tutorialBody: document.getElementById('tutorialBody'),
  superCutInLayer: document.getElementById('superCutInLayer'),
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
const activeBubbles = new Map(); // seat -> { text, timer }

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
  el.avatarPicker.innerHTML = HK_CHARACTERS.map((ch, idx) => {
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

  const sel = getCharacter(myAvatar);
  const stats = sel.stats || { power: 4, speed: 4, luck: 4 };
  if (el.sfSpotlightCard && sel.accent) {
    el.sfSpotlightCard.style.setProperty('--fighter-accent', sel.accent);
  }

  el.selectedCharPreview.innerHTML = `
    <div class="sf-portrait-stage">
      <span class="sf-p1-ribbon" aria-hidden="true">1P READY</span>
      <img class="sf-big-portrait" src="${sel.halfImg || sel.img}" alt="${escapeHtml(sel.name)} 半身立繪">
    </div>
    <div class="sf-fighter-info">
      <span class="sf-fighter-title-pill">${escapeHtml(sel.title)}</span>
      <h2 class="sf-fighter-name">${escapeHtml(sel.name)}</h2>
      <p class="sf-fighter-quote">「${escapeHtml(sel.tagline)}」</p>
      <div class="sf-stat-bars" aria-label="角色特色數值">
        <div class="sf-stat-row">
          <span class="sf-stat-lbl">牌力</span>
          <div class="sf-stat-pips">${renderStatPips(stats.power)}</div>
        </div>
        <div class="sf-stat-row">
          <span class="sf-stat-lbl">手速</span>
          <div class="sf-stat-pips">${renderStatPips(stats.speed)}</div>
        </div>
        <div class="sf-stat-row">
          <span class="sf-stat-lbl">運氣</span>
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

// ---------- Street Fighter Super Move Cut-In (至尊 / 賀四大 / 天九地八人七和五 / 雙天雙地) ----------
let superCutInTimer = null;
function triggerSuperCutIn({ kind = 'supreme', charId = myAvatar, actorName = myName, comboLabel = '', tiles = [] }) {
  if (!el.superCutInLayer) return;
  const ch = getCharacter(charId);

  let superTag = 'SUPER MOVE · 賀尊';
  let headline = '至尊無敵！';
  let durationMs = 1520;

  if (kind === 'quartet') {
    superTag = 'SUPER MOVE · 賀四大';
    headline = `${comboLabel ? `${comboLabel}！` : '賀四大！'}大殺三方！`;
    durationMs = 1520;
  } else if (kind === 'mixed') {
    superTag = 'SPECIAL COMBO · 文武配';
    headline = `${comboLabel || '天九'}！`;
    durationMs = 1140;
  } else if (kind === 'pair') {
    const isMilPair = comboLabel.includes('武九') || comboLabel.includes('武八') || comboLabel.includes('雙9') || comboLabel.includes('雙8');
    superTag = isMilPair ? 'POWER PAIR · 武子大對' : 'POWER PAIR · 文子大對';
    if (comboLabel === '雙天') headline = '雙天壓陣！';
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
          <span class="cutin-actor-name">${escapeHtml(actorName)} · ${escapeHtml(ch.title)}</span>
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

// Initialize 5-Stage Interactive Tutorial
const tutorial = initInteractiveTutorial({
  dialog: el.tutorialDialog,
  bodyEl: el.tutorialBody,
  getMyAvatar: () => myAvatar,
  onTriggerCutIn: triggerSuperCutIn,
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
    el.toggleMasterMuteBtn.textContent = allMuted ? '🔊 恢復聲音' : '🔇 全部靜音';
  }
  const bgmPct = Math.round(sound.bgmVolume * 100);
  const sfxPct = Math.round(sound.sfxVolume * 100);
  const voicePct = Math.round(sound.voiceVolume * 100);

  if (el.bgmVolSlider) el.bgmVolSlider.value = String(bgmPct);
  if (el.bgmVolVal) el.bgmVolVal.textContent = `${bgmPct}%`;
  if (el.mixerBgmToggle) {
    el.mixerBgmToggle.setAttribute('aria-pressed', String(sound.bgmEnabled));
    el.mixerBgmToggle.textContent = sound.bgmEnabled ? '開' : '關';
  }
  if (el.sfxVolSlider) el.sfxVolSlider.value = String(sfxPct);
  if (el.sfxVolVal) el.sfxVolVal.textContent = `${sfxPct}%`;
  if (el.mixerSfxToggle) {
    el.mixerSfxToggle.setAttribute('aria-pressed', String(sound.sfxEnabled));
    el.mixerSfxToggle.textContent = sound.sfxEnabled ? '開' : '關';
  }
  if (el.voiceVolSlider) el.voiceVolSlider.value = String(voicePct);
  if (el.voiceVolVal) el.voiceVolVal.textContent = `${voicePct}%`;
  if (el.mixerVoiceToggle) {
    el.mixerVoiceToggle.setAttribute('aria-pressed', String(sound.voiceEnabled));
    el.mixerVoiceToggle.textContent = sound.voiceEnabled ? '開' : '關';
  }
  syncTimerControls();
}

function formatTimerLabel(sec) {
  return sec === 0 ? '不限時' : `${sec} 秒`;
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
      const isAct = s === shownSec;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
  }
  if (el.settingsTimerHint) {
    if (roomState && !roomState.isHost) {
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
  const openRooms = rooms.filter((r) => r.phase === 'waiting');
  if (openRooms.length === 0) {
    el.lobbyRoomsList.innerHTML = `<div class="empty-lobby">暫時未有等待中嘅公開牌枱 — 按上方「快速找尋玩家」或「開私家枱」！</div>`;
    return;
  }

  el.lobbyRoomsList.innerHTML = openRooms
    .map((r) => {
      const names = r.players
        .map((p) => `${renderAvatarImg(p.avatar, 'sm')} ${escapeHtml(p.name)}`)
        .join('、');
      const full = r.humanCount >= 4;
      return `
        <div class="room-list-card">
          <div class="room-list-top">
            <span class="room-list-title">${escapeHtml(r.title)}</span>
            <span class="room-list-code">${escapeHtml(r.code)}</span>
          </div>
          <div class="room-list-meta">等待中 (${r.humanCount}/4 人)：${names}</div>
          <button type="button" class="btn btn-emerald btn-sm join-lobby-btn" data-code="${escapeHtml(r.code)}" ${full ? 'disabled' : ''}>
            ${full ? '已滿座' : '入枱對打'}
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

  let fxKind = 'lead';
  let stampText = '';

  if (!play.faceUp) {
    fxKind = 'discard';
    stampText = `💨 ${actorName} 暗墊 ${play.count} 隻`;
  } else if (play.combo?.isSupreme) {
    fxKind = 'supreme';
    stampText = `👑 ${actorName} 至尊山雞・先出無敵！`;
  } else if (play.combo?.isQuartet) {
    fxKind = 'quartet';
    stampText = `🔥 ${actorName} 賀四大！【${play.combo.label}】`;
  } else if (play.mode === 'beat') {
    fxKind = 'beat';
    stampText = `⚡ ${actorName} 打！【${play.combo?.label || ''}】`;
  } else {
    fxKind = 'lead';
    stampText = `🀄 ${actorName} 打出【${play.combo?.label || ''}】`;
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
    }
    if (state.trickResolving && !prevState?.trickResolving) {
      sound.playTrickWin();
      triggerTrickSweep(state);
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
    el.hudRoundInfo.textContent = `${state.title} · 等待開局`;
  } else {
    const banker = state.seats[state.bankerSeat];
    const streakTxt = state.bankerStreak === 0 ? `初莊 ×${state.bankerMult}` : `連莊 ${state.bankerStreak} · ×${state.bankerMult}`;
    el.hudRoundInfo.textContent = `第 ${state.roundNumber} 局 · 莊家：${banker?.name || ''} (${streakTxt})`;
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
          <div class="seat-name" style="color: var(--text-muted)">空位（可補電腦）</div>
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

    slot.innerHTML = `
      <div class="seat-card ${isTurn ? 'is-turn' : ''} ${isMe ? 'is-me' : ''}" data-seat="${s}">
        ${bubbleHtml}
        <div class="seat-header-line">
          ${avatarWrapHtml}
          <div class="seat-name-row">
            <span class="seat-name">${escapeHtml(seatObj.name)}${isMe ? ' (你)' : ''}</span>
            ${isBanker ? '<span class="banker-chip">莊</span>' : ''}
          </div>
        </div>
        <div class="seat-stats">
          <span class="stat-tricks">${seatObj.tricksWon} 棟</span>
          <span class="stat-score ${scoreCls}">總分 ${scoreStr}</span>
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

  if (state.phase !== 'playing') {
    el.trickStatusBanner.textContent = state.phase === 'waiting' ? '等待街坊齊腳開局' : `第 ${state.roundNumber} 局已結束`;
    el.bonusBanner.hidden = true;
    el.trickResultToast.hidden = true;
    return;
  }

  const turnPlayer = state.seats[state.turnSeat];
  const isMyTurn = state.turnSeat === state.mySeat && !state.trickResolving;
  if (state.trickResolving && state.lastTrickResult) {
    el.trickStatusBanner.textContent = `第 ${state.trickNumber} 巡結算中...`;
  } else if (state.trickPlays.length === 0) {
    el.trickStatusBanner.textContent = isMyTurn
      ? `第 ${state.trickNumber} 巡 · 輪到你先出（領牌）！`
      : `第 ${state.trickNumber} 巡 · 等待 ${turnPlayer?.name} 領出...`;
  } else {
    const winPlayer = state.seats[state.currentWinnerSeat];
    el.trickStatusBanner.textContent = isMyTurn
      ? `第 ${state.trickNumber} 巡 · 現時最大：${winPlayer?.name}【${state.currentWinningCombo?.label}】· 到你出 ${state.requiredCount} 隻！`
      : `第 ${state.trickNumber} 巡 · 現時最大：${winPlayer?.name}【${state.currentWinningCombo?.label}】· 等 ${turnPlayer?.name}`;
  }

  if (state.lastBonusEvent) {
    el.bonusBanner.textContent = `🎉 ${state.lastBonusEvent.actorName} ${state.lastBonusEvent.title} (+${state.lastBonusEvent.deltas[state.lastBonusEvent.actorSeat]} 分)`;
    el.bonusBanner.hidden = false;
  } else {
    el.bonusBanner.hidden = true;
  }

  if (state.trickResolving && state.lastTrickResult) {
    el.trickResultToast.textContent = `✨ ${state.lastTrickResult.winnerName} 贏得 +${state.lastTrickResult.tricksGained} 棟（${state.lastTrickResult.comboLabel}）`;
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
            <span class="tile-name-pill ${t.suit}">${escapeHtml(t.name)}</span>
          </div>
        `;
      })
      .join('');

    const ownDiscardNames = !play.faceUp && play.seat === state.mySeat
      ? play.tiles.filter((t) => !t.hidden && t.name).map((t) => t.name).join('+')
      : '';

    const tagHtml = play.faceUp
      ? `<span class="play-combo-tag">${isWin ? '👑 ' : ''}${escapeHtml(play.combo?.label || '')}</span>`
      : `<span class="play-combo-tag discard">已暗墊 ${play.count} 隻${ownDiscardNames ? ` (${escapeHtml(ownDiscardNames)})` : ''}</span>`;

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
  if (state.phase === 'waiting') {
    el.waitingOverlay.hidden = false;
    el.roundOverOverlay.hidden = true;
    el.waitingTitle.textContent = `${state.title} — 等待開局`;
    el.waitingRoomCode.textContent = state.code;
    el.waitingSeatsGrid.innerHTML = state.seats
      .map((s, idx) => {
        if (!s) {
          return `<div class="waiting-seat-pill empty">座位 ${idx + 1}：空位（開局自動補電腦）</div>`;
        }
        return `<div class="waiting-seat-pill">${renderAvatarImg(s.avatar, 'md')} <span>座位 ${idx + 1}：${escapeHtml(s.name)}</span></div>`;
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
    el.waitingHint.textContent = state.isHost
      ? '你可以等最多 4 位真人玩家入枱，或者隨時按下方掣補電腦開打！'
      : '已入座！等待枱主按「開始遊戲」開局，途中可以先喺右邊飲茶吹水！';
    return;
  }

  el.waitingOverlay.hidden = true;

  if (state.phase === 'round_over' && state.lastRoundSummary) {
    const sum = state.lastRoundSummary;
    el.roundOverOverlay.hidden = false;
    el.roundOverBadge.textContent = `第 ${sum.roundNumber} 局結算`;
    const winnerPlayer = sum.players[sum.winnerSeat];
    el.roundOverHeadline.innerHTML = `🏆 ${renderAvatarImg(winnerPlayer.avatar, 'md')} ${escapeHtml(winnerPlayer.name)} 結牌勝出！`;
    el.roundOverSub.textContent = `結牌牌型：【${sum.winningComboLabel}】· ${sum.closeReason} · 本局莊家倍數 ×${sum.bankerMult}`;

    el.roundScoreTbody.innerHTML = sum.breakdown
      .map((row) => {
        const p = sum.players[row.seat];
        const isW = row.seat === sum.winnerSeat;
        const isB = row.seat === sum.bankerSeat;
        const deltaStr = row.delta > 0 ? `+${row.delta}` : `${row.delta}`;
        const deltaCls = row.delta > 0 ? 'delta-pos' : row.delta < 0 ? 'delta-neg' : '';
        const prevTot = p.totalScore - row.delta;
        const totStr = p.totalScore > 0 ? `+${p.totalScore}` : `${p.totalScore}`;
        const prevTotStr = prevTot > 0 ? `+${prevTot}` : `${prevTot}`;
        return `
          <tr class="${isW ? 'winner-row' : ''}">
            <td>${renderAvatarImg(p.avatar, 'md')} ${escapeHtml(p.name)} ${isB ? '<span class="banker-chip">莊</span>' : ''}</td>
            <td><strong>${row.tricks} 棟</strong></td>
            <td>${escapeHtml(row.role)}</td>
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
    const nextMult = sum.nextBankerStreak + 2;
    el.nextBankerNotice.textContent = sum.bankerRetained
      ? `🔥 ${nextBanker.name} 成功連莊！下一局（第 ${sum.roundNumber + 1} 局）莊家倍數升級至 ×${nextMult}！`
      : `🔄 過莊！下一局（第 ${sum.roundNumber + 1} 局）由 ${nextBanker.name} 做新莊家（×${nextMult}）！`;

    el.nextRoundBtn.textContent = `🎲 開始第 ${sum.roundNumber + 1} 局`;
    el.nextRoundBtn.hidden = !state.isHost;
    el.waitHostNextText.hidden = state.isHost;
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
  el.specialHandBanner.innerHTML = specials
    .map((sp) => {
      const idsAttr = sp.tiles.map((t) => t.id).join(',');
      if (sp.combo.isSupreme) {
        return `<button type="button" class="special-combo-chip" data-combo-ids="${idsAttr}">👑 你手上有【至尊】(大頭六＋山雞)！撳呢度即揀（先出無敵）</button>`;
      }
      return `<button type="button" class="special-combo-chip" data-combo-ids="${idsAttr}">🔥 你手上有【${escapeHtml(sp.combo.label)}】(四大)！撳呢度即揀</button>`;
    })
    .join('');
}

function renderMyHand(state) {
  if (state.phase !== 'playing') {
    el.myHandContainer.innerHTML = '';
    return;
  }

  const isMyTurn = state.turnSeat === state.mySeat && !state.trickResolving;
  const dealCls = isDealingRound ? 'dealing' : '';
  el.myHandContainer.innerHTML = state.myHand
    .map((tile, idx) => {
      const sel = selectedTileIds.has(tile.id);
      const shortTag = tile.code === 'm6_24'
        ? '大頭六'
        : tile.code === 'm3_12'
          ? '山雞'
          : tile.name;
      return `
        <button
          type="button"
          class="hand-tile-btn ${sel ? 'selected' : ''} ${dealCls}"
          style="--deal-idx:${idx}"
          data-tile-id="${tile.id}"
          aria-pressed="${sel}"
          aria-label="${escapeHtml(tile.fullName)}（${tile.suit === 'civil' ? '文子' : '武子'}）"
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
    const turnName = state.seats[state.turnSeat]?.name || '其他玩家';
    el.selectionPreview.textContent = state.trickResolving
      ? '結算呢棟牌緊...'
      : `等待 ${turnName} 出牌...（可先預揀手牌）`;
    el.playFaceUpBtn.disabled = true;
    el.discardFaceDownBtn.disabled = true;
    return;
  }

  if (isLead) {
    el.playFaceUpBtn.textContent = '打出牌 (領出)';
    if (ids.length === 0) {
      el.selectionPreview.textContent = '輪到你先出（領牌）！揀 1～4 隻合法天九牌型打出';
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
        ? ' 👑 山雞先出無敵！'
        : check.combo.isQuartet
          ? ' 🔥 賀四大！'
          : '';
      el.selectionPreview.textContent = `✅ 合法牌型：【${check.combo.label}】${extra}`;
      el.playFaceUpBtn.disabled = false;
      el.playFaceUpBtn.classList.add('btn-ready-pulse');
    } else {
      el.selectionPreview.textContent = `⚠️ ${check.error}`;
      el.playFaceUpBtn.disabled = true;
    }
  } else {
    el.playFaceUpBtn.textContent = '打！';
    el.discardFaceDownBtn.textContent = `暗墊 ${state.requiredCount} 隻`;

    // Check upfront if player has ANY beating combo (helps avoid confusion!)
    const possibleBeats = getBeatingCombos(state.myHand, state.currentWinningCombo, {
      isFinalTrick,
      playerTricksWon: myTricksWon,
    });

    if (ids.length !== state.requiredCount) {
      if (isFinalTrick && myTricksWon === 0 && state.requiredCount === 1) {
        el.selectionPreview.textContent = '⚠️ 尾巡 0 棟規矩：不可單支結牌，請揀 1 隻按「暗墊」';
      } else if (possibleBeats.length === 0) {
        el.selectionPreview.textContent = `冇牌大過【${state.currentWinningCombo?.label}】→ 揀 ${state.requiredCount} 隻按「暗墊」(已揀 ${ids.length})`;
      } else {
        el.selectionPreview.textContent = `請揀選剛好 ${state.requiredCount} 隻牌（已揀 ${ids.length} 隻）`;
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
      el.selectionPreview.textContent = `✅ 【${beatCheck.combo.label}】大過【${state.currentWinningCombo?.label}】！按「打！」或「暗墊」`;
      el.playFaceUpBtn.disabled = false;
      el.playFaceUpBtn.classList.add('btn-ready-pulse');
    } else {
      const previewCombo = classifyCombo(selectedTiles);
      const comboPrefix = previewCombo ? `【${previewCombo.label}】` : '';
      el.selectionPreview.textContent = `${comboPrefix}${beatCheck.error}`;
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
    div.textContent = entry.text;
  } else if (entry.kind === 'emote') {
    div.innerHTML = `<span class="chat-author">${renderAvatarImg(entry.avatar, 'sm')} ${escapeHtml(entry.name)}:</span> ${escapeHtml(entry.emoji || '')} ${escapeHtml(entry.text || '')}`;
  } else {
    div.innerHTML = `<span class="chat-author">${renderAvatarImg(entry.avatar, 'sm')} ${escapeHtml(entry.name)}:</span> ${escapeHtml(entry.text)}`;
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
      showToast(`已複製邀請連結（房號 ${roomState.code}）！直接貼去直播聊天室即可`);
      announce('已複製邀請連結');
    },
    () => {
      showToast(`邀請連結：${url}`);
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
  el.toggleTileNamesBtn.textContent = showTileNames ? '開' : '關';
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
    showToast('手牌冇得打大，已自動幫你揀咗最細嘅牌，可以按「暗墊 (躝牌)」！');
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
connect();
