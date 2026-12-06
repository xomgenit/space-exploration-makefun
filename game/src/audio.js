// Tiny WebAudio bleeps, generated in code — no sound files, no network.
// Thrust hum, scan ping, discovery chime, hull thud. Silent until first input.

export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain) {
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.06, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(g).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  }
  return {
    scan() { tone(880, 0.35, 'sine', 0.05); tone(1320, 0.5, 'sine', 0.03); },
    discovery() { tone(660, 0.2, 'triangle', 0.07); tone(990, 0.35, 'triangle', 0.06); },
    hit() { tone(110, 0.25, 'square', 0.07); },
    arrive() { tone(523, 0.2, 'triangle', 0.06); tone(784, 0.3, 'triangle', 0.06); },
    click() { tone(440, 0.08, 'sine', 0.04); },
  };
}
