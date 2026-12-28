/**
 * MISOL Atrium Silentii — Repertoire Audition Audio Engine
 * Default: Instant lightweight Glass Harp / Celesta harmonic overtones.
 * Optional: On-demand self-hosted VSCO 2 CE real strings (./audio/vsco/) with pitch-standard tuning (442 / 440 / 415 Hz).
 */

const VSCO_STRING_SAMPLES = [
  { midi: 50, stem: 'vc_sus_d3_p' },
  { midi: 57, stem: 'vc_sus_a3_p' },
  { midi: 55, stem: 'va_sus_g3_p' },
  { midi: 62, stem: 'va_sus_d4_p' },
  { midi: 60, stem: 'vn_sus_c4_p' },
  { midi: 67, stem: 'vn_sus_g4_p' },
  { midi: 72, stem: 'vn_sus_c5_p' },
];

function pickAudioExt() {
  try {
    const a = document.createElement('audio');
    if (a.canPlayType && a.canPlayType('audio/ogg; codecs="opus"')) return 'ogg';
  } catch {
    // Fallback to m4a
  }
  return 'm4a';
}

export class RepertoireAudio {
  constructor() {
    this.ctx = null;
    this.comp = null;
    this.activeBus = null;
    this.activeSources = [];
    this.mode = 'glass'; // 'glass' | 'vsco'
    this.vscoState = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
    this.vscoBuffers = [];
    this.loadPromise = null;
  }

  ensureContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) {
      this.ctx = new AC();
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.comp.knee.setValueAtTime(12, this.ctx.currentTime);
      this.comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.comp.release.setValueAtTime(0.18, this.ctx.currentTime);
      this.comp.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  stopCurrent() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.activeBus) {
      try {
        this.activeBus.gain.cancelScheduledValues(now);
        this.activeBus.gain.setTargetAtTime(0.0001, now, 0.025);
      } catch {
        // Ignore stopped node
      }
      this.activeBus = null;
    }
    const oldSources = this.activeSources.splice(0);
    oldSources.forEach((src) => {
      try {
        src.stop(now + 0.14);
      } catch {
        // Already stopped
      }
    });
  }

  async ensureVscoLoaded(onStatus) {
    if (this.vscoState === 'ready') return true;
    if (this.loadPromise) return this.loadPromise;

    const ctx = this.ensureContext();
    if (!ctx) {
      this.vscoState = 'error';
      return false;
    }

    this.vscoState = 'loading';
    onStatus?.('loading');
    const ext = pickAudioExt();

    this.loadPromise = Promise.all(
      VSCO_STRING_SAMPLES.map(async (item) => {
        const res = await fetch(`./audio/vsco/${item.stem}.${ext}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = await res.arrayBuffer();
        const buffer = await ctx.decodeAudioData(arr);
        return { midi: item.midi, buffer };
      })
    )
      .then((loaded) => {
        this.vscoBuffers = loaded;
        this.vscoState = 'ready';
        onStatus?.('ready');
        return true;
      })
      .catch(() => {
        this.vscoState = 'error';
        this.loadPromise = null;
        onStatus?.('error');
        return false;
      });

    return this.loadPromise;
  }

  async setMode(nextMode, onStatus) {
    if (nextMode === 'vsco') {
      const ok = await this.ensureVscoLoaded(onStatus);
      this.mode = ok ? 'vsco' : 'glass';
      return this.mode;
    }
    this.mode = 'glass';
    onStatus?.('glass');
    return 'glass';
  }

  playChord(midis, pitchRef = 442) {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.stopCurrent();

    const now = ctx.currentTime + 0.01;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(this.mode === 'vsco' && this.vscoBuffers.length ? 0.52 : 0.28, now);
    bus.connect(this.comp);
    this.activeBus = bus;

    if (this.mode === 'vsco' && this.vscoBuffers.length) {
      midis.forEach((midi, idx) => {
        let best = this.vscoBuffers[0];
        let bestDist = Infinity;
        for (const s of this.vscoBuffers) {
          const d = Math.abs(s.midi - midi);
          if (d < bestDist) {
            bestDist = d;
            best = s;
          }
        }
        const t0 = now + idx * 0.095;
        const dur = idx === midis.length - 1 ? 1.85 : 1.45;
        const src = ctx.createBufferSource();
        src.buffer = best.buffer;
        const rate = (pitchRef / 440) * Math.pow(2, (midi - best.midi) / 12);
        src.playbackRate.setValueAtTime(rate, t0);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.42, t0 + 0.09);
        gain.gain.setValueAtTime(0.38, t0 + dur * 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

        src.connect(gain);
        gain.connect(bus);
        src.start(t0);
        src.stop(t0 + dur + 0.06);
        this.activeSources.push(src);
      });
      return true;
    }

    // Default: Luminous MISOL Glass Harp / Celesta harmonic overtones
    midis.forEach((midi, idx) => {
      const freq = pitchRef * Math.pow(2, (midi - 69) / 12);
      const t0 = now + idx * 0.11;
      const dur = idx === midis.length - 1 ? 1.8 : 1.35;

      const partials = [
        { mult: 1, type: 'sine', amp: 0.36, decay: dur },
        { mult: 2, type: 'sine', amp: 0.11, decay: dur * 0.72 },
        { mult: 3, type: 'triangle', amp: 0.035, decay: dur * 0.42 },
      ];

      partials.forEach((p) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(freq * p.mult, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(p.amp, t0 + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0006, t0 + p.decay);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(t0);
        osc.stop(t0 + p.decay + 0.05);
        this.activeSources.push(osc);
      });
    });
    return true;
  }
}
