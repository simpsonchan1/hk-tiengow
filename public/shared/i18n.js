/**
 * Bilingual i18n Module (繁體中文 / Easy-to-Understand English) + 104 Cantonese VO English Subtitles
 * Keeps all 104 authentic Hong Kong Cantonese voice lines while showing live English subtitles at the bottom!
 */

const STORAGE_KEY = 'tg_lang';

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  return 'zh';
})();

const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === 'en';
}

export function setLang(lang) {
  const next = lang === 'en' ? 'en' : 'zh';
  if (next === currentLang) return;
  currentLang = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch {}
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'en' ? 'en' : 'zh-HK';
  }
  for (const fn of listeners) {
    try { fn(next); } catch {}
  }
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ---------- Character English Localizations ----------
export const CHAR_EN = {
  hk_kungfu: {
    name: 'Kung Fu Master',
    title: 'Kowloon Domino Master',
    tagline: 'Speed conquers all at the domino table!',
  },
  hk_construction: {
    name: 'Site Foreman',
    title: 'Iron-Will Hardhat',
    tagline: 'Off the site, onto the table — heavy plays only!',
  },
  hk_dimsum: {
    name: 'Dim Sum Auntie',
    title: 'Tea House Legend',
    tagline: 'Fresh dim sum served hot — time to sweep the table!',
  },
  hk_student: {
    name: 'Fishball Girl',
    title: 'Mong Kok Street Ace',
    tagline: 'Finished my curry fishballs — now watch me sweep!',
  },
  hk_pauje: {
    name: 'Landlady',
    title: 'Estate Boss Lady',
    tagline: "Rent's due! Don't get in the way of my winning hand!",
  },
  hk_taxi: {
    name: 'Red Taxi Driver',
    title: 'Midnight Tunnel Ace',
    tagline: "Tunnel traffic can't stop me — only missing the Supreme Pair can!",
  },
  hk_delivery: {
    name: 'Delivery Rider',
    title: 'Fastest Wheels in HK',
    tagline: 'Order delivered! Picking up a few extra tricks on the way!',
  },
  hk_liondance: {
    name: 'Lion Dancer',
    title: 'Lucky Festival Champ',
    tagline: 'Boom-crash! Good fortune on the opening hand!',
  },
};

// Map Chinese character names -> English for translating AI bot names like "魚蛋妹 (電腦)"
const CHAR_ZH_TO_EN = {
  '功夫雀聖': 'Kung Fu Master',
  '地盤佬': 'Site Foreman',
  '點心阿姐': 'Dim Sum Auntie',
  '魚蛋妹': 'Fishball Girl',
  '包租婆': 'Landlady',
  '的士大佬': 'Red Taxi Driver',
  '外賣仔': 'Delivery Rider',
  '醒獅少年': 'Lion Dancer',
};

export function localizeCharacter(ch) {
  if (!ch) return ch;
  if (!isEn()) return ch;
  const en = CHAR_EN[ch.id];
  return en ? { ...ch, ...en } : ch;
}

export function localizePlayerName(rawName) {
  if (!rawName || !isEn()) return rawName || '';
  let out = String(rawName);
  for (const [zh, en] of Object.entries(CHAR_ZH_TO_EN)) {
    if (out.includes(zh)) out = out.replace(zh, en);
  }
  out = out.replace('(電腦)', '(AI)').replace('（電腦）', ' (AI)');
  if (out === '玩家') out = 'Player';
  return out;
}

