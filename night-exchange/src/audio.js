let context;

function tone(muted, frequency, seconds) {
  if (muted) return;
  context = context || new AudioContext();
  if (context.state === "suspended") context.resume();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = "triangle";
  gain.gain.value = 0.03;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + seconds);
  oscillator.stop(context.currentTime + seconds);
}

export function plugSound(muted) {
  tone(muted, 520, 0.07);
}

export function ringOffSound(muted) {
  tone(muted, 330, 0.12);
}
