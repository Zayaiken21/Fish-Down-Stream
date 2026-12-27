import type { BiomeId } from './types';

export type MusicScene = 'none' | 'menu' | 'gameplay';

const SCALE_NOTES: Record<BiomeId, number[]> = {
  // Heroic D minor pentatonic / Dorian flavors
  tropical: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99],
  canyon: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 622.25, 698.46],
  arctic: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0],
  // Warm golden sunset geothermal springs
  volcano: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
  // Mystical emerald Dorian for Biolume Jungle
  jungle: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25],
  // Shimmering royal Lydian for Coral Kingdom
  coral: [261.63, 329.63, 369.99, 392.0, 493.88, 523.25, 659.25, 739.99],
  // Delicate Hirajoshi-inspired major pentatonic for Sakura Falls
  sakura: [293.66, 329.63, 440.0, 493.88, 587.33, 659.25, 880.0, 987.77],
  // Ethereal sparkling mixolydian for Starlight Fjord
  aurora: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 698.46, 880.0],
  // Uplifting sunny F major pentatonic for Sky Terraces
  meadow: [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0],
  // Breezy golden island major for Pearl Atoll
  pearl: [329.63, 369.99, 440.0, 493.88, 554.37, 659.25, 739.99, 880.0],
  // Sparkling echo limestone cavern pentatonic for Crystal Cenote
  cenote: [293.66, 349.23, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0],
  // Majestic sweeping deep blue Dorian for Cobalt Canyon
  abyssal_canyon: [246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
  // Warm radiant golden sea-cave Lydian for Honeycomb Grotto
  amber_grotto: [261.63, 329.63, 392.0, 493.88, 554.37, 587.33, 659.25, 783.99],
  // Shimmering crystal harp major 9th for Opal Sea Caves
  opal_trench: [329.63, 392.0, 493.88, 554.37, 659.25, 739.99, 783.99, 987.77],
};

