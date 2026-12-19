/**
 * Mastered Hong Kong Midnight Lo-Fi Audio Engine + Cantonese Character Voice System
 * Features:
 *   1. Studio mastering bus (DynamicsCompressor + warm tape lowpass + algorithmic room reverb)
 *   2. Hong Kong Lo-Fi BGM: Rhodes 9th chords, warm sub-bass, swung dusty drums, subtle vinyl rain,
 *      and sparse Cantonese pentatonic lead phrases (~78 BPM)
 *   3. Automatic BGM ducking when Cantonese voice callouts play
 *   4. Pre-cached .m4a Cantonese character voice clips with per-character pitch tuning
 *   5. Tactile bone-domino clack, dealing flick, trick-sweep whoosh, timer tick, and fanfare SFX
 *   6. Independent persistent volume & toggle controls for BGM, SFX, and Voice
 */

// Dedicated unique ElevenLabs v4 voice suffix for ALL 8 characters across all 10 signature callouts!
const CHAR_CALLOUT_SUFFIX = {
  hk_kungfu: 'm_mature',           // Conrad (功夫雀聖)
  hk_construction: 'hk_construction', // Wognlee (地盤佬)
  hk_dimsum: 'hk_dimsum',          // Cathy (點心阿姐)
  hk_student: 'f_young',           // Lily L (魚蛋妹)
  hk_pauje: 'f_mature',            // Stardust (包租婆)
  hk_taxi: 'hk_taxi',              // MJ voice (的士大佬)
  hk_delivery: 'm_young',          // Ming (外賣仔)
  hk_liondance: 'hk_liondance',    // CY (醒獅少年)
};

export const CHAR_VOICE_ACTOR_LABEL = {
  hk_kungfu: 'Conrad（沉穩宗師）',
  hk_construction: 'Wognlee（豪爽大叔）',
  hk_dimsum: 'Cathy（親切酒樓姐）',
  hk_student: 'Lily L（活潑少女）',
  hk_pauje: 'Stardust（霸氣包租婆）',
  hk_taxi: 'MJ voice（自家 Clone）',
  hk_delivery: 'Ming（沙啞活力仔）',
  hk_liondance: 'CY（熱血醒獅少年）',
};

const SIGNATURE_CALLOUT_TEXT = {
  tin_gow: '天九！',
  dei_bat: '地八！',
  yan_chat: '人七！',
  woh_ng: '和五！',
  double_tin: '雙天！',
  double_dei: '雙地！',
  double_gow: '雙九！',
  double_bat: '雙八！',
  supreme: '至尊無敵！山雞出動！',
  quartet: '賀四大！大殺三方！',
};

const CHAR_SELECT_TEXT = {
  hk_kungfu: '天下牌技，唯快不破！',
  hk_construction: '落完地盤開一局，出牌夠晒力！',
  hk_dimsum: '新鮮熱辣，食糊飲茶啦！',
  hk_student: '篤完咖喱魚蛋，就嚟大殺三方！',
  hk_pauje: '唔好阻住我收租同結牌！',
  hk_taxi: '紅隧塞車都唔怕，最怕冇至尊！',
  hk_delivery: '外賣送到！順手執多幾棟！',
  hk_liondance: '咚咚撐！開局大吉大利！',
};

const CHAR_WIN_TEXT = {
  hk_kungfu: '承讓！人品好，自然牌品好！',
  hk_construction: '地盤佬，地盤！打天九，天九！',
  hk_dimsum: '多謝老闆！請番你食蝦餃燒賣啦！',
  hk_student: '耶！贏晒！夠我食十串咖喱魚蛋！',
  hk_pauje: '交租囉！唔好走數呀，多謝晒！',
  hk_taxi: '過海隧道錢都賺返晒，多謝老闆！',
  hk_delivery: '搞掂！又執一鋪，仲快過送外賣！',
  hk_liondance: '好嘢！大吉大利，全場贏晒！',
};