// ---------- Easy-to-Understand English Tile Names ----------
export const TILE_EN_BY_CODE = {
  tin:     { name: 'Heaven',    fullName: 'Heaven (6+6, #1 Civil)',          sub: 'Pair w/ Mil 9' },
  dei:     { name: 'Earth',     fullName: 'Earth (1+1, #2 Civil)',           sub: 'Pair w/ Mil 8' },
  yan:     { name: 'Man',       fullName: 'Man (4+4, #3 Civil)',             sub: 'Pair w/ Mil 7' },
  go:      { name: 'Harmony',   fullName: 'Harmony / Goose (1+3, #4 Civil)', sub: 'Pair w/ Mil 5' },
  mui:     { name: 'Plum',      fullName: 'Plum Blossom (5+5, #5 Civil)',    sub: '' },
  cheung3: { name: 'Long 3',    fullName: 'Long Three (3+3, #6 Civil)',      sub: '' },
  bandang: { name: 'Bench',     fullName: 'Wooden Bench (2+2, #7 Civil)',    sub: '' },
  futau:   { name: 'Axe',       fullName: 'Axe Head (5+6, #8 Civil)',        sub: '' },
  hung10:  { name: 'Red 10',    fullName: 'Red-Head Ten (4+6, #9 Civil)',    sub: '' },
  go7:     { name: 'Tall 7',    fullName: 'Tall Seven (1+6, #10 Civil)',     sub: '' },
  ling6:   { name: 'Low 6',     fullName: 'Low Six (1+5, #11 Civil)',        sub: '' },
  m9_45:   { name: 'Mil 9',     fullName: 'Red Military 9 (4+5)',            sub: '+Heaven = H9' },
  m9_36:   { name: 'Mil 9',     fullName: 'White Military 9 (3+6)',          sub: '+Heaven = H9' },
  m8_26:   { name: 'Mil 8',     fullName: 'Even Military 8 (2+6)',           sub: '+Earth = E8' },
  m8_35:   { name: 'Mil 8',     fullName: 'Slant Military 8 (3+5)',          sub: '+Earth = E8' },
  m7_34:   { name: 'Mil 7',     fullName: 'Red Military 7 (4+3)',            sub: '+Man = M7' },
  m7_25:   { name: 'Mil 7',     fullName: 'White Military 7 (2+5)',          sub: '+Man = M7' },
  m6_24:   { name: 'Big 6',     fullName: 'Big 6 (2+4 · Supreme Part)',      sub: 'Supreme Part' },
  m5_14:   { name: 'Mil 5',     fullName: 'Red Military 5 (1+4)',            sub: '+Harmony = H5' },
  m5_23:   { name: 'Mil 5',     fullName: 'White Military 5 (2+3)',          sub: '+Harmony = H5' },
  m3_12:   { name: 'Rooster 3', fullName: 'Rooster 3 (1+2 · Supreme Part)',  sub: 'Supreme Part' },
};

const TILE_ZH_TO_EN = {
  '大頭六': 'Big 6',
  '山雞': 'Rooster 3',
  '紅頭十': 'Red 10',
  '高腳七': 'Tall 7',
  '拎冧六': 'Low 6',
  '長三': 'Long 3',
  '板凳': 'Bench',
  '斧頭': 'Axe',
  '武九': 'Mil 9',
  '武八': 'Mil 8',
  '武七': 'Mil 7',
  '武五': 'Mil 5',
  '天': 'Heaven',
  '地': 'Earth',
  '人': 'Man',
  '鵝': 'Harmony',
  '和': 'Harmony',
  '梅': 'Plum',
};

const MIXED_EN = {
  '天九': 'Heaven 9',
  '地八': 'Earth 8',
  '人七': 'Man 7',
  '和五': 'Harmony 5',
};

export function localizeTileName(tile) {
  if (!tile) return '';
  if (!isEn()) {
    if (tile.code === 'm6_24') return '大頭六';
    if (tile.code === 'm3_12') return '山雞';
    return tile.name || '';
  }
  return TILE_EN_BY_CODE[tile.code]?.name || TILE_ZH_TO_EN[tile.name] || tile.name || '';
}

export function localizeTileFullName(tile) {
  if (!tile) return '';
  if (!isEn()) return tile.fullName || tile.name || '';
  return TILE_EN_BY_CODE[tile.code]?.fullName || localizeTileName(tile);
}

