'use client';

/**
 * Plays a loud, crisp, dual-tone restaurant service bell chime alarm using Web Audio API.
 * This synthesizes a realistic "Ding-Dong... Ding-Dong... High Chime" alert that doesn't depend on external MP3 files.
 */
export function playWaiterAlarmSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) return;

    const ctx = new AudioCtx();

    // Ensure audio context is active (handles browser autoplay policies)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const playNote = (freq: number, startTime: number, duration: number, vol = 0.9) => {
      const osc = ctx.createOscillator();
      const harmonicOsc = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmonicGain = ctx.createGain();

      // Main bell sine tone
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);

      // Bright harmonic triangle tone
      harmonicOsc.type = 'triangle';
      harmonicOsc.frequency.setValueAtTime(freq * 2, ctx.currentTime + startTime);

      // Volume envelopes
      gain.gain.setValueAtTime(vol, ctx.currentTime + startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

      harmonicGain.gain.setValueAtTime(vol * 0.4, ctx.currentTime + startTime);
      harmonicGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

      osc.connect(gain);
      harmonicOsc.connect(harmonicGain);
      gain.connect(ctx.destination);
      harmonicGain.connect(ctx.destination);

      osc.start(ctx.currentTime + startTime);
      harmonicOsc.start(ctx.currentTime + startTime);
      osc.stop(ctx.currentTime + startTime + duration);
      harmonicOsc.stop(ctx.currentTime + startTime + duration);
    };

    // Loud repeating service bell chime sequence:
    // Chime 1 (High Ding - Low Dong)
    playNote(1046.5, 0.0, 0.45, 1.0);  // C6 (Ding)
    playNote(783.99, 0.22, 0.65, 1.0);  // G5 (Dong)

    // Chime 2 (High Ding - Low Dong)
    playNote(1046.5, 0.7, 0.45, 1.0);   // C6 (Ding)
    playNote(783.99, 0.92, 0.65, 1.0);  // G5 (Dong)

    // High Alert Finish Tone
    playNote(1318.5, 1.4, 0.5, 1.0);   // E6
    playNote(1046.5, 1.68, 0.8, 1.0);  // C6
  } catch (err) {
    console.error('Failed to play waiter alarm sound:', err);
  }
}
