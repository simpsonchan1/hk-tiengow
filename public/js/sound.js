/**
 * Cantonese Parlor Audio Engine (Web Audio API — zero external audio dependencies)
 * Includes:
 *   1. Warm Cantonese Pentatonic Tea-House BGM (古箏/琵琶五聲音階背景音樂)
 *   2. Crisp, punchy bone-domino clack, discard slide, trick chime, and 至尊/四大 fanfare SFX
 *   3. Automatic browser AudioContext unlock on first user interaction
 */

// C-major / Cantonese Guangdong pentatonic melody (Hz): C4, D4, E4, G4, A4, C5, D5, E5, G5
const NOTE = {
  G3: 196.0, A3: 220.0, C4: 261.63, D4: 293.66, E4: 329.63,
  G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99,
};

// Relaxing 32-step nostalgic Hong Kong tea-house melody (inspired by Guangdong folk pentatonic phrasing)
const MELODY_SEQ = [
  NOTE.E5, null, NOTE.G5, NOTE.E5, NOTE.D5, null, NOTE.C5, NOTE.A4,
  NOTE.G4, null, NOTE.A4, NOTE.C5, NOTE.D5, null, null, null,
  NOTE.E5, NOTE.D5, NOTE.C5, NOTE.A4, NOTE.G4, null, NOTE.E4, NOTE.G4,
  NOTE.A4, null, NOTE.G4, NOTE.E4, NOTE.D4, null, NOTE.C4, null,
  NOTE.C5, null, NOTE.D5, NOTE.E5, NOTE.G5, null, NOTE.E5, NOTE.D5,
  NOTE.C5, NOTE.A4, NOTE.G4, NOTE.A4, NOTE.C5, null, null, null,
  NOTE.A4, NOTE.C5, NOTE.D5, NOTE.E5, NOTE.D5, null, NOTE.C5, NOTE.A4,
  NOTE.G4, null, NOTE.A4, NOTE.G4, NOTE.E4, null, NOTE.C4, null,
];

const BASS_SEQ = [
  NOTE.C4, null, null, null, NOTE.G3, null, null, null,
  NOTE.G3, null, null, null, NOTE.A3, null, null, null,
  NOTE.A3, null, null, null, NOTE.G3, null, null, null,
  NOTE.A3, null, null, null, NOTE.C4, null, null, null,
  NOTE.C4, null, null, null, NOTE.G3, null, null, null,
  NOTE.A3, null, null, null, NOTE.C4, null, null, null,
  NOTE.A3, null, null, null, NOTE.G3, null, null, null,
  NOTE.G3, null, null, null, NOTE.C4, null, null, null,
];

class SoundEngine {
  constructor() {
    this.sfxEnabled = true;
    this.bgmEnabled = true;
    this.ctx = null;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.unlocked = false;
    this.onStateChange = null;
  }

  ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this.unlocked = true;
        if (this.bgmEnabled && !this.bgmTimer) {
          this.startBgmLoop();
        }
        this.onStateChange?.();
      }).catch(() => {});
    } else if (this.ctx && this.ctx.state === 'running') {
      this.unlocked = true;
    }
    return this.ctx;
  }

  /**
   * Call once on page load to unlock audio seamlessly on the very first click/keydown.
   */
  bindAutoUnlock(onStateChange) {
    this.onStateChange = onStateChange;
    const unlock = () => {
      const ctx = this.ensureCtx();
      if (ctx) {
        ctx.resume().then(() => {
          this.unlocked = true;
          if (this.bgmEnabled && !this.bgmTimer) {
            this.startBgmLoop();
          }
          this.onStateChange?.();
        }).catch(() => {});
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  setBgmEnabled(flag) {
    this.bgmEnabled = Boolean(flag);
    if (this.bgmEnabled) {
      const ctx = this.ensureCtx();
      if (ctx && ctx.state === 'running') {
        this.startBgmLoop();
      }
    } else {
      this.stopBgmLoop();
    }
    this.onStateChange?.();
  }

  setSfxEnabled(flag) {
    this.sfxEnabled = Boolean(flag);
    if (this.sfxEnabled) this.ensureCtx();
    this.onStateChange?.();
  }

  startBgmLoop() {
    if (this.bgmTimer || !this.bgmEnabled) return;
    const stepMs = 340; // relaxed Hong Kong tea-house tempo (~88 BPM eighth notes)
    this.bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.bgmStep % MELODY_SEQ.length;
      const melodyFreq = MELODY_SEQ[idx];
      const bassFreq = BASS_SEQ[idx];

      if (melodyFreq) this.playGuzhengPluck(melodyFreq, 0.095, 0.72);
      if (bassFreq) this.playWarmPad(bassFreq / 2, 0.055, 1.25);
      // Soft bamboo woodblock pulse on gentle beats
      if (idx % 4 === 0) this.playWoodblockTick(idx % 8 === 0 ? 740 : 580, 0.028);

      this.bgmStep += 1;
    }, stepMs);
  }

  stopBgmLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playGuzhengPluck(freq, peakGain = 0.09, duration = 0.7) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;

    // Plucked string: fundamental triangle + soft 2nd harmonic sine
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  playWarmPad(freq, peakGain = 0.05, duration = 1.2) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playWoodblockTick(freq = 640, peakGain = 0.028) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.045);
    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // ---------- Game Sound Effects ----------
  playTileClack() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Punchy Cantonese mahjong / domino slap (two layered resonant snaps)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.075);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);

    // High bone click overtone
    const click = ctx.createOscillator();
    const cGain = ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(2100, now);
    click.frequency.exponentialRampToValueAtTime(680, now + 0.03);
    cGain.gain.setValueAtTime(0.22, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    click.connect(cGain).connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.04);
  }

  playDiscardThud() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.09);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playTrickWin() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.18, now + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.32);
    });
  }

  playFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.24, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.52);
    });
  }

  playChatPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const sound = new SoundEngine();