export function localizeComboLabel(comboOrLabel) {
  const raw = typeof comboOrLabel === 'string' ? comboOrLabel : comboOrLabel?.label || '';
  if (!raw || !isEn()) return raw;

  if (raw.includes('至尊')) return 'Supreme Pair (Big 6 + Rooster 3)';

  // Quartet: 四天九, 四地八, 四人七, 四和五
  for (const [zh, en] of Object.entries(MIXED_EN)) {
    if (raw === `四${zh}`) return `Quad ${en}`;
    if (raw === `三文${zh}`) return `2-Civil ${en}`;
    if (raw === `三武${zh}`) return `2-Mil ${en}`;
    if (raw === zh) return en;
  }

  // Military pairs: 雙9 (武九對), 雙8 (武八對), 雙7, 雙5
  const milPairMatch = raw.match(/^雙([9875])/);
  if (milPairMatch) return `Twin Mil ${milPairMatch[1]}`;

  // Civil pairs: 雙天, 雙地, 雙鵝, 雙紅頭十...
  if (raw.startsWith('雙')) {
    const rest = raw.slice(1);
    const enTile = TILE_ZH_TO_EN[rest] || rest;
    return `Twin ${enTile}`;
  }

  // Singles: 單天, 單武九, 單大頭六...
  if (raw.startsWith('單')) {
    const rest = raw.slice(1);
    const enTile = TILE_ZH_TO_EN[rest] || rest;
    return `Single ${enTile}`;
  }

  return raw;
}

export function localizeValidationError(errStr) {
  if (!errStr || !isEn()) return errStr || '';
  if (errStr.includes('請先揀選要出嘅牌')) return 'Select tiles to play first.';
  if (errStr.includes('唔可以重複揀同一隻牌')) return 'Cannot select the same tile twice.';
  if (errStr.includes('手牌中冇呢隻牌')) return 'Selected tile is not in your hand.';
  if (errStr.includes('唔係合法天九牌型')) {
    return 'Not a valid Tien Gow combo (play Single, Civil Pair, Military Pair, Supreme Pair, or Heaven 9 / Earth 8 / Man 7 / Harmony 5 combos).';
  }
  const needMatch = errStr.match(/呢棟要出 (\d+) 隻牌/);
  if (needMatch) return `You must play exactly ${needMatch[1]} tiles for this trick.`;
  if (errStr.includes('唔成合法牌型')) return 'Selected tiles do not form a valid combo. To fold instead, click "Fold Face-Down".';
  if (errStr.includes('尾巡一棟都冇')) return 'Final-trick rule: with 0 tricks, you cannot win a 1-tile final trick! Please click "Fold Face-Down".';
  if (errStr.includes('對方先出至尊寶')) return 'Opponent led the unbeatable Supreme Pair! Please click "Fold Face-Down".';
  if (errStr.includes('至尊寶只可以先出為大')) return 'Supreme Pair only wins when LED first — it cannot beat when following! Click "Fold Face-Down".';
  if (errStr.includes('必須跟同類牌型')) return 'Must match the exact suit & combo type to beat it (Civil beats Civil, Military beats Military, same mixed structure).';
  const notBigger = errStr.match(/你嘅「(.+?)」未大過現時最大嘅「(.+?)」/);
  if (notBigger) {
    return `Your [${localizeComboLabel(notBigger[1])}] does not beat [${localizeComboLabel(notBigger[2])}]. Play a higher combo or Fold Face-Down.`;
  }
  return errStr;
}

export function localizeSettlementRole(role) {
  if (!role || !isEn()) return role || '';
  if (role === '結牌贏家') return 'Round Winner';
  if (role.includes('食白果')) return 'Skunked (0 Tricks, -5)';
  if (role.includes('歸棟')) return 'Break Even (4 Tricks)';
  const loseM = role.match(/輸\s*(\d+)\s*棟/);
  if (loseM) return `Short ${loseM[1]} Trick${Number(loseM[1]) > 1 ? 's' : ''}`;
  const bonusM = role.match(/入(\d+)/);
  if (bonusM) return `Extra +${bonusM[1]} Trick${Number(bonusM[1]) > 1 ? 's' : ''}`;
  return role;
}