// Build full 104-clip studio Cantonese VO registry:
// Every single one of the 8 Hong Kong characters has 100% dedicated unique voices for:
//   Select (8) + Win (8) + Beat "打！" (8) + All 10 signature callouts (80) = 104 clips!
const VOICE_CLIPS = {};
for (const [charId, text] of Object.entries(CHAR_SELECT_TEXT)) {
  VOICE_CLIPS[`select_${charId}`] = { url: `/assets/voices/select_${charId}.mp3?v=256`, fallbackText: text };
}
for (const [charId, text] of Object.entries(CHAR_WIN_TEXT)) {
  VOICE_CLIPS[`win_${charId}`] = { url: `/assets/voices/win_${charId}.mp3?v=256`, fallbackText: text };
}
for (const charId of Object.keys(CHAR_CALLOUT_SUFFIX)) {
  VOICE_CLIPS[`beat_${charId}`] = { url: `/assets/voices/beat_${charId}.mp3?v=256`, fallbackText: '打！' };
}
for (const suffix of Object.values(CHAR_CALLOUT_SUFFIX)) {
  for (const [callout, text] of Object.entries(SIGNATURE_CALLOUT_TEXT)) {
    VOICE_CLIPS[`${callout}_${suffix}`] = { url: `/assets/voices/${callout}_${suffix}.mp3?v=256`, fallbackText: text };
  }
}

export function getCharacterVoManifest(charId) {
  const safeChar = charId && CHAR_CALLOUT_SUFFIX[charId] ? charId : 'hk_kungfu';
  const suffix = CHAR_CALLOUT_SUFFIX[safeChar];
  return [
    { clipKey: 'select', label: '🎭 選角出場', text: CHAR_SELECT_TEXT[safeChar], file: `select_${safeChar}.mp3` },
    { clipKey: 'win_round', label: '🏆 贏波金句', text: CHAR_WIN_TEXT[safeChar], file: `win_${safeChar}.mp3` },
    { clipKey: 'beat', label: '⚡ 壓大「打！」', text: '打！', file: `beat_${safeChar}.mp3` },
    { clipKey: 'tin_gow', label: '🀄 天九', text: SIGNATURE_CALLOUT_TEXT.tin_gow, file: `tin_gow_${suffix}.mp3` },
    { clipKey: 'dei_bat', label: '🀄 地八', text: SIGNATURE_CALLOUT_TEXT.dei_bat, file: `dei_bat_${suffix}.mp3` },
    { clipKey: 'yan_chat', label: '🀄 人七', text: SIGNATURE_CALLOUT_TEXT.yan_chat, file: `yan_chat_${suffix}.mp3` },
    { clipKey: 'woh_ng', label: '🀄 和五', text: SIGNATURE_CALLOUT_TEXT.woh_ng, file: `woh_ng_${suffix}.mp3` },
    { clipKey: 'double_tin', label: '✨ 雙天', text: SIGNATURE_CALLOUT_TEXT.double_tin, file: `double_tin_${suffix}.mp3` },
    { clipKey: 'double_dei', label: '✨ 雙地', text: SIGNATURE_CALLOUT_TEXT.double_dei, file: `double_dei_${suffix}.mp3` },
    { clipKey: 'double_gow', label: '✨ 雙九', text: SIGNATURE_CALLOUT_TEXT.double_gow, file: `double_gow_${suffix}.mp3` },
    { clipKey: 'double_bat', label: '✨ 雙八', text: SIGNATURE_CALLOUT_TEXT.double_bat, file: `double_bat_${suffix}.mp3` },
    { clipKey: 'supreme', label: '👑 至尊無敵', text: SIGNATURE_CALLOUT_TEXT.supreme, file: `supreme_${suffix}.mp3` },
    { clipKey: 'quartet', label: '🔥 賀四大', text: SIGNATURE_CALLOUT_TEXT.quartet, file: `quartet_${suffix}.mp3` },
  ];
}

// MIDI note helper -> Hz
function midi(n) {
  return 440 * Math.pow(2, (n - 69) / 12);
}

