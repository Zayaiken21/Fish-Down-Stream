class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastSplash = 0;
  private lastSave = 0;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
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