export function localizeCloseReason(reason) {
  if (!reason || !isEn()) return reason || '';
  if (reason === '普通結棟') return 'Standard Finish';
  if (reason.includes('至尊結')) return 'Supreme Finish ×2';
  const qm = reason.match(/四大結 \((.+?)\)/);
  if (qm) return `Grand Quartet Finish (${localizeComboLabel(qm[1])}) ×4`;
  return reason;
}

export function localizeBonusTitle(title) {
  if (!title || !isEn()) return title || '';
  if (title.includes('賀至尊')) return 'Supreme Bonus! (Unbeatable Pair)';
  const qm = title.match(/賀四大！\((.+?)\)/);
  if (qm) return `Grand Quartet Bonus! (${localizeComboLabel(qm[1])})`;
  return title;
}

export function localizeSystemChat(text) {
  if (!text || !isEn()) return text || '';
  let s = String(text);
  // Translate character/AI names inside system messages first
  for (const [zh, en] of Object.entries(CHAR_ZH_TO_EN)) {
    if (s.includes(zh)) s = s.replaceAll(zh, en);
  }
  s = s.replaceAll('(電腦)', '(AI)').replaceAll('（電腦）', ' (AI)');

  const openMatch = s.match(/^(.+?) 開咗新枱（房號：([A-Z0-9]+)）/);
  if (openMatch) return `${openMatch[1]} opened a new table (Room ${openMatch[2]}).`;

  const joinMatch = s.match(/^(.+?) 加入咗牌枱/);
  if (joinMatch) return `${joinMatch[1]} joined the table.`;

  const leaveMatch = s.match(/^(.+?) 離開咗牌枱/);
  if (leaveMatch) return `${leaveMatch[1]} left the table.`;

  const startMatch = s.match(/第 (\d+) 局開始！莊家：(.+?) \((.+?)\)，由莊家先出牌！/);
  if (startMatch) {
    const mult = startMatch[3].match(/×(\d+)/)?.[1] || '2';
    return `🎲 Round ${startMatch[1]} started! Banker: ${startMatch[2]} (×${mult}) — Banker leads first!`;
  }

  const timerMatch = s.match(/出牌限時已更新為：(.+)/);
  if (timerMatch) {
    const val = timerMatch[1].includes('不限時') ? 'No Limit' : timerMatch[1].replace('秒', 's');
    return `⏱️ Turn timer updated to: ${val}`;
  }

  const autoMatch = s.match(/⏱️ (.+?) 超時，系統自動出牌/);
  if (autoMatch) return `⏱️ ${autoMatch[1]} timed out — auto-played.`;

  const winRoundMatch = s.match(/🏆 第 (\d+) 局結束！(.+?) 勝出/);
  if (winRoundMatch) return `🏆 Round ${winRoundMatch[1]} finished! ${winRoundMatch[2]} wins!`;

  return s;
}

