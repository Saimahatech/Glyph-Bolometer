class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicPlaying = false;
    this.droneOsc = null;
    this.droneGain = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playTone(freq, duration = 0.12, type = "sine", volume = 0.12) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playConnect() {
    this.playTone(520, 0.14, "triangle", 0.14);
  }

  playInvalid() {
    this.playTone(160, 0.2, "sawtooth", 0.12);
  }

  playSwitch() {
    this.playTone(390, 0.1, "sine", 0.1);
  }

  playVictory() {
    this.playTone(523, 0.15, "triangle", 0.14);
    setTimeout(() => this.playTone(659, 0.18, "triangle", 0.14), 120);
    setTimeout(() => this.playTone(784, 0.28, "triangle", 0.14), 240);
  }

  playLose() {
    this.playTone(220, 0.22, "sawtooth", 0.12);
    setTimeout(() => this.playTone(165, 0.3, "sawtooth", 0.12), 180);
  }

  toggleMusic() {
    this.ensureContext();
    if (!this.ctx) return false;

    if (this.musicPlaying) {
      if (this.droneOsc) {
        this.droneOsc.stop();
        this.droneOsc.disconnect();
        this.droneOsc = null;
      }
      this.musicPlaying = false;
    } else {
      this.droneOsc = this.ctx.createOscillator();
      this.droneGain = this.ctx.createGain();
      this.droneOsc.type = "sine";
      this.droneOsc.frequency.setValueAtTime(110, this.ctx.currentTime);
      this.droneGain.gain.setValueAtTime(this.muted ? 0 : 0.035, this.ctx.currentTime);
      this.droneOsc.connect(this.droneGain);
      this.droneGain.connect(this.ctx.destination);
      this.droneOsc.start();
      this.musicPlaying = true;
    }
    return this.musicPlaying;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setValueAtTime(this.muted ? 0 : 0.035, this.ctx.currentTime);
    }
    return this.muted;
  }
}

export const audioManager = new AudioManager();
