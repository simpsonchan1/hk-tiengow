/**
 * Multiplayer Room Manager, Lobby, Chat/Emotes & Authoritative Tien Gow Round Loop
 */
import crypto from 'node:crypto';
import {
  ALL_TILES,
  sortHand,
  validateMove,
  calculateInstantBonus,
  calculateRoundScore,
} from '../public/shared/tiengow-rules.js';
import { chooseAiMove } from './ai.js';
import { HK_CHARACTERS, HK_CHAR_BY_ID } from '../public/shared/characters.js';
import { getArcadeStage } from '../public/shared/arcade-stages.js';

/**
 * Cryptographically unbiased Fisher-Yates shuffle + random-seat round-robin deal.
 * Guarantees every human and computer seat has an identical, 100% uniform distribution.
 */
function dealCryptoUniformHands() {
  const deck = [...ALL_TILES];
  // Two independent CSPRNG Fisher-Yates passes using crypto.randomInt (zero modulo bias)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  const hands = [[], [], [], []];
  const startSeat = crypto.randomInt(0, 4);
  for (let idx = 0; idx < deck.length; idx++) {
    const targetSeat = (startSeat + idx) % 4;
    hands[targetSeat].push(deck[idx]);
  }
  return hands.map((h) => sortHand(h));
}

const DEFAULT_TURN_TIMEOUT_SEC = 25;
const TRICK_RESOLVE_MS = 1750;

function sanitizeTurnTimeoutSec(val) {
  if (val === 0 || val === '0' || val === false || val === null) return 0;
  const n = Number(val);
  if (!Number.isFinite(n)) return DEFAULT_TURN_TIMEOUT_SEC;
  if (n <= 0) return 0;
  return Math.max(10, Math.min(120, Math.round(n)));
}

function normalizeAvatarId(id) {
  if (typeof id === 'string' && HK_CHAR_BY_ID.has(id)) return id;
  return HK_CHARACTERS[0].id;
}

const AI_REACTIONS = {
  supreme: [
    { emoji: '😱', text: '嘩！山雞飛出嚟啦！至尊無敵！' },
    { emoji: '🔥', text: '至尊山雞無得打，我躝先！' },
    { emoji: '🧋', text: '飲啖奶茶壓驚先…竟然係山雞！' },
  ],
  quartet: [
    { emoji: '💀', text: '四大賀…今次要請食菠蘿油啦！' },
    { emoji: '🤯', text: '咁都俾你湊齊四大，大殺三方！' },
  ],
  winRound: [
    { emoji: '👏', text: '好嘢！結得夠晒鑊氣！' },
    { emoji: '😤', text: '飲杯凍檸茶，下局再嚟過！' },
    { emoji: '🧧', text: '多謝老闆派利是！' },
  ],
};

function genRoomCode(existing) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 50; tries++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!existing.has(code)) return code;
  }
  return crypto.randomBytes(2).toString('hex').toUpperCase();
}