// ---------- All 104 Cantonese VO Clips -> Cinema English Subtitles ----------
const VOICE_SUBTITLES_EN = {
  select: {
    hk_kungfu:       'Speed conquers all at the domino table!',
    hk_construction: 'Off the site, onto the table — heavy plays only!',
    hk_dimsum:       'Fresh dim sum served hot — time to sweep the table!',
    hk_student:      'Finished my curry fishballs — now watch me sweep!',
    hk_pauje:        "Rent's due! Don't get in the way of my winning hand!",
    hk_taxi:         "Tunnel traffic can't stop me — only missing the Supreme Pair can!",
    hk_delivery:     'Order delivered! Picking up a few extra tricks on the way!',
    hk_liondance:    'Boom-crash! Good fortune on the opening hand!',
  },
  win_round: {
    hk_kungfu:       'Good game! Good character brings good tiles!',
    hk_construction: 'Site Foreman on site! Playing Tien Gow, winning Tien Gow!',
    hk_dimsum:       'Thanks boss! Har gow and siu mai are on me!',
    hk_student:      'Yeah! Swept the table! Enough for ten skewers of curry fishballs!',
    hk_pauje:        'Pay up your rent! No running away — thanks a bunch!',
    hk_taxi:         'Made back my Cross-Harbour Tunnel toll! Thanks, boss!',
    hk_delivery:     'Done! Another table swept — even faster than delivery!',
    hk_liondance:    'Awesome! Big luck, big fortune — swept the whole table!',
  },
  beat:       'Beat it!',
  tin_gow:    'Heaven Nine!',
  dei_bat:    'Earth Eight!',
  yan_chat:   'Man Seven!',
  woh_ng:     'Harmony Five!',
  double_tin: 'Twin Heavens!',
  double_dei: 'Twin Earths!',
  double_gow: 'Twin Nines!',
  double_bat: 'Twin Eights!',
  supreme:    'Supreme Pair! Unbeatable — Rooster attacks!',
  quartet:    'Grand Quartet! Sweeping all sides!',
};

export function getVoiceEnglishSubtitle(clipKey, charId) {
  const safeChar = CHAR_EN[charId] ? charId : 'hk_kungfu';
  const speaker = CHAR_EN[safeChar].name;
  let text = '';
  if (clipKey === 'select' || clipKey === 'win_round') {
    text = VOICE_SUBTITLES_EN[clipKey][safeChar] || '';
  } else {
    text = VOICE_SUBTITLES_EN[clipKey] || '';
  }
  return { speaker, text, charId: safeChar };
}

// ---------- Quick Emotes & Phrases ----------
export const EMOTE_ITEMS = [
  { emoji: '😂', zh: '笑死我！',     en: 'Too funny!' },
  { emoji: '🔥', zh: '夠晒鑊氣！',   en: 'What heat!' },
  { emoji: '😱', zh: '嘩！咁大！',   en: 'Whoa, huge play!' },
  { emoji: '🧋', zh: '飲啖奶茶先！', en: 'Milk tea break!' },
  { emoji: '🐓', zh: '山雞出動！',   en: 'Rooster incoming!' },
  { emoji: '💀', zh: '食白果啦…',    en: 'Getting skunked…' },
  { emoji: '🧧', zh: '多謝老闆！',   en: 'Thanks, boss!' },
  { emoji: '🀄', zh: '大殺三方！',   en: 'Sweeping all!' },
];

export const PHRASE_ITEMS = [
  { emoji: '🧋', zhLabel: '飲茶先啦！', zhText: '飲茶先啦！', enLabel: 'Yum Cha!',     enText: 'Time for dim sum!' },
  { emoji: '🍋', zhLabel: '加杯凍檸茶！', zhText: '加杯凍檸茶！', enLabel: 'Iced Lemon Tea!', enText: 'Order an iced lemon tea!' },
  { emoji: '👑', zhLabel: '山雞無敵！', zhText: '山雞無敵！', enLabel: 'Supreme Power!', enText: 'Supreme Pair rules!' },
  { emoji: '🔥', zhLabel: '大殺三方！', zhText: '大殺三方！', enLabel: 'Sweep All!',    enText: 'Sweeping the whole table!' },
  { emoji: '💸', zhLabel: '唔好走數！', zhText: '唔好走數呀！', enLabel: 'Pay Up!',       enText: "Don't run from the tab!" },
  { emoji: '😏', zhLabel: '食白果啦！', zhText: '食白果啦！', enLabel: 'Skunked!',      enText: 'Zero tricks — skunked!' },
];

