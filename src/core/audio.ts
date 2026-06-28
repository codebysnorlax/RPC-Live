export class AudioSystem {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  compressor: DynamicsCompressorNode | null = null;
  reverb: ConvolverNode | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Master gain — lower volume for softness
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.45;

      // Soft compressor — gentle limiting, not aggressive
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -24;
      this.compressor.knee.value = 40;       // Wide knee = very soft
      this.compressor.ratio.value = 4;       // Low ratio = natural, not pumping
      this.compressor.attack.value = 0.02;   // Slower attack = no click suppression artifacts
      this.compressor.release.value = 0.5;

      // Reverb for warmth and space
      this.reverb = this._createReverb(1.8); // 1.8s decay

      // Signal chain: masterGain → reverb → compressor → output
      this.masterGain.connect(this.reverb);
      this.reverb.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /** Synthesize a soft impulse response for reverb */
  private _createReverb(decaySeconds: number): ConvolverNode {
    const ctx = this.ctx!;
    const convolver = ctx.createConvolver();
    const rate = ctx.sampleRate;
    const length = rate * decaySeconds;
    const impulse = ctx.createBuffer(2, length, rate);

    for (let c = 0; c < 2; c++) {
      const channel = impulse.getChannelData(c);
      for (let i = 0; i < length; i++) {
        // Exponential decay with noise — simulates a small warm room
        channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
      }
    }

    convolver.buffer = impulse;
    return convolver;
  }

  /**
   * Play two detuned oscillators together for a warm, smooth collision sound.
   * No sharp attack — uses a slow fade-in even at high volumes.
   */
  playCollision(
    volume: number,
    theme: 'arcade' | 'smooth' | 'calm' = 'smooth'
  ) {
    if (!this.ctx || !this.masterGain || volume <= 0) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (theme === 'arcade') {
      // Keep arcade punchy but less sharp than before
      this._playOsc('square', 280, 90, now, 0.12, 0.06 * volume, ctx);
    } else if (theme === 'smooth') {
      // Two detuned sine waves → warm, round thud
      this._playOsc('sine', 320, 110, now, 0.18, 0.12 * volume, ctx);
      this._playOsc('sine', 325, 108, now, 0.18, 0.08 * volume, ctx); // slight detune
    } else {
      // Calm: very low, slow, barely-there breath
      this._playOsc('sine', 160, 130, now, 0.35, 0.04 * volume, ctx);
      this._playOsc('sine', 162, 129, now, 0.35, 0.03 * volume, ctx);
    }
  }

  /**
   * Play a musical conversion chime — layered harmonics, smooth attack.
   * Frequencies form a soft major chord.
   */
  playConversion(
    type: string,
    volume: number,
    theme: 'arcade' | 'smooth' | 'calm' = 'smooth'
  ) {
    if (!this.ctx || !this.masterGain || volume <= 0) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Root frequencies — C4, E4, G4 for a major triad feel
    const rootFreq =
      type === 'rock' ? 261.63 : type === 'paper' ? 329.63 : 392.0;

    if (theme === 'arcade') {
      this._playOsc('sawtooth', rootFreq * 2, rootFreq * 3, now, 0.14, 0.08 * volume, ctx);
    } else if (theme === 'smooth') {
      // Fundamental + octave + fifth — warm harmonic stack
      this._playOsc('triangle', rootFreq, rootFreq * 1.5, now, 0.4, 0.18 * volume, ctx);
      this._playOsc('sine',     rootFreq * 2, rootFreq * 2, now, 0.35, 0.10 * volume, ctx);
      this._playOsc('sine',     rootFreq * 1.5, rootFreq * 1.5, now, 0.3, 0.07 * volume, ctx);
    } else {
      // Calm: single soft sine, very slow bloom
      const f = rootFreq * 0.5;
      this._playOsc('sine', f, f * 1.1, now, 0.8, 0.10 * volume, ctx);
      this._playOsc('sine', f * 1.5, f * 1.5, now, 0.7, 0.05 * volume, ctx);
    }
  }

  /**
   * Internal helper: one smooth oscillator with a gradual attack and exponential release.
   * No clicks. No hard stops.
   */
  private _playOsc(
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    startTime: number,
    duration: number,
    peakGain: number,
    ctx: AudioContext
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration * 0.8);

    // Slow attack → peak → exponential release (no clicks)
    const attack = Math.min(duration * 0.15, 0.06); // at most 60ms attack
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01); // tiny buffer to avoid click on stop
  }
}

export const audio = new AudioSystem();