// 8-bar Hong Kong late-night neon lounge chord progression (MIDI notes)
const LOFI_PROGRESSION = [
  { root: 41, chord: [53, 57, 60, 64, 67] }, // Bar 0: Fmaj9
  { root: 40, chord: [52, 55, 59, 62, 67] }, // Bar 1: Em7(add11)
  { root: 38, chord: [50, 53, 57, 60, 64] }, // Bar 2: Dm9
  { root: 36, chord: [48, 52, 55, 59, 62] }, // Bar 3: Cmaj9
  { root: 45, chord: [57, 60, 64, 67, 71] }, // Bar 4: Am9
  { root: 38, chord: [50, 53, 57, 60, 64] }, // Bar 5: Dm9
  { root: 43, chord: [55, 59, 62, 65, 69] }, // Bar 6: G13
  { root: 36, chord: [48, 52, 55, 59, 64] }, // Bar 7: Cmaj7 (warm home)
];

// Sparse Cantonese C-major pentatonic lead phrases (MIDI notes across 8 bars x 16 steps = 128 steps)
// Lots of open space so it feels chill, nostalgic, and never repetitive on stream
const PENTATONIC_LEAD = {
  2: 76, 6: 79, 10: 76, 14: 74,
  18: 72, 24: 69,
  34: 72, 38: 74, 42: 76, 46: 74,
  50: 72, 58: 67,
  66: 76, 70: 79, 74: 81, 78: 79,
  82: 76, 86: 74, 90: 72,
  98: 74, 102: 76, 106: 74, 110: 72,
  114: 67, 120: 72,
};

function readBoolPref(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val === null) return fallback;
    return val === '1';
  } catch {
    return fallback;
  }
}

function readNumPref(key, fallback) {
  try {
    const val = Number(localStorage.getItem(key));
    if (Number.isFinite(val) && val >= 0 && val <= 1) return val;
    return fallback;
  } catch {
    return fallback;
  }
}

class SoundEngine {
  constructor() {
    this.bgmEnabled = readBoolPref('tg_bgm_on', true);
    this.sfxEnabled = readBoolPref('tg_sfx_on', true);
    this.voiceEnabled = readBoolPref('tg_voice_on', true);

    this.bgmVolume = readNumPref('tg_bgm_vol', 0.72);
    this.sfxVolume = readNumPref('tg_sfx_vol', 0.85);
    this.voiceVolume = readNumPref('tg_voice_vol', 0.95);

    this.ctx = null;
    this.masterComp = null;
    this.bgmBus = null;
    this.bgmDuck = null;
    this.bgmFilter = null;
    this.reverbSend = null;
    this.sfxBus = null;
    this.voiceBus = null;
    this.noiseBuffer = null;
    this.vinylNode = null;
    this.vinylGain = null;

    this.bgmTimer = null;
    this.bgmStep = 0;
    this.unlocked = false;
    this.onStateChange = null;
    this.onVoicePlay = null;

    this.voiceCache = new Map();
    this.voiceLoading = new Map();
    this.currentVoiceSource = null;
    this.currentHtmlAudio = null;
    this.voiceRequestId = 0;
    this.voicesPrewarmed = false;
    this.iosSessionPrimed = false;
    this.unlockBound = false;
  }

  /**
   * Mobile iOS Safari fix:
   * 1. Opt into 'playback' audioSession (iOS 17+) so sound plays even with hardware silent switch ON.
   * 2. Play a 1-sample silent Web Audio buffer + silent WAV <audio> inside touchstart/touchend/click.
   * 3. Handle BOTH 'suspended' and iOS 'interrupted' AudioContext states.
   */
  primeMobileAudioSession(ctx) {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch {}
    }

    if (ctx) {
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {}
    }