const BASS_LINES: Record<BiomeId, number[]> = {
  tropical: [73.42, 73.42, 87.31, 73.42, 98.0, 98.0, 87.31, 110.0],
  canyon: [65.41, 65.41, 77.78, 65.41, 87.31, 87.31, 77.78, 98.0],
  arctic: [82.41, 82.41, 98.0, 82.41, 110.0, 110.0, 98.0, 123.47],
  volcano: [65.41, 65.41, 73.42, 82.41, 98.0, 82.41, 73.42, 98.0],
  jungle: [61.74, 61.74, 73.42, 61.74, 82.41, 82.41, 92.5, 73.42],
  coral: [65.41, 65.41, 82.41, 98.0, 92.5, 92.5, 82.41, 123.47],
  sakura: [73.42, 82.41, 98.0, 110.0, 73.42, 82.41, 123.47, 110.0],
  aurora: [87.31, 87.31, 110.0, 98.0, 116.54, 110.0, 98.0, 87.31],
  meadow: [87.31, 98.0, 110.0, 87.31, 130.81, 110.0, 98.0, 87.31],
  pearl: [82.41, 92.5, 110.0, 123.47, 82.41, 110.0, 92.5, 123.47],
  cenote: [73.42, 87.31, 98.0, 110.0, 87.31, 73.42, 98.0, 110.0],
  abyssal_canyon: [61.74, 73.42, 82.41, 98.0, 73.42, 82.41, 110.0, 98.0],
  amber_grotto: [65.41, 82.41, 98.0, 110.0, 82.41, 98.0, 123.47, 110.0],
  opal_trench: [82.41, 98.0, 123.47, 110.0, 98.0, 82.41, 110.0, 123.47],
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private lastSplash = 0;
  private lastSave = 0;

  // Dynamic Web Audio soundtrack sequencer state
  private musicScene: MusicScene = 'none';
  private musicBiome: BiomeId = 'tropical';
  private seqTimer: number | null = null;
  private seqStep = 0;
  private masterMusicGain: GainNode | null = null;
  private waveSource: AudioBufferSourceNode | null = null;
  private waveGain: GainNode | null = null;
  private intensity = 1; // 1 = standard, up to 1.35 during intense action

  setMuted(muted: boolean) {
    this.muted = muted;
    this.updateMusicVolume();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.updateMusicVolume();
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  setIntensity(level: number) {
    this.intensity = Math.max(0.8, Math.min(1.4, level));
  }

  private updateMusicVolume() {
    if (!this.ctx || !this.masterMusicGain) return;
    const target = !this.muted && this.musicEnabled && this.musicScene !== 'none' ? 0.55 : 0.0001;
    try {
      this.masterMusicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterMusicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    } catch {
      // Ignore audio ramp errors on closed context
    }
    if (this.waveGain && this.ctx) {
      const waveTarget =
        !this.muted && this.musicEnabled && this.musicScene === 'menu' ? 0.045 : 0.015;
      try {
        this.waveGain.gain.setTargetAtTime(waveTarget, this.ctx.currentTime, 0.15);
      } catch {
        // Ignore
      }
    }
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterMusicGain = this.ctx.createGain();
      this.masterMusicGain.gain.value = 0.0001;
      this.masterMusicGain.connect(this.ctx.destination);
      this.startOceanBed();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.updateMusicVolume();
    if (this.musicScene !== 'none' && this.seqTimer === null) {
      this.startSequencer();
    }
  }

  setMusicScene(scene: MusicScene, biome: BiomeId = 'tropical') {
    const changed = this.musicScene !== scene || this.musicBiome !== biome;
    this.musicScene = scene;
    this.musicBiome = biome;
    if (changed) {
      this.seqStep = 0;
    }
    this.updateMusicVolume();
    if (scene === 'none') {
      this.stopSequencer();
    } else if (this.ctx && this.seqTimer === null) {
      this.startSequencer();
    }
  }

  private startOceanBed() {
    if (!this.ctx || !this.masterMusicGain || this.waveSource) return;
    try {
      const len = this.ctx.sampleRate * 3;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown/pinkish surf texture
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
        data[i] *= 2.8;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      // Gentle rolling wave LFO
      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const gain = this.ctx.createGain();
      gain.gain.value = 0.035;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterMusicGain);
      src.start();
      this.waveSource = src;
      this.waveGain = gain;
    } catch {
      // Ignore if AudioContext cannot start surf loop
    }
  }

  private startSequencer() {
    if (this.seqTimer !== null || typeof window === 'undefined') return;
    // 132 BPM driving 16th-note pulse (~113ms per 16th step)
    this.seqTimer = window.setInterval(() => {
      if (
        !this.ctx ||
        this.ctx.state !== 'running' ||
        this.muted ||
        !this.musicEnabled ||
        !this.masterMusicGain
      ) {
        return;
      }
      if (this.musicScene === 'gameplay') {
        this.playGameplayStep(this.seqStep++);
      } else if (this.musicScene === 'menu') {
        this.playMenuStep(this.seqStep++);
      }
    }, 115);
  }

  private stopSequencer() {
    if (this.seqTimer !== null) {
      clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
  }

  private musicNote(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    filterFreq = 1800,
    endFreq?: number
  ) {
    if (!this.ctx || !this.masterMusicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterMusicGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private musicHat(volume = 0.045, duration = 0.045) {
    if (!this.ctx || !this.masterMusicGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5200, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterMusicGain);
    src.start(now);
  }

  private playGameplayStep(step: number) {
    const s = step % 32;
    const barBeat = s % 8;
    const scale = SCALE_NOTES[this.musicBiome];
    const bassLine = BASS_LINES[this.musicBiome];
    const bassIdx = Math.floor(s / 4) % bassLine.length;
    const volScale = 0.85 + (this.intensity - 1) * 0.6;

    // Punchy four-on-the-floor kick drum
    if (s % 4 === 0) {
      this.musicNote(148, 0.14, 'sine', 0.28 * volScale, 260, 42);
    }
    // Crisp snare/clap snap on beats 2 & 4
    if (s % 8 === 4) {
      this.musicHat(0.11 * volScale, 0.09);
      this.musicNote(210, 0.07, 'triangle', 0.09 * volScale, 900, 110);
    }
    // Driving offbeat hi-hats
    if (s % 2 === 1) {
      this.musicHat((s % 4 === 2 ? 0.06 : 0.036) * volScale, 0.04);
    }

    // Pumping syncopated synth bassline
    if (s % 2 === 0) {
      const octaveBoost = barBeat === 6 ? 2 : 1;
      const bassFreq = bassLine[bassIdx] * octaveBoost;
      this.musicNote(
        bassFreq,
        0.16,
        this.musicBiome === 'canyon' ? 'sawtooth' : 'triangle',
        0.15 * volScale,
        this.musicBiome === 'arctic' ? 520 : 680
      );
    }

    // Urgent sparkling arpeggio melody
    const arpPattern = [0, 2, 3, 5, 4, 2, 6, 3, 0, 3, 5, 7, 5, 4, 2, 1];
    if (s % 2 === 0 || (this.intensity > 1.1 && s % 4 === 3)) {
      const note = scale[arpPattern[s % arpPattern.length]];
      const wave: OscillatorType =
        this.musicBiome === 'arctic'
          ? 'sine'
          : this.musicBiome === 'canyon'
            ? 'sawtooth'
            : 'triangle';
      this.musicNote(note, 0.18, wave, 0.068 * volScale, 2400);
    }

    // Heroic counter-chord stabs on bar starts
    if (s === 0 || s === 16) {
      this.musicNote(scale[0] * 0.5, 0.55, 'sawtooth', 0.045, 700);
      this.musicNote(scale[3] * 0.5, 0.55, 'triangle', 0.045, 900);
    }
  }

  private playMenuStep(step: number) {
    // Lush serene tropical lagoon chord shimmer on the homescreen
    const s = step % 32;
    const scale = SCALE_NOTES.tropical;
    if (s === 0 || s === 16) {
      const root = s === 0 ? scale[0] * 0.5 : scale[2] * 0.5;
      this.musicNote(root, 1.5, 'sine', 0.075, 650);
      this.musicNote(root * 1.5, 1.4, 'triangle', 0.045, 800);
    }
    if (s % 4 === 0) {
      const idx = (s / 4) % scale.length;
      this.musicNote(scale[idx], 0.42, 'sine', 0.032, 1500);
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume = 0.08, filterFreq = 800, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(now);
  }

  click() {
    this.unlock();
    this.tone(520, 680, 0.06, 'triangle', 0.05);
  }

  bubblePop() {
    this.tone(240, 620, 0.14, 'sine', 0.09);
    this.tone(420, 880, 0.11, 'sine', 0.05, 0.03);
  }

  bomb() {
    this.noise(0.32, 0.18, 420);
    this.tone(150, 42, 0.28, 'sawtooth', 0.1);
  }

  plant() {
    this.tone(280, 560, 0.12, 'triangle', 0.06);
    this.tone(360, 720, 0.1, 'sine', 0.04, 0.04);
  }

  harpoon() {
    this.tone(760, 220, 0.13, 'sawtooth', 0.06);
    this.noise(0.08, 0.06, 2200);
  }

  fan() {
    this.noise(0.22, 0.07, 1400);
    this.tone(220, 340, 0.16, 'sine', 0.04);
  }

  freeze() {
    this.tone(980, 1480, 0.18, 'sine', 0.06);
    this.tone(1320, 1760, 0.16, 'triangle', 0.04, 0.04);
  }

  vortex() {
    this.tone(260, 640, 0.22, 'sine', 0.07);
    this.tone(390, 820, 0.24, 'triangle', 0.04, 0.05);
  }

  net() {
    this.tone(220, 440, 0.12, 'triangle', 0.07);
  }

  netBounce() {
    this.tone(320, 580, 0.09, 'sine', 0.05);
  }

  splash() {
    const now = performance.now();
    if (now - this.lastSplash < 140) return;
    this.lastSplash = now;
    this.noise(0.09, 0.035, 1600);
  }

  fishSaved(combo = 1) {
    const now = performance.now();
    if (now - this.lastSave < 65) return;
    this.lastSave = now;
    const base = 520 + Math.min(combo, 14) * 32;
    this.tone(base, base * 1.25, 0.12, 'sine', 0.065);
  }

  fishLost() {
    this.tone(280, 120, 0.11, 'square', 0.028);
  }

  coin() {
    this.tone(880, 1175, 0.08, 'sine', 0.07);
    this.tone(1175, 1568, 0.12, 'triangle', 0.06, 0.05);
  }

  switchOn() {
    this.tone(440, 660, 0.12, 'triangle', 0.07);
    this.tone(660, 880, 0.18, 'sine', 0.07, 0.08);
  }

  win() {
    this.tone(523.25, 523.25, 0.14, 'triangle', 0.08, 0);
    this.tone(659.25, 659.25, 0.14, 'triangle', 0.08, 0.11);
    this.tone(783.99, 783.99, 0.16, 'triangle', 0.08, 0.22);
    this.tone(1046.5, 1046.5, 0.34, 'sine', 0.09, 0.34);
  }

  lose() {
    this.tone(392, 349.23, 0.18, 'triangle', 0.07, 0);
    this.tone(329.63, 261.63, 0.32, 'sawtooth', 0.05, 0.16);
  }
}

export const sound = new SoundEngine();
