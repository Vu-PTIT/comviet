let context: AudioContext | undefined
export function play(kind: 'plate' | 'sticks' | 'sprinkle') {
  if (!window.AudioContext) return
  const ctx = (context ??= new AudioContext())
  if (ctx.state === 'suspended') void ctx.resume()
  const notes =
    kind === 'plate' ? [720, 1120, 1610] : kind === 'sticks' ? [470, 620] : [1200, 1380, 1750, 1480]
  notes.forEach((hz, i) => {
    const tone = ctx.createOscillator(),
      gain = ctx.createGain()
    const at = ctx.currentTime + i * (kind === 'plate' ? 0.006 : 0.045)
    tone.frequency.value = hz
    gain.gain.setValueAtTime(0.045 / (1 + i), at)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + (kind === 'plate' ? 0.35 : 0.09))
    tone.connect(gain).connect(ctx.destination)
    tone.start(at)
    tone.stop(at + 0.4)
  })
}