    if (!this.iosSessionPrimed && typeof Audio !== 'undefined') {
      this.iosSessionPrimed = true;
      try {
        // Tiny 44-byte valid silent PCM WAV to unlock iOS Safari media playback channel
        const silentWav = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        const a = new Audio(silentWav);
        a.setAttribute('playsinline', '');
        a.volume = 0.01;
        const p = a.play();
        if (p && typeof p.catch === 'function') p.catch(() => { this.iosSessionPrimed = false; });
      } catch {
        this.iosSessionPrimed = false;
      }
    }
  }

  ensureCtx(fromUserGesture = false) {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupMasterGraph(this.ctx);
      }
    }
    if (this.ctx) {
      if (fromUserGesture) {
        this.primeMobileAudioSession(this.ctx);
      }
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        this.ctx.resume().then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.unlocked = true;
            this.applyGains();
            this.prewarmVoices();
            if (this.bgmEnabled && !this.bgmTimer) {
              this.startBgmLoop();
            }
            this.onStateChange?.();
          }
        }).catch(() => {});
      } else if (this.ctx.state === 'running') {
        this.unlocked = true;
        this.prewarmVoices();
        if (this.bgmEnabled && !this.bgmTimer) {
          this.startBgmLoop();
        }
      }
    }
    return this.ctx;
  }

  setupMasterGraph(ctx) {
    // Master glue compressor -> destination
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.008;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);
    this.masterComp = comp;

    // Shared 2-second white noise buffer (for drums, vinyl crackle, bone slap transient)
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, len, sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = noiseBuf;

    // Warm Lo-Fi BGM Bus: bgmFilter -> bgmDuck -> bgmBus -> masterComp
    this.bgmBus = ctx.createGain();
    this.bgmDuck = ctx.createGain();
    this.bgmDuck.gain.value = 1.0;

    this.bgmFilter = ctx.createBiquadFilter();
    this.bgmFilter.type = 'lowpass';
    this.bgmFilter.frequency.value = 3100;
    this.bgmFilter.Q.value = 0.65;

    // Subtle procedural room reverb for lush Hong Kong lounge depth
    const convolver = ctx.createConvolver();
    const irLen = Math.floor(sampleRate * 1.35);
    const irBuf = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = irBuf.getChannelData(c);
      for (let i = 0; i < irLen; i++) {
        const decay = Math.pow(1 - i / irLen, 2.7);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    convolver.buffer = irBuf;

    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.24;

    this.bgmFilter.connect(this.bgmDuck);
    this.bgmFilter.connect(this.reverbSend);
    this.reverbSend.connect(convolver);
    convolver.connect(this.bgmDuck);
    this.bgmDuck.connect(this.bgmBus);
    this.bgmBus.connect(comp);

    // SFX Bus
    this.sfxBus = ctx.createGain();
    this.sfxBus.connect(comp);

    // Voice Bus with slight presence shelf so Cantonese callouts cut cleanly through Lo-Fi
    const voicePresence = ctx.createBiquadFilter();
    voicePresence.type = 'highshelf';
    voicePresence.frequency.value = 2600;
    voicePresence.gain.value = 3.2;

    this.voiceBus = ctx.createGain();
    this.voiceBus.connect(voicePresence);
    voicePresence.connect(comp);

    this.applyGains();
  }

  applyGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.bgmBus) {
      this.bgmBus.gain.setTargetAtTime(this.bgmEnabled ? this.bgmVolume : 0, now, 0.04);
    }
    if (this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVolume : 0, now, 0.02);
    }
    if (this.voiceBus) {
      this.voiceBus.gain.setTargetAtTime(this.voiceEnabled ? this.voiceVolume : 0, now, 0.02);
    }
  }

  bindAutoUnlock(onStateChange) {
    this.onStateChange = onStateChange;
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const unlock = () => {
      const ctx = this.ensureCtx(true);
      if (ctx) {
        ctx.resume().then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.unlocked = true;
            this.applyGains();
            this.prewarmVoices();
            if (this.bgmEnabled && !this.bgmTimer) {
              this.startBgmLoop();
            }
            this.onStateChange?.();
          }
        }).catch(() => {});
      }
    };

    // Keep lightweight capture listeners on touchstart, touchend, click, and keydown so
    // iOS Safari (which ignores pointerdown & re-interrupts AudioContext on backgrounding)
    // ALWAYS unlocks and recovers audio cleanly on the very next tap!
    window.addEventListener('touchstart', unlock, { passive: true, capture: true });
    window.addEventListener('touchend', unlock, { passive: true, capture: true });
    window.addEventListener('click', unlock, { passive: true, capture: true });
    window.addEventListener('keydown', unlock, { passive: true, capture: true });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ctx) {
        if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
          this.ctx.resume().then(() => {
            if (this.ctx?.state === 'running' && this.bgmEnabled && !this.bgmTimer) {
              this.startBgmLoop();
            }
          }).catch(() => {});
        }
      }
    });
  }

  // ---------- Volume & Toggle Controls ----------
  setBgmEnabled(flag) {
    this.bgmEnabled = Boolean(flag);
    try { localStorage.setItem('tg_bgm_on', this.bgmEnabled ? '1' : '0'); } catch {}
    if (this.bgmEnabled) {
      const ctx = this.ensureCtx();
      this.applyGains();
      if (ctx && ctx.state === 'running') this.startBgmLoop();
    } else {
      this.applyGains();
      this.stopBgmLoop();
    }
    this.onStateChange?.();
  }

  setSfxEnabled(flag) {
    this.sfxEnabled = Boolean(flag);
    try { localStorage.setItem('tg_sfx_on', this.sfxEnabled ? '1' : '0'); } catch {}
    if (this.sfxEnabled) this.ensureCtx();
    this.applyGains();
    this.onStateChange?.();
  }

  setVoiceEnabled(flag) {
    this.voiceEnabled = Boolean(flag);
    try { localStorage.setItem('tg_voice_on', this.voiceEnabled ? '1' : '0'); } catch {}
    if (this.voiceEnabled) {
      this.ensureCtx();
      this.prewarmVoices();
    }
    this.applyGains();
    this.onStateChange?.();
  }

  setBgmVolume(val) {
    this.bgmVolume = Math.max(0, Math.min(1, Number(val) || 0));
    try { localStorage.setItem('tg_bgm_vol', String(this.bgmVolume)); } catch {}
    if (this.bgmVolume > 0 && !this.bgmEnabled) this.bgmEnabled = true;
    this.applyGains();
    this.onStateChange?.();
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(val) || 0));
    try { localStorage.setItem('tg_sfx_vol', String(this.sfxVolume)); } catch {}
    if (this.sfxVolume > 0 && !this.sfxEnabled) this.sfxEnabled = true;
    this.applyGains();
    this.onStateChange?.();
  }

  setVoiceVolume(val) {
    this.voiceVolume = Math.max(0, Math.min(1, Number(val) || 0));
    try { localStorage.setItem('tg_voice_vol', String(this.voiceVolume)); } catch {}
    if (this.voiceVolume > 0 && !this.voiceEnabled) this.voiceEnabled = true;
    this.applyGains();
    this.onStateChange?.();
  }

  // ---------- Mastered Hong Kong Midnight Lo-Fi Sequencer ----------
  startVinylBed() {
    if (!this.ctx || !this.bgmFilter || this.vinylNode) return;
    const ctx = this.ctx;
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 4;
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    // Warm pink-ish room hiss + occasional gentle vinyl crackle ticks
    let b0 = 0; let b1 = 0; let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      let s = (b0 + b1 + b2) * 0.14;
      if (Math.random() < 0.00022) {
        s += (Math.random() * 2 - 1) * 0.65;
      }
      data[i] = s;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1850;
    hp.Q.value = 0.55;

    const g = ctx.createGain();
    g.gain.value = 0.032;

    src.connect(hp);
    hp.connect(g);
    g.connect(this.bgmFilter);
    src.start();

    this.vinylNode = src;
    this.vinylGain = g;
  }

  stopVinylBed() {
    if (this.vinylNode) {
      try { this.vinylNode.stop(); } catch {}
      this.vinylNode.disconnect();
      this.vinylNode = null;
    }
    if (this.vinylGain) {
      this.vinylGain.disconnect();
      this.vinylGain = null;
    }
  }

  startBgmLoop() {
    if (this.bgmTimer || !this.bgmEnabled) return;
    this.startVinylBed();
    const sixteenthMs = 192; // ~78.1 BPM chill Hong Kong midnight lo-fi

    this.bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.bgmStep % 128;
      const bar = Math.floor(step / 16);
      const beatStep = step % 16;
      const swingSec = (beatStep % 2 === 1) ? 0.022 : 0;
      const t = this.ctx.currentTime + 0.025 + swingSec;
      const chordObj = LOFI_PROGRESSION[bar];

      // 1. Lush Rhodes Electric Piano chord strum on downbeat & soft syncopated re-voicing
      if (beatStep === 0) {
        this.playRhodesChord(chordObj.chord, t, 2.55, 0.056);
      } else if (beatStep === 10 && bar % 2 === 1) {
        this.playRhodesChord(chordObj.chord.slice(1), t, 1.05, 0.032);
      }

      // 2. Warm Lo-Fi Sub-Bass on downbeat and groovy pickup
      if (beatStep === 0) {
        this.playSubBass(midi(chordObj.root), t, 1.45, 0.145);
      } else if (beatStep === 10) {
        this.playSubBass(midi(chordObj.root + 7), t, 0.72, 0.095);
      }

      // 3. Laid-back Swung Lo-Fi Drum Kit
      if (beatStep === 0 || beatStep === 10 || (beatStep === 7 && bar % 2 === 0)) {
        this.playLofiKick(t, beatStep === 0 ? 0.24 : 0.16);
      }
      if (beatStep === 4 || beatStep === 12) {
        this.playLofiSnare(t, 0.115);
      }
      if (beatStep % 2 === 0) {
        const accent = beatStep % 4 === 0 ? 0.032 : 0.021;
        this.playLofiHat(t, accent);
      }

      // 4. Sparse Cantonese Pentatonic Lead (Guzheng/Vibraphone hybrid floating above chords)
      const leadMidi = PENTATONIC_LEAD[step];
      if (leadMidi) {
        this.playPentatonicBell(midi(leadMidi), t, 1.1, 0.058);
      }

      this.bgmStep += 1;
    }, sixteenthMs);
  }

  stopBgmLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stopVinylBed();
  }

  playRhodesChord(midiNotes, startTime, duration, noteGain) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter) return;

    midiNotes.forEach((n, idx) => {
      const t = startTime + idx * 0.026; // gentle human rolled chord strum
      const freq = midi(n);
      // Slight vintage tape pitch drift (-3 to +3 cents)
      const detune = (Math.random() - 0.5) * 6;

      // Warm sine body + soft Rhodes bell tine (3rd harmonic)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g1 = ctx.createGain();
      const g2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);
      osc1.detune.setValueAtTime(detune, t);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, t);
      osc2.detune.setValueAtTime(detune * 1.4, t);

      g1.gain.setValueAtTime(0.0005, t);
      g1.gain.linearRampToValueAtTime(noteGain, t + 0.025);
      g1.gain.exponentialRampToValueAtTime(0.0008, t + duration);

      g2.gain.setValueAtTime(0.0005, t);
      g2.gain.linearRampToValueAtTime(noteGain * 0.24, t + 0.012);
      g2.gain.exponentialRampToValueAtTime(0.0005, t + 0.34);

      osc1.connect(g1).connect(this.bgmFilter);
      osc2.connect(g2).connect(this.bgmFilter);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + duration + 0.04);
      osc2.stop(t + 0.38);
    });
  }

  playSubBass(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter) return;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    lp.type = 'lowpass';
    lp.frequency.value = 260;

    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(lp).connect(g).connect(this.bgmFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  playLofiKick(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.13);

    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.22);

    osc.connect(g).connect(this.bgmFilter);
    osc.start(startTime);
    osc.stop(startTime + 0.24);
  }

  playLofiSnare(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter || !this.noiseBuffer) return;
    // Dusty filtered brush snare
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.13);

    src.connect(bp).connect(g).connect(this.bgmFilter);
    src.start(startTime, Math.random() * 0.8, 0.15);

    // Subtle warm body thump
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, startTime);
    body.frequency.exponentialRampToValueAtTime(110, startTime + 0.06);
    bg.gain.setValueAtTime(peakGain * 0.55, startTime);
    bg.gain.exponentialRampToValueAtTime(0.001, startTime + 0.07);
    body.connect(bg).connect(this.bgmFilter);
    body.start(startTime);
    body.stop(startTime + 0.08);
  }

  playLofiHat(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;

    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, startTime);
    g.gain.exponentialRampToValueAtTime(0.0005, startTime + 0.045);

    src.connect(hp).connect(g).connect(this.bgmFilter);
    src.start(startTime, Math.random() * 1.2, 0.055);
  }

  playPentatonicBell(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter) return;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, startTime);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, startTime);
    lp.frequency.exponentialRampToValueAtTime(680, startTime + duration);

    g.gain.setValueAtTime(0.0008, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

    osc.connect(lp);
    harm.connect(lp);
    lp.connect(g).connect(this.bgmFilter);

    osc.start(startTime);
    harm.start(startTime);
    osc.stop(startTime + duration + 0.03);
    harm.stop(startTime + duration + 0.03);
  }

  // ---------- Cantonese Character Voice Player (Pre-Cached Studio MP3 + BGM Ducking) ----------
  prewarmVoices() {
    if (this.voicesPrewarmed || !this.voiceEnabled || !this.ctx) return;
    this.voicesPrewarmed = true;
    // Prewarm the 8 character select clips first for instant Street Fighter front-page response
    for (const charId of Object.keys(CHAR_SELECT_TEXT)) {
      this.loadVoiceBuffer(`select_${charId}`).catch(() => {});
    }
  }

  async loadVoiceBuffer(clipKey) {
    if (this.voiceCache.has(clipKey)) return this.voiceCache.get(clipKey);
    if (this.voiceLoading.has(clipKey)) return this.voiceLoading.get(clipKey);
    const meta = VOICE_CLIPS[clipKey];
    if (!meta || !this.ctx) return null;

    const promise = fetch(meta.url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((buf) => this.ctx.decodeAudioData(buf))
      .then((decoded) => {
        this.voiceCache.set(clipKey, decoded);
        this.voiceLoading.delete(clipKey);
        return decoded;
      })
      .catch(() => {
        this.voiceLoading.delete(clipKey);
        return null;
      });

    this.voiceLoading.set(clipKey, promise);
    return promise;
  }

  duckBgmFor(seconds) {
    if (!this.ctx || !this.bgmDuck) return;
    const now = this.ctx.currentTime;
    this.bgmDuck.gain.cancelScheduledValues(now);
    this.bgmDuck.gain.setTargetAtTime(0.45, now, 0.03);
    this.bgmDuck.gain.setTargetAtTime(1.0, now + Math.max(0.35, seconds), 0.18);
  }

  stopCurrentVoice() {
    this.voiceRequestId += 1;
    if (this.currentVoiceSource) {
      try { this.currentVoiceSource.stop(); } catch {}
      this.currentVoiceSource = null;
    }
    if (this.currentHtmlAudio) {
      try { this.currentHtmlAudio.pause(); } catch {}
      this.currentHtmlAudio = null;
    }
  }

  async playVoice(clipKey, charId = null) {
    if (!this.voiceEnabled || this.voiceVolume <= 0) return 0;
    const safeChar = charId && CHAR_CALLOUT_SUFFIX[charId] ? charId : 'hk_kungfu';

    let resolvedKey = clipKey;

    if (clipKey === 'select') {
      resolvedKey = `select_${safeChar}`;
    } else if (clipKey === 'win_round') {
      resolvedKey = `win_${safeChar}`;
    } else if (clipKey === 'beat') {
      resolvedKey = `beat_${safeChar}`;
    } else if (SIGNATURE_CALLOUT_TEXT[clipKey]) {
      resolvedKey = `${clipKey}_${CHAR_CALLOUT_SUFFIX[safeChar]}`;
    }

    const meta = VOICE_CLIPS[resolvedKey];
    if (!meta) return 0;

    // Monotonic request ID prevents slow-loading older clips from playing out-of-order on top of newer actors!
    const reqId = ++this.voiceRequestId;

    const ctx = this.ensureCtx();
    if (ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
      try { await ctx.resume(); } catch {}
    }
    if (reqId !== this.voiceRequestId) return 0;

    const baseRate = 1.0;

    // Try Web Audio decoded buffer first (lowest latency + BGM ducking)
    if (ctx && ctx.state === 'running' && this.voiceBus) {
      const buffer = await this.loadVoiceBuffer(resolvedKey);
      if (reqId !== this.voiceRequestId) return 0;
      if (buffer) {
        if (this.currentVoiceSource) {
          try { this.currentVoiceSource.stop(); } catch {}
          this.currentVoiceSource = null;
        }
        if (this.currentHtmlAudio) {
          try { this.currentHtmlAudio.pause(); } catch {}
          this.currentHtmlAudio = null;
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = baseRate;
        src.connect(this.voiceBus);
        src.onended = () => {
          if (this.currentVoiceSource === src) this.currentVoiceSource = null;
        };
        this.currentVoiceSource = src;
        const durSec = buffer.duration / baseRate;
        this.duckBgmFor(durSec);
        src.start(ctx.currentTime + 0.01);
        this.onVoicePlay?.({ clipKey, charId: safeChar, durationSec: durSec });
        return durSec;
      }
    }

    // Mobile HTML5 <audio> fallback (works on iOS Safari even if AudioContext was interrupted/decoding failed)
    if (typeof Audio !== 'undefined') {
      try {
        if (reqId !== this.voiceRequestId) return 0;
        if (this.currentVoiceSource) {
          try { this.currentVoiceSource.stop(); } catch {}
          this.currentVoiceSource = null;
        }
        if (this.currentHtmlAudio) {
          this.currentHtmlAudio.pause();
          this.currentHtmlAudio = null;
        }
        const audioEl = new Audio(meta.url);
        audioEl.setAttribute('playsinline', '');
        audioEl.volume = Math.max(0, Math.min(1, this.voiceVolume));
        audioEl.playbackRate = baseRate;
        this.currentHtmlAudio = audioEl;
        await audioEl.play();
        const durSec = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 1.5;
        this.onVoicePlay?.({ clipKey, charId: safeChar, durationSec: durSec });
        return durSec;
      } catch {}
    }

    // Final speechSynthesis fallback
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (reqId !== this.voiceRequestId) return 0;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(meta.fallbackText);
        utter.lang = 'zh-HK';
        utter.rate = 1.12;
        utter.volume = this.voiceVolume;
        window.speechSynthesis.speak(utter);
        return 1.5;
      } catch {}
    }
    return 0;
  }

  // ---------- Tactile Game Sound Effects ----------
  playTileClack() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;

    // 1. Crisp filtered noise crack (real ivory/bone contact transient)
    if (this.noiseBuffer) {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now);
      bp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.32, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      nSrc.connect(bp).connect(ng).connect(this.sfxBus);
      nSrc.start(now, Math.random() * 0.5, 0.038);
    }

    // 2. Woody resonant body slap
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.072);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.088);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.095);

    // 3. High bone overtone click
    const click = ctx.createOscillator();
    const cGain = ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(2250, now);
    click.frequency.exponentialRampToValueAtTime(720, now + 0.028);
    cGain.gain.setValueAtTime(0.22, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);
    click.connect(cGain).connect(this.sfxBus);
    click.start(now);
    click.stop(now + 0.038);
  }

  playDealTick(index = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;
    const freq = 1150 + index * 65;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.42, now + 0.036);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.048);
  }

  playDiscardThud() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Felt slide whisper
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 950;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.12, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      src.connect(lp).connect(ng).connect(this.sfxBus);
      src.start(now, Math.random() * 0.5, 0.09);
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.09);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playSweepWhoosh() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(1650, now + 0.18);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.36);
    bp.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    src.connect(bp).connect(g).connect(this.sfxBus);
    src.start(now, 0.1, 0.4);
  }

  playTimerTick(urgent = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(urgent ? 1320 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 780 : 540, now + 0.045);
    g.gain.setValueAtTime(urgent ? 0.18 : 0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playTrickWin() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.17, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.28);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.3);
    });
  }

  playFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.24, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.48);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.5);
    });
  }

  playChatPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running' || !this.sfxBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.055);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const sound = new SoundEngine();
