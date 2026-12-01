// All sound is synthesized live with WebAudio: no audio files, no network.
// A short pluck for nectar, a rising chime for combos, a low buzz for bats,
// a soft thud for losing a wing, and a little dawn arpeggio between nights.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  /** Create the audio context on the first user gesture; browsers block it before. */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  nectar(combo) {
    const base = 520 * Math.pow(1.059, Math.min(combo, 8));
    this.tone(base, 0.14, 'sine', 0.16);
    this.tone(base * 1.5, 0.18, 'triangle', 0.08);
  }

  moonpetal() {
    this.tone(880, 0.2, 'sine', 0.16);
    this.tone(1318, 0.3, 'sine', 0.12);
    this.tone(1760, 0.35, 'sine', 0.08);
  }

  nearMiss() {
    this.tone(300, 0.1, 'square', 0.05, 620);
  }

  hurt() {
    this.tone(160, 0.35, 'sawtooth', 0.16, 60);
    this.tone(90, 0.3, 'triangle', 0.12, 45);
  }

  power() {
    this.tone(660, 0.12, 'triangle', 0.12);
    this.tone(990, 0.2, 'triangle', 0.1);
  }

  dawn() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, index) => {
      window.setTimeout(() => this.tone(freq, 0.35, 'sine', 0.12), index * 90);
    });
  }

  gameOver() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, index) => {
      window.setTimeout(() => this.tone(freq, 0.4, 'triangle', 0.12), index * 140);
    });
  }
}