// ---------- Core UI Dictionary ----------
const DICT = {
  zh: {
    pageTitle: '天九 SKY-9 ONLINE · 香港懷舊雀館實況版',
    roomCodeLbl: '房號',
    copyLinkLong: '複製連結',
    copyLinkShort: '複製',
    waitingToStart: '等待開局',
    cheatSheetLong: '出貓紙',
    cheatSheetShort: '貓紙',
    chatMobile: '吹水',
    settingsLong: '設定',
    leaveRoomLong: '離開牌枱',
    leaveRoomShort: '離枱',

    // Lobby
    sfMainTitle: '揀選你的香港雀神',
    arcadeLong: '雀聖爭霸',
    arcadeShort: '闖關',
    arcadeDialogTitle: '🥋 香港雀聖爭霸 · 單人街機模式',
    arcadeDialogSub: '挑戰全港 8 大地區雀神，由深水埗魚蛋檔打上九龍天台決賽場！',
    skinsLong: '外觀皮膚',
    skinsShort: '皮膚',
    settingsSkinsBtn: '🎨 牌枱 / 骨牌皮膚',
    skinsDialogTitle: '🎨 牌枱 & 骨牌外觀收藏庫',
    skinsDialogSub: '打牌累積成就解鎖香港特色牌枱同骨牌皮膚，即時套用！',
    tutorialLong: '3 分鐘新手教學',
    tutorialShort: '教學',
    playerNameLabel: '1P 玩家稱呼',
    playerNamePlaceholder: '例如：旺角阿明',
    rosterTitle: 'SELECT FIGHTER · 8 位香港代表',
    rosterHint: '點擊或用方向鍵 ← → 揀角色',
    statPower: '牌力',
    statSpeed: '手速',
    statLuck: '運氣',
    soloBtnLabel: '即時開枱 <small>(vs 電腦)</small>',
    soloBtnSub: '單人即刻對戰 3 位香港電腦',
    quickBtnLabel: '快速找尋玩家',
    quickBtnSub: '自動配對公開牌枱真人開打',
    privateBadge: 'MODE 03 · 私家枱',
    privateSub: '約朋友／觀眾專屬房號',
    createPrivateBtn: '🏮 開私家枱',
    joinPrivateBtn: '🔑 加入私家枱',
    openTablesHeading: '🏮 公開等緊開局嘅牌枱',
    openTablesSub: '見到街坊等緊可以直接入枱',
    emptyLobby: '暫時未有等待中嘅公開牌枱 — 按上方「快速找尋玩家」或「開私家枱」！',
    joinTableBtn: '入枱',
    tableRoomPlayers: '{n}/4 位玩家',

    // Waiting & Round Over
    waitingCodeLabel: '邀請房號',
    waitingCopyBtn: '📋 複製邀請連結',
    waitingTimerLbl: '⏱️ 出牌限時',
    waitingHintHost: '你可以等最多 4 位真人玩家入枱，或者隨時按下方掣補電腦開打！',
    waitingHintGuest: '已入座！等待枱主按「開始遊戲」開局，途中可以先喺右邊飲茶吹水！',
    startMatchBtn: '🎲 開始遊戲（空位補電腦）',
    waitHostNext: '等待枱主按「開始下一局」...',
    thPlayer: '玩家',
    thTricks: '棟數',
    thStatus: '結算狀態',
    thRoundScore: '本局分數',
    thTotalScore: '累計總分',

    // Action Bar
    selectionPlaceholder: '請點選要出嘅牌',
    playFaceUpLead: '打出牌 (領出)',
    playFaceUpBeat: '打！',
    hintBtn: '💡 提示可出牌',
    clearBtn: '重選',

    // Chat Sidebar
    sidebarHeading: '💬 雀館吹水 & 表情',
    sidebarCheatSheet: '📖 出貓紙',
    closeMobileChat: '✕ 關閉',
    chatPlaceholder: '打字吹水… (Enter 發送)',
    chatSend: '發送',

    // Cheat Sheet Dialog
    csTitle: '📖 天九出貓紙對照圖',
    csSub: '文子擺上面（黃）・武子擺下面（藍紫）｜大頭六 ＋ 山雞 ＝ 至尊',
    csDownload: '⬇️ 下載圖表',

    // Settings Dialog
    settingsTitle: '⚙️ 遊戲設定',
    settingsSub: '調校介面語言、香港 Lo-Fi 音樂、骨牌音效、粵語配音同牌面顯示',
    langLabel: '🌐 介面語言 / Language',
    langHint: '切換英文介面時，保留 104 句純正香港廣東話配音，並於底部顯示英文字幕',
    bgmLabel: '🎵 香港 Lo-Fi 背景音樂',
    sfxLabel: '🀄 骨牌落枱與動畫音效',
    voiceLabel: '🗣️ 粵語角色招牌配音',
    timerLabel: '⏱️ 出牌倒數限時',
    timerOff: '不限時',
    timerSecUnit: '{n} 秒',
    timerBtnSec: '{n}秒',
    tileNamesLabel: '🏷️ 顯示牌面名稱（文武牌標籤）',
    onLabel: '開',
    offLabel: '關',
    muteAll: '🔇 全部靜音',
    unmuteAll: '🔊 恢復聲音',
    testBeatBtn: '🗣️ 試聽「打！」',
    testCutInBtn: '⚡ 預覽必殺特寫',
    settingsTutBtn: '🎓 新手教學',
    testClackBtn: '🀄 骨牌聲',

    // Join Private Dialog
    joinTitle: '🔑 加入私家枱',
    joinSub: '輸入朋友分享嘅 4 位英數房號即可直接入座',
    joinCodeLabel: '私家枱房號',
    joinCodePlaceholder: '例如：A8K2',
    joinSubmitBtn: '🎲 立即加入私家枱',

    // Tutorial Dialog
    tutTitle: '🎓 3 分鐘互動式天九實戰教學',
    tutSub: '親手落牌 5 關，即刻學識正宗廣東打天九！',

    // Felt Watermark
    wmSub: '大殺三方・飲茶開枱',
  },
  en: {
    pageTitle: 'SKY-9 TIEN GOW ONLINE · Hong Kong Cantonese Dominoes',
    roomCodeLbl: 'ROOM',
    copyLinkLong: 'Copy Link',
    copyLinkShort: 'Copy',
    waitingToStart: 'Waiting to Start',
    cheatSheetLong: 'Cheat Sheet',
    cheatSheetShort: 'Chart',
    chatMobile: 'Chat',
    settingsLong: 'Settings',
    leaveRoomLong: 'Leave Table',
    leaveRoomShort: 'Leave',

    // Lobby
    sfMainTitle: 'Choose Your Hong Kong Champion',
    arcadeLong: 'Arcade Mode',
    arcadeShort: 'Arcade',
    arcadeDialogTitle: '🥋 HK Champion Tour · Arcade Mode',
    arcadeDialogSub: 'Defeat 8 iconic Hong Kong Bosses from Sham Shui Po to the Kowloon Rooftop Arena!',
    skinsLong: 'Table & Tile Skins',
    skinsShort: 'Skins',
    settingsSkinsBtn: '🎨 Table & Tile Skins',
    skinsDialogTitle: '🎨 Table & Tile Skins Collection',
    skinsDialogSub: 'Unlock Hong Kong table themes & collectible tile skins as you play!',
    tutorialLong: '3-Min Interactive Tutorial',
    tutorialShort: 'Tutorial',
    playerNameLabel: '1P Name',
    playerNamePlaceholder: 'e.g. Kowloon Ace',
    rosterTitle: 'SELECT FIGHTER · 8 HONG KONG LEGENDS',
    rosterHint: 'Click or use ← → arrow keys to pick',
    statPower: 'Power',
    statSpeed: 'Speed',
    statLuck: 'Luck',
    soloBtnLabel: 'Quick Play <small>(vs AI)</small>',
    soloBtnSub: 'Play solo immediately against 3 HK AI bots',
    quickBtnLabel: 'Quick Match',
    quickBtnSub: 'Auto-join an open public multiplayer table',
    privateBadge: 'MODE 03 · PRIVATE TABLE',
    privateSub: 'Invite friends with a 4-letter room code',
    createPrivateBtn: '🏮 Create Private',
    joinPrivateBtn: '🔑 Join by Code',
    openTablesHeading: '🏮 Open Public Tables',
    openTablesSub: 'Jump straight into a waiting table',
    emptyLobby: 'No public tables waiting right now — click "Quick Match" or "Create Private" above!',
    joinTableBtn: 'Join',
    tableRoomPlayers: '{n}/4 Players',

    // Waiting & Round Over
    waitingCodeLabel: 'Invite Code',
    waitingCopyBtn: '📋 Copy Invite Link',
    waitingTimerLbl: '⏱️ Turn Timer',
    waitingHintHost: 'Wait for up to 4 human players, or click below anytime to fill empty seats with AI!',
    waitingHintGuest: 'Seated! Waiting for the host to start the match. Chat on the right while you wait!',
    startMatchBtn: '🎲 Start Match (Fill Empty Seats w/ AI)',
    waitHostNext: 'Waiting for host to start next round...',
    thPlayer: 'Player',
    thTricks: 'Tricks',
    thStatus: 'Result',
    thRoundScore: 'Round',
    thTotalScore: 'Total',

    // Action Bar
    selectionPlaceholder: 'Tap tiles in your hand to select',
    playFaceUpLead: 'Lead Tiles',
    playFaceUpBeat: 'Beat It!',
    hintBtn: '💡 Hint',
    clearBtn: 'Clear',

    // Chat Sidebar
    sidebarHeading: '💬 Table Chat & Emotes',
    sidebarCheatSheet: '📖 Cheat Sheet',
    closeMobileChat: '✕ Close',
    chatPlaceholder: 'Say something… (Enter to send)',
    chatSend: 'Send',

    // Cheat Sheet Dialog
    csTitle: '📖 Tien Gow Visual Cheat Sheet',
    csSub: 'Civil Suit on Top (Yellow) · Military Suit on Bottom (Blue) | Big 6 + Rooster 3 = Supreme Pair',
    csDownload: '⬇️ Download Chart',

    // Settings Dialog
    settingsTitle: '⚙️ Game Settings',
    settingsSub: 'Language, Hong Kong Lo-Fi music, domino SFX, Cantonese VO & tile labels',
    langLabel: '🌐 Language / 介面語言',
    langHint: 'English UI keeps all 104 authentic Hong Kong Cantonese voice lines with live English subtitles at the bottom',
    bgmLabel: '🎵 Hong Kong Lo-Fi BGM',
    sfxLabel: '🀄 Domino Clack & FX Sounds',
    voiceLabel: '🗣️ Cantonese Character Voices (104 Clips)',
    timerLabel: '⏱️ Turn Countdown Timer',
    timerOff: 'No Limit',
    timerSecUnit: '{n}s',
    timerBtnSec: '{n}s',
    tileNamesLabel: '🏷️ Show Tile Name Labels',
    onLabel: 'ON',
    offLabel: 'OFF',
    muteAll: '🔇 Mute All',
    unmuteAll: '🔊 Unmute All',
    testBeatBtn: '🗣️ Preview "Beat It!"',
    testCutInBtn: '⚡ Preview Super Cut-In',
    settingsTutBtn: '🎓 Tutorial',
    testClackBtn: '🀄 Tile SFX',

    // Join Private Dialog
    joinTitle: '🔑 Join Private Table',
    joinSub: 'Enter the 4-character room code shared by your friend',
    joinCodeLabel: 'Private Room Code',
    joinCodePlaceholder: 'e.g. A8K2',
    joinSubmitBtn: '🎲 Join Private Table',

    // Tutorial Dialog
    tutTitle: '🎓 3-Minute Interactive Tien Gow Tutorial',
    tutSub: 'Play 5 quick hands-on stages to master authentic Cantonese Tien Gow!',

    // Felt Watermark
    wmSub: 'CANTONESE TIEN GOW · HONG KONG',
  },
};

export function t(key, params = null) {
  const table = DICT[currentLang] || DICT.zh;
  let str = table[key] ?? DICT.zh[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}
