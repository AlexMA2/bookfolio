import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { SheetSound } from '../book/book.model';

const SOUND_KEY = 'bookfolio-sound';
const VOLUME = 0.5;
/** Seconds from lifting a sheet to its landing, matched to --turn in reader-template.scss. */
const LANDING = 0.68;

/** The rustle of turning pages, synthesised from noise so there is no audio file to load. */
@Injectable({ providedIn: 'root' })
export class PageSound {
  private readonly window = inject(DOCUMENT).defaultView!;
  private readonly _enabled = signal(this.read() !== 'off');
  private audio?: { context: AudioContext; output: GainNode; noise: AudioBuffer };

  /** Whether the reader wants sound. On unless they turned it off before. */
  readonly enabled = this._enabled.asReadonly();

  /** Turns the sound on or off, and remembers the choice. */
  toggle(): void {
    this._enabled.update((on) => !on);
    if (!this.enabled()) this.audio?.output.gain.setValueAtTime(0, this.audio.context.currentTime);
    try {
      this.window.localStorage.setItem(SOUND_KEY, this.enabled() ? 'on' : 'off');
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only.
    }
  }

  /** Plays one rustle and one landing for each sheet that turns. */
  play(sheets: SheetSound[]): void {
    // Browsers only allow sound after the reader has clicked, tapped or pressed a key.
    if (!this.enabled() || !sheets.length || !this.window.navigator.userActivation?.hasBeenActive) {
      return;
    }
    this.audio ??= this.open();
    const { context, output } = this.audio;
    if (context.state !== 'running') void context.resume().catch(() => {});
    output.gain.setValueAtTime(VOLUME, context.currentTime);

    // Many sheets at once should sound like a riffle, not get louder and louder.
    const level = 1 / Math.sqrt(sheets.length);
    for (const { delay, board } of sheets) {
      const start = context.currentTime + 0.02 + delay / 1000;
      this.rustle(start, level * (board ? 0.55 : 1));
      this.land(start + LANDING, level, board);
    }
  }

  /** Sets up the audio output and two seconds of white noise, which every sound is cut from. */
  private open() {
    const context = new AudioContext();
    const output = context.createGain();
    output.connect(context.destination);
    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    return { context, output, noise };
  }

  /** Paper sliding through air: noise that brightens as the sheet lifts, with a slight flutter. */
  private rustle(start: number, level: number): void {
    const { gain, filter } = this.noiseVoice(start, 0.7, 'bandpass', 0.8);
    const vary = 0.85 + Math.random() * 0.3;
    filter.frequency.setValueAtTime(900 * vary, start);
    filter.frequency.exponentialRampToValueAtTime(4200 * vary, start + 0.28);
    filter.frequency.exponentialRampToValueAtTime(1300 * vary, start + 0.7);

    gain.gain.setValueAtTime(0, start);
    for (let t = 0.03; t < 0.66; t += 0.035) {
      const swell = Math.sin((Math.PI * t) / 0.7) ** 1.5;
      const flutter = 0.55 + Math.random() * 0.45;
      gain.gain.linearRampToValueAtTime(level * 0.5 * swell * flutter, start + t);
    }
    gain.gain.linearRampToValueAtTime(0, start + 0.7);
  }

  /** A soft pat for paper, a lower and longer thud for the hard covers. */
  private land(start: number, level: number, board: boolean): void {
    const length = board ? 0.22 : 0.09;
    const { gain, filter } = this.noiseVoice(start, length, 'lowpass', 0.7);
    filter.frequency.setValueAtTime(board ? 260 : 900, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level * (board ? 1.6 : 0.3), start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  }

  /** Starts a filtered slice of the noise, and returns the controls that shape it. */
  private noiseVoice(start: number, length: number, type: BiquadFilterType, q: number) {
    const { context, output, noise } = this.audio!;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noise;
    filter.type = type;
    filter.Q.value = q;
    source.connect(filter).connect(gain).connect(output);
    source.start(start, Math.random(), length);
    return { gain, filter };
  }

  private read(): string | null {
    try {
      return this.window.localStorage.getItem(SOUND_KEY);
    } catch {
      return null;
    }
  }
}