function sanitizeText(str, maxLen = 140) {
  if (typeof str !== 'string') return '';
  return str.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export class RoomManager {
  constructor() {
    this.rooms = new Map();       // code -> room
    this.clients = new Map();     // clientId -> { id, ws, name, avatar, roomCode, seat }
  }

  registerClient(ws) {
    const id = crypto.randomUUID();
    const token = crypto.randomUUID();
    const client = {
      id,
      token,
      ws,
      name: '玩家',
      avatar: HK_CHARACTERS[0].id,
      roomCode: null,
      seat: null,
    };
    this.clients.set(id, client);
    this.send(client, {
      type: 'welcome',
      clientId: id,
      reconnectToken: token,
      lobby: this.getLobbySnapshot(),
    });
    return client;
  }

  unregisterClient(clientId) {
    const client = this.clients.get(clientId);
    if (!client) return;
    if (client.roomCode) {
      this.leaveRoom(client, true);
    }
    this.clients.delete(clientId);
  }

  send(client, payload) {
    if (!client?.ws || client.ws.readyState !== 1) return;
    try {
      client.ws.send(JSON.stringify(payload));
    } catch {
      // ignore closed socket
    }
  }

  broadcastLobby() {
    const lobby = this.getLobbySnapshot();
    for (const client of this.clients.values()) {
      if (!client.roomCode) {
        this.send(client, { type: 'lobby_update', lobby });
      }
    }
  }

  getLobbySnapshot() {
    const list = [];
    for (const room of this.rooms.values()) {
      if (room.isSoloPrivate || room.isPrivate) continue;
      const humanCount = room.seats.filter((s) => s && !s.isAi).length;
      if (humanCount === 0) continue;
      list.push({
        code: room.code,
        title: room.title,
        phase: room.phase,
        roundNumber: room.roundNumber,
        humanCount,
        maxPlayers: 4,
        players: room.seats.filter(Boolean).map((s) => ({
          name: s.name,
          avatar: s.avatar,
          isAi: s.isAi,
        })),
      });
    }
    return list;
  }

  createRoom(client, { title, isSolo = false, isPrivate = false, turnTimeoutSec, arcadeStage = null } = {}) {
    if (client.roomCode) {
      this.leaveRoom(client, false);
    }
    const stageDef = arcadeStage ? getArcadeStage(arcadeStage) : null;
    const code = genRoomCode(this.rooms);
    const cleanTitle = sanitizeText(title || `${client.name}嘅天九枱`, 28) || `${client.name}嘅天九枱`;
    const timerSec = turnTimeoutSec === undefined ? DEFAULT_TURN_TIMEOUT_SEC : sanitizeTurnTimeoutSec(turnTimeoutSec);
    const turnDurationMs = timerSec === 0 ? 0 : timerSec * 1000;

    const room = {
      code,
      title: cleanTitle,
      isSoloPrivate: Boolean(isSolo || stageDef),
      isPrivate: Boolean(isPrivate),
      arcadeStage: stageDef ? stageDef.stage : null,
      arcadeTier: stageDef ? stageDef.tier : null,
      arcadeBossId: stageDef ? stageDef.bossId : null,
      hostClientId: client.id,
      phase: 'waiting', // 'waiting' | 'playing' | 'round_over'
      seats: [null, null, null, null],
      roundNumber: 0,
      roundSeq: 0,
      bankerSeat: 0,
      bankerStreak: 0,
      scores: [0, 0, 0, 0],
      // Active round state
      hands: [[], [], [], []],
      tricksWon: [0, 0, 0, 0],
      trickNumber: 0,
      playSeq: 0,
      leaderSeat: 0,
      turnSeat: 0,
      turnDeadline: null,
      turnDurationMs,
      turnTimer: null,
      trickPlays: [],        // [{ seat, tiles, faceUp, combo }]
      requiredCount: 0,
      currentWinningCombo: null,
      currentWinnerSeat: null,
      trickResolving: false,
      lastTrickResult: null,
      lastBonusEvent: null,
      lastRoundSummary: null,
      chat: [],
      timers: new Set(),
    };

    room.seats[0] = {
      seat: 0,
      clientId: client.id,
      reconnectToken: client.token,
      name: client.name,
      avatar: client.avatar,
      isAi: false,
      connected: true,
      disconnectTimer: null,
    };
    client.roomCode = code;
    client.seat = 0;

    this.rooms.set(code, room);
    this.pushSystemChat(room, `${client.name} 開咗新枱（房號：${code}）`);

    if (isSolo || stageDef) {
      this.startMatch(room, client);
    } else {
      this.broadcastRoomState(room);
      this.broadcastLobby();
    }
  }

  joinRoom(client, code) {
    const upper = sanitizeText(code, 8).toUpperCase();
    const room = this.rooms.get(upper);
    if (!room || room.isSoloPrivate) {
      this.send(client, { type: 'error', message: `搵唔到房號「${upper}」，請檢查房號係咪啱。` });
      return;
    }
    if (room.phase !== 'waiting') {
      this.send(client, { type: 'error', message: '呢張枱已經開打緊，請揀另一張等緊開局嘅枱！' });
      return;
    }
    const emptySeat = room.seats.findIndex((s) => s === null);
    if (emptySeat === -1) {
      this.send(client, { type: 'error', message: '呢張枱已經齊四個人啦！' });
      return;
    }

    if (client.roomCode) {
      this.leaveRoom(client, false);
    }

    room.seats[emptySeat] = {
      seat: emptySeat,
      clientId: client.id,
      reconnectToken: client.token,
      name: client.name,
      avatar: client.avatar,
      isAi: false,
      connected: true,
      disconnectTimer: null,
    };
    client.roomCode = room.code;
    client.seat = emptySeat;

    this.pushSystemChat(room, `${client.name} 入咗枱！`);
    this.broadcastRoomState(room);
    this.broadcastLobby();
  }

  quickMatch(client, { turnTimeoutSec } = {}) {
    // Look for an open PUBLIC waiting room with at least 1 empty seat
    for (const room of this.rooms.values()) {
      if (room.isSoloPrivate || room.isPrivate || room.phase !== 'waiting') continue;
      if (room.code === client.roomCode) continue;
      const emptySeat = room.seats.findIndex((s) => s === null);
      if (emptySeat !== -1) {
        this.joinRoom(client, room.code);
        return;
      }
    }
    // None available -> create an open waiting room using player's chosen timer
    this.createRoom(client, { title: `${client.name}嘅公開牌枱`, isSolo: false, turnTimeoutSec });
  }

  setRoomTurnTimer(room, requester, seconds) {
    if (room.hostClientId !== requester.id) {
      this.send(requester, { type: 'error', message: '只有枱主可以修改呢張枱嘅出牌限時。' });
      return;
    }
    const sec = sanitizeTurnTimeoutSec(seconds);
    room.turnDurationMs = sec === 0 ? 0 : sec * 1000;
    const label = sec === 0 ? '不限時（已關閉）' : `${sec} 秒`;
    this.pushSystemChat(room, `⏱️ 枱主已將出牌限時設為：${label}。`);

    if (room.phase === 'playing' && !room.trickResolving) {
      const currentSeat = room.seats[room.turnSeat];
      if (currentSeat && !currentSeat.isAi) {
        this.armCurrentTurn(room);
      }
    }
    this.broadcastRoomState(room);
  }

  reconnectRoom(client, { code, token }) {
    const upper = sanitizeText(code, 8).toUpperCase();
    const room = this.rooms.get(upper);
    if (!room || !token) {
      this.send(client, { type: 'reconnect_failed', lobby: this.getLobbySnapshot() });
      return;
    }

    const seatIdx = room.seats.findIndex((s) => s && s.reconnectToken === token);
    if (seatIdx === -1) {
      this.send(client, { type: 'reconnect_failed', lobby: this.getLobbySnapshot() });
      return;
    }

    const seatObj = room.seats[seatIdx];
    if (seatObj.disconnectTimer) {
      clearTimeout(seatObj.disconnectTimer);
      room.timers.delete(seatObj.disconnectTimer);
      seatObj.disconnectTimer = null;
    }

    // Reclaim seat even if AI temporarily took over
    const wasHost = room.hostClientId === seatObj.clientId;
    seatObj.clientId = client.id;
    seatObj.isAi = false;
    seatObj.connected = true;
    seatObj.name = seatObj.name.replace(/ \(電腦代打\)$/, '');
    if (wasHost) room.hostClientId = client.id;

    client.roomCode = room.code;
    client.seat = seatIdx;
    client.token = token;
    client.name = seatObj.name;
    client.avatar = seatObj.avatar;

    this.pushSystemChat(room, `🔄 ${seatObj.name} 已重新連線返嚟牌枱！`);
    if (room.phase === 'playing' && !room.trickResolving && room.turnSeat === seatIdx && !room.turnDeadline) {
      this.armCurrentTurn(room);
    }
    this.broadcastRoomState(room);
  }

  leaveRoom(client, disconnected = false) {
    const room = this.rooms.get(client.roomCode);
    const oldSeat = client.seat;
    client.roomCode = null;
    client.seat = null;
    if (!room) return;

    const occupant = room.seats[oldSeat];
    if (occupant && occupant.clientId === client.id) {
      if (room.phase === 'waiting') {
        if (disconnected) {
          occupant.connected = false;
          // 25s grace period for accidental mobile refresh/drop in waiting room
          const grace = setTimeout(() => {
            room.timers.delete(grace);
            occupant.disconnectTimer = null;
            if (!this.rooms.has(room.code) || occupant.connected) return;
            if (room.phase === 'waiting' && room.seats[oldSeat] === occupant) {
              room.seats[oldSeat] = null;
              this.pushSystemChat(room, `${occupant.name} 連線逾時離開咗牌枱。`);
              this.finalizeEmptyOrHost(room, client.id);
            }
          }, 25000);
          occupant.disconnectTimer = grace;
          room.timers.add(grace);
          this.broadcastRoomState(room);
          return;
        }
        room.seats[oldSeat] = null;
        this.pushSystemChat(room, `${occupant.name} 離開咗牌枱。`);
      } else if (disconnected) {
        // Active game disconnect: give 30s grace period before AI takeover so phone backgrounding doesn't kick player!
        occupant.connected = false;
        this.pushSystemChat(room, `⚠️ ${occupant.name} 暫時斷線，等待 30 秒重新連線...`);
        const grace = setTimeout(() => {
          room.timers.delete(grace);
          occupant.disconnectTimer = null;
          if (!this.rooms.has(room.code) || occupant.connected) return;
          occupant.isAi = true;
          if (!occupant.name.includes('(電腦代打)')) {
            occupant.name = `${occupant.name} (電腦代打)`;
          }
          this.pushSystemChat(room, `${occupant.name} 未能重連，已由電腦自動代打（隨時可重連拎返位）。`);
          if (room.phase === 'playing' && !room.trickResolving && room.turnSeat === oldSeat) {
            this.armCurrentTurn(room);
          }
          this.finalizeEmptyOrHost(room, client.id);
        }, 30000);
        occupant.disconnectTimer = grace;
        room.timers.add(grace);
        this.broadcastRoomState(room);
        return;
      } else {
        // Voluntary leave mid-game -> immediate AI takeover
        occupant.isAi = true;
        occupant.clientId = null;
        occupant.reconnectToken = null;
        occupant.connected = false;
        if (!occupant.name.includes('(電腦代打)')) {
          occupant.name = `${occupant.name} (電腦代打)`;
        }
        this.pushSystemChat(room, `${occupant.name} 離枱，已由電腦自動代打。`);
      }
    }

    // If it was this player's turn, arm AI move immediately before broadcasting
    if (room.phase === 'playing' && !room.trickResolving && room.turnSeat === oldSeat) {
      this.armCurrentTurn(room);
    }
    this.finalizeEmptyOrHost(room, client.id);
  }

  finalizeEmptyOrHost(room, departedClientId) {
    const remainingHumans = room.seats.filter((s) => s && !s.isAi && s.connected);
    const anyRecoverable = room.seats.filter((s) => s && !s.isAi);
    if (remainingHumans.length === 0 && anyRecoverable.length === 0) {
      this.clearRoomTimers(room);
      this.rooms.delete(room.code);
      this.broadcastLobby();
      return;
    }

    if (room.hostClientId === departedClientId && remainingHumans.length > 0) {
      room.hostClientId = remainingHumans[0].clientId;
      this.pushSystemChat(room, `枱主已轉交俾 ${remainingHumans[0].name}。`);
    }

    this.broadcastRoomState(room);
    this.broadcastLobby();
  }

  startMatch(room, requester) {
    if (room.hostClientId !== requester.id) {
      this.send(requester, { type: 'error', message: '只有枱主可以按開局。' });
      return;
    }
    if (room.phase !== 'waiting') return;

    // In Arcade Story Mode, seat the stage Boss directly across from the player (Seat 2)
    if (room.arcadeBossId && !room.seats[2]) {
      const bossChar = HK_CHAR_BY_ID.get(room.arcadeBossId) || HK_CHARACTERS[0];
      room.seats[2] = {
        seat: 2,
        clientId: null,
        name: `${bossChar.name} (BOSS)`,
        avatar: bossChar.id,
        isAi: true,
        isBoss: true,
        aiTier: room.arcadeTier || 'master',
        connected: true,
      };
    }

    // Fill empty seats with distinct Hong Kong AI characters
    const usedAvatars = new Set(room.seats.filter(Boolean).map((s) => s.avatar));
    const availableChars = HK_CHARACTERS.filter((c) => !usedAvatars.has(c.id));
    // Shuffle available characters for variety each match
    for (let i = availableChars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableChars[i], availableChars[j]] = [availableChars[j], availableChars[i]];
    }

    let aiIdx = 0;
    for (let s = 0; s < 4; s++) {
      if (!room.seats[s]) {
        const ch = availableChars[aiIdx % availableChars.length] || HK_CHARACTERS[s];
        aiIdx++;
        room.seats[s] = {
          seat: s,
          clientId: null,
          name: `${ch.name} (電腦)`,
          avatar: ch.id,
          isAi: true,
          aiTier: room.arcadeTier || 'master',
          connected: true,
        };
      }
    }

    room.roundNumber = 0;
    room.bankerSeat = crypto.randomInt(0, 4);
    room.bankerStreak = 0;
    room.scores = [0, 0, 0, 0];

    this.startNextRound(room);
    this.broadcastLobby();
  }

  startNextRound(room) {
    this.clearRoomTimers(room);
    room.roundNumber += 1;
    room.roundSeq += 1;
    room.phase = 'playing';
    room.tricksWon = [0, 0, 0, 0];
    room.trickNumber = 1;
    room.leaderSeat = room.bankerSeat;
    room.turnSeat = room.bankerSeat;
    room.trickPlays = [];
    room.requiredCount = 0;
    room.currentWinningCombo = null;
    room.currentWinnerSeat = null;
    room.trickResolving = false;
    room.lastTrickResult = null;
    room.lastBonusEvent = null;
    room.lastRoundSummary = null;

    const dealtHands = dealCryptoUniformHands();
    for (let s = 0; s < 4; s++) {
      room.hands[s] = dealtHands[s];
    }

    const bankerName = room.seats[room.bankerSeat]?.name || `座位 ${room.bankerSeat + 1}`;
    const mult = room.bankerStreak + 2;
    const streakLabel = room.bankerStreak === 0 ? `初莊 ×${mult}` : `連莊 ${room.bankerStreak} 次 · ×${mult}`;
    this.pushSystemChat(room, `🎲 第 ${room.roundNumber} 局開始！莊家：${bankerName}（${streakLabel}），由莊家先出牌！`);

    this.armCurrentTurn(room);
    this.broadcastRoomState(room);
  }

  handlePlay(client, { tileIds, wantFaceUp }) {
    const room = this.rooms.get(client.roomCode);
    if (!room) {
      this.send(client, { type: 'error', message: '牌枱連線已失效，請重新整理或重入牌枱。' });
      return;
    }
    if (room.phase !== 'playing') {
      this.send(client, { type: 'error', message: '現時未喺出牌階段。' });
      return;
    }
    if (room.trickResolving) {
      this.send(client, { type: 'error', message: '正結算呢棟牌，請等 1 秒！' });
      return;
    }
    if (client.seat !== room.turnSeat) {
      this.send(client, { type: 'error', message: '未到你出牌！' });
      return;
    }

    this.executeMove(room, client.seat, tileIds, Boolean(wantFaceUp), client);
  }

  executeMove(room, seat, tileIds, wantFaceUp, clientForError = null) {
    const hand = room.hands[seat];
    const isLead = room.trickPlays.length === 0;
    const isFinalTrick = !isLead && hand.length === room.requiredCount;

    const check = validateMove({
      hand,
      tileIds,
      isLead,
      currentWinningCombo: room.currentWinningCombo,
      requiredCount: room.requiredCount,
      wantFaceUp,
      isFinalTrick,
      playerTricksWon: room.tricksWon[seat],
    });

    if (!check.ok) {
      if (clientForError) {
        this.send(clientForError, { type: 'error', message: check.error });
      }
      return false;
    }

    // Valid move accepted -> cancel any active human turn countdown
    this.clearTurnTimer(room);

    // Remove played tiles from hand
    const playedSet = new Set(tileIds);
    const playedTiles = hand.filter((t) => playedSet.has(t.id));
    room.hands[seat] = hand.filter((t) => !playedSet.has(t.id));

    const faceUp = check.mode === 'lead' || check.mode === 'beat';
    room.playSeq += 1;
    room.trickPlays.push({
      seq: room.playSeq,
      seat,
      tiles: playedTiles,
      faceUp,
      combo: faceUp ? check.combo : null,
      mode: check.mode,
    });

    if (check.mode === 'lead') {
      room.requiredCount = playedTiles.length;
      room.currentWinningCombo = check.combo;
      room.currentWinnerSeat = seat;

      // Check instant congratulatory bonus (賀尊 / 賀四大)
      const bonus = calculateInstantBonus({
        actorSeat: seat,
        combo: check.combo,
        bankerSeat: room.bankerSeat,
        bankerStreak: room.bankerStreak,
      });
      if (bonus) {
        for (let s = 0; s < 4; s++) {
          room.scores[s] += bonus.deltas[s];
        }
        room.lastBonusEvent = {
          id: Date.now(),
          actorSeat: seat,
          actorName: room.seats[seat].name,
          ...bonus,
        };
        this.pushSystemChat(
          room,
          `🎉 ${room.seats[seat].name} 打出【${check.combo.label}】${bonus.title}！即時收 +${bonus.deltas[seat]} 分！`
        );
        this.triggerAiReaction(room, seat, check.combo.isQuartet ? 'quartet' : 'supreme');
      }
    } else if (check.mode === 'beat') {
      room.currentWinningCombo = check.combo;
      room.currentWinnerSeat = seat;
    }

    // Check if trick is complete (all 4 seats played)
    if (room.trickPlays.length === 4) {
      const winner = room.currentWinnerSeat;
      const trickSize = room.requiredCount;
      room.tricksWon[winner] += trickSize;
      room.trickResolving = true;
      room.lastTrickResult = {
        trickNumber: room.trickNumber,
        winnerSeat: winner,
        winnerName: room.seats[winner].name,
        comboLabel: room.currentWinningCombo.label,
        tricksGained: trickSize,
      };
      this.broadcastRoomState(room);

      const t = setTimeout(() => {
        room.timers.delete(t);
        this.finishTrick(room);
      }, TRICK_RESOLVE_MS);
      room.timers.add(t);
    } else {
      // Counter-clockwise next seat: 0 -> 1 -> 2 -> 3 -> 0
      room.turnSeat = (seat + 1) % 4;
      this.armCurrentTurn(room);
      this.broadcastRoomState(room);
    }

    return true;
  }

  finishTrick(room) {
    if (!this.rooms.has(room.code)) return;
    const winner = room.currentWinnerSeat;
    const winningCombo = room.currentWinningCombo;
    room.trickResolving = false;

    // Check if round is over (all hands empty)
    if (room.hands[0].length === 0) {
      const summary = calculateRoundScore({
        tricksWon: room.tricksWon,
        winnerSeat: winner,
        bankerSeat: room.bankerSeat,
        bankerStreak: room.bankerStreak,
        winningCombo,
      });

      for (let s = 0; s < 4; s++) {
        room.scores[s] += summary.deltas[s];
      }

      room.lastRoundSummary = {
        roundNumber: room.roundNumber,
        winningComboLabel: winningCombo.label,
        ...summary,
        players: room.seats.map((p, idx) => ({
          seat: idx,
          name: p.name,
          avatar: p.avatar,
          totalScore: room.scores[idx],
        })),
      };

      // Update banker for next round
      room.bankerSeat = summary.nextBankerSeat;
      room.bankerStreak = summary.nextBankerStreak;
      room.phase = 'round_over';

      const winnerName = room.seats[winner].name;
      const bankerMsg = summary.bankerRetained
        ? `${winnerName} 連莊（下局 ×${summary.nextBankerStreak + 2}）！`
        : `${winnerName} 過莊做新莊家！`;
      this.pushSystemChat(
        room,
        `🏆 第 ${room.roundNumber} 局結束！${winnerName} 以【${winningCombo.label}】${summary.closeReason}（本局 ${summary.deltas[winner] >= 0 ? '+' : ''}${summary.deltas[winner]} 分）！${bankerMsg}`
      );
      this.triggerAiReaction(room, winner, 'winRound');
      this.broadcastRoomState(room);
      return;
    }

    // Start next trick
    room.trickNumber += 1;
    room.leaderSeat = winner;
    room.turnSeat = winner;
    room.trickPlays = [];
    room.requiredCount = 0;
    room.currentWinningCombo = null;
    room.currentWinnerSeat = null;
    room.lastBonusEvent = null;

    this.armCurrentTurn(room);
    this.broadcastRoomState(room);
  }

  clearTurnTimer(room) {
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.timers.delete(room.turnTimer);
      room.turnTimer = null;
    }
    room.turnDeadline = null;
  }

  armCurrentTurn(room) {
    this.clearTurnTimer(room);
    if (room.phase !== 'playing' || room.trickResolving) return;
    const seat = room.turnSeat;
    const occupant = room.seats[seat];
    if (!occupant) return;

    if (occupant.isAi) {
      this.scheduleAiTurnIfNeeded(room);
      return;
    }

    // Timer disabled (0 ms) -> unlimited thinking time for human players
    if (!room.turnDurationMs || room.turnDurationMs <= 0) {
      room.turnDeadline = null;
      return;
    }

    // Authoritative human turn countdown -> auto-plays legal move on timeout
    room.turnDeadline = Date.now() + room.turnDurationMs;
    const t = setTimeout(() => {
      room.timers.delete(t);
      if (room.turnTimer === t) room.turnTimer = null;
      if (
        !this.rooms.has(room.code) ||
        room.phase !== 'playing' ||
        room.trickResolving ||
        room.turnSeat !== seat
      ) {
        return;
      }
      const hand = room.hands[seat];
      if (!hand || hand.length === 0) return;

      const isLead = room.trickPlays.length === 0;
      const isFinalTrick = !isLead && hand.length === room.requiredCount;
      const move = chooseAiMove({
        hand,
        isLead,
        currentWinningCombo: room.currentWinningCombo,
        requiredCount: room.requiredCount,
        isFinalTrick,
        playerTricksWon: room.tricksWon[seat],
        playsSoFarCount: room.trickPlays.length,
        aiTier: occupant.aiTier || room.arcadeTier || 'master',
      });

      this.pushSystemChat(room, `⏱️ ${occupant.name} 思考超時，系統自動代出牌。`);
      const ok = this.executeMove(room, seat, move.tileIds, move.wantFaceUp);
      if (!ok && hand.length > 0) {
        if (isLead) {
          this.executeMove(room, seat, [hand[0].id], true);
        } else {
          this.executeMove(room, seat, hand.slice(0, room.requiredCount).map((tile) => tile.id), false);
        }
      }
    }, room.turnDurationMs);

    room.turnTimer = t;
    room.timers.add(t);
  }

  scheduleAiTurnIfNeeded(room) {
    if (room.phase !== 'playing' || room.trickResolving) return;
    const seat = room.turnSeat;
    const occupant = room.seats[seat];
    if (!occupant || !occupant.isAi) return;

    const delay = 850 + Math.floor(Math.random() * 450);
    const t = setTimeout(() => {
      room.timers.delete(t);
      if (!this.rooms.has(room.code) || room.phase !== 'playing' || room.trickResolving || room.turnSeat !== seat) {
        return;
      }
      const hand = room.hands[seat];
      const isLead = room.trickPlays.length === 0;
      const isFinalTrick = !isLead && hand.length === room.requiredCount;

      const move = chooseAiMove({
        hand,
        isLead,
        currentWinningCombo: room.currentWinningCombo,
        requiredCount: room.requiredCount,
        isFinalTrick,
        playerTricksWon: room.tricksWon[seat],
        playsSoFarCount: room.trickPlays.length,
        aiTier: occupant.aiTier || room.arcadeTier || 'master',
      });

      const ok = this.executeMove(room, seat, move.tileIds, move.wantFaceUp);
      // Failsafe: never allow an AI turn to stall the table
      if (!ok && hand.length > 0) {
        if (isLead) {
          this.executeMove(room, seat, [hand[0].id], true);
        } else {
          this.executeMove(room, seat, hand.slice(0, room.requiredCount).map((t) => t.id), false);
        }
      }
    }, delay);
    room.timers.add(t);
  }

  triggerAiReaction(room, excludeSeat, kind) {
    const aiSeats = room.seats.filter((s) => s && s.isAi && s.seat !== excludeSeat);
    if (aiSeats.length === 0) return;
    const picker = aiSeats[Math.floor(Math.random() * aiSeats.length)];
    const pool = AI_REACTIONS[kind] || [];
    if (pool.length === 0) return;
    const line = pool[Math.floor(Math.random() * pool.length)];

    const t = setTimeout(() => {
      room.timers.delete(t);
      if (!this.rooms.has(room.code)) return;
      this.broadcastEmote(room, picker.seat, picker.name, picker.avatar, line.emoji, line.text);
    }, 650);
    room.timers.add(t);
  }

  handleChat(client, text) {
    const room = this.rooms.get(client.roomCode);
    if (!room) return;
    const clean = sanitizeText(text, 160);
    if (!clean) return;
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'chat',
      seat: client.seat,
      name: client.name,
      avatar: client.avatar,
      text: clean,
      ts: Date.now(),
    };
    room.chat.push(entry);
    if (room.chat.length > 60) room.chat.shift();

    this.broadcastToRoom(room, { type: 'chat_event', entry });
  }

  handleEmote(client, { emoji, text }) {
    const room = this.rooms.get(client.roomCode);
    if (!room) return;
    const cleanEmoji = sanitizeText(emoji, 8);
    const cleanText = sanitizeText(text || '', 40);
    if (!cleanEmoji && !cleanText) return;
    this.broadcastEmote(room, client.seat, client.name, client.avatar, cleanEmoji, cleanText);
  }

  broadcastEmote(room, seat, name, avatar, emoji, text) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'emote',
      seat,
      name,
      avatar,
      emoji,
      text,
      ts: Date.now(),
    };
    room.chat.push(entry);
    if (room.chat.length > 60) room.chat.shift();
    this.broadcastToRoom(room, { type: 'emote_event', entry });
  }

  pushSystemChat(room, text) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'system',
      text,
      ts: Date.now(),
    };
    room.chat.push(entry);
    if (room.chat.length > 60) room.chat.shift();
    this.broadcastToRoom(room, { type: 'chat_event', entry });
  }

  broadcastToRoom(room, payload) {
    for (const s of room.seats) {
      if (!s || s.isAi || !s.clientId) continue;
      const client = this.clients.get(s.clientId);
      if (client) this.send(client, payload);
    }
  }

  broadcastRoomState(room) {
    for (const s of room.seats) {
      if (!s || s.isAi || !s.clientId) continue;
      const client = this.clients.get(s.clientId);
      if (!client) continue;

      const state = {
        code: room.code,
        title: room.title,
        isSoloPrivate: room.isSoloPrivate,
        isHost: room.hostClientId === client.id,
        mySeat: s.seat,
        phase: room.phase,
        roundNumber: room.roundNumber,
        roundSeq: room.roundSeq,
        serverNow: Date.now(),
        turnDeadline: room.turnDeadline,
        isPrivate: Boolean(room.isPrivate),
        arcadeStage: room.arcadeStage || null,
        arcadeTier: room.arcadeTier || null,
        arcadeBossId: room.arcadeBossId || null,
        turnDurationMs: room.turnDurationMs,
        bankerSeat: room.bankerSeat,
        bankerStreak: room.bankerStreak,
        bankerMult: room.bankerStreak + 2,
        scores: room.scores,
        seats: room.seats.map((seatObj, idx) =>
          seatObj
            ? {
                seat: idx,
                name: seatObj.name,
                avatar: seatObj.avatar,
                isAi: seatObj.isAi,
                handCount: room.hands[idx].length,
                tricksWon: room.tricksWon[idx],
                score: room.scores[idx],
              }
            : null
        ),
        myHand: room.hands[s.seat],
        trickNumber: room.trickNumber,
        leaderSeat: room.leaderSeat,
        turnSeat: room.turnSeat,
        requiredCount: room.requiredCount,
        currentWinningCombo: room.currentWinningCombo,
        currentWinnerSeat: room.currentWinnerSeat,
        trickResolving: room.trickResolving,
        trickPlays: room.trickPlays.map((p) => ({
          seq: p.seq,
          seat: p.seat,
          faceUp: p.faceUp,
          mode: p.mode,
          combo: p.combo,
          count: p.tiles.length,
          // Hide face-down tiles from everyone except the player who discarded them
          tiles: p.faceUp || p.seat === s.seat ? p.tiles : p.tiles.map(() => ({ hidden: true })),
        })),
        lastTrickResult: room.lastTrickResult,
        lastBonusEvent: room.lastBonusEvent,
        lastRoundSummary: room.lastRoundSummary,
        chat: room.chat.slice(-40),
      };

      this.send(client, { type: 'room_state', state });
    }
  }

  clearRoomTimers(room) {
    for (const t of room.timers) clearTimeout(t);
    room.timers.clear();
    room.turnTimer = null;
    room.turnDeadline = null;
  }

  handleMessage(client, raw) {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== 'string') return;

    switch (msg.type) {
      case 'ping': {
        this.send(client, { type: 'pong', ts: msg.ts || Date.now() });
        break;
      }
      case 'reconnect_room': {
        this.reconnectRoom(client, { code: msg.code, token: msg.token });
        break;
      }
      case 'set_profile': {
        const name = sanitizeText(msg.name, 16);
        if (name) client.name = name;
        if (msg.avatar) client.avatar = normalizeAvatarId(msg.avatar);
        this.send(client, {
          type: 'profile_ok',
          name: client.name,
          avatar: client.avatar,
          lobby: this.getLobbySnapshot(),
        });
        break;
      }
      case 'list_lobby': {
        this.send(client, { type: 'lobby_update', lobby: this.getLobbySnapshot() });
        break;
      }
      case 'create_room': {
        if (msg.name) client.name = sanitizeText(msg.name, 16) || client.name;
        if (msg.avatar) client.avatar = normalizeAvatarId(msg.avatar);
        this.createRoom(client, {
          title: msg.title,
          isSolo: Boolean(msg.isSolo),
          isPrivate: Boolean(msg.isPrivate),
          turnTimeoutSec: msg.turnTimeoutSec,
          arcadeStage: msg.arcadeStage || null,
        });
        break;
      }
      case 'join_room': {
        if (msg.name) client.name = sanitizeText(msg.name, 16) || client.name;
        if (msg.avatar) client.avatar = normalizeAvatarId(msg.avatar);
        this.joinRoom(client, msg.code);
        break;
      }
      case 'quick_match': {
        if (msg.name) client.name = sanitizeText(msg.name, 16) || client.name;
        if (msg.avatar) client.avatar = normalizeAvatarId(msg.avatar);
        this.quickMatch(client, { turnTimeoutSec: msg.turnTimeoutSec });
        break;
      }
      case 'set_turn_timer': {
        const room = this.rooms.get(client.roomCode);
        if (room) this.setRoomTurnTimer(room, client, msg.seconds);
        break;
      }
      case 'leave_room': {
        this.leaveRoom(client, false);
        this.send(client, { type: 'left_room', lobby: this.getLobbySnapshot() });
        break;
      }
      case 'start_match': {
        const room = this.rooms.get(client.roomCode);
        if (room) this.startMatch(room, client);
        break;
      }
      case 'next_round': {
        const room = this.rooms.get(client.roomCode);
        if (!room || room.phase !== 'round_over') return;
        if (room.hostClientId !== client.id) {
          this.send(client, { type: 'error', message: '等枱主按開始下一局。' });
          return;
        }
        this.startNextRound(room);
        break;
      }
      case 'play_tiles': {
        this.handlePlay(client, {
          tileIds: msg.tileIds,
          wantFaceUp: msg.wantFaceUp,
        });
        break;
      }
      case 'chat': {
        this.handleChat(client, msg.text);
        break;
      }
      case 'emote': {
        this.handleEmote(client, { emoji: msg.emoji, text: msg.text });
        break;
      }
      default:
        break;
    }
  }
}
