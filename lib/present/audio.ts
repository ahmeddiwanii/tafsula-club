/**
 * Minimal Web Audio pad for presentation ambience.
 * No external sound files — synthesizes a soft tone per scene.
 */

let ctx: AudioContext | null = null
let gain: GainNode | null = null
let osc: OscillatorNode | null = null
let muted = false

function ensure() {
  if (typeof window === "undefined") return null
  if (!ctx) {
    ctx = new AudioContext()
    gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
  }
  return ctx
}

export function isPresentMuted() {
  return muted
}

export function setPresentMuted(next: boolean) {
  muted = next
  if (gain && ctx) {
    const t = ctx.currentTime
    gain.gain.cancelScheduledValues(t)
    gain.gain.linearRampToValueAtTime(muted ? 0 : 0.028, t + 0.25)
  }
}

export function playPresentTone(hz: number) {
  const audio = ensure()
  if (!audio || !gain || muted) return

  if (audio.state === "suspended") void audio.resume()

  if (osc) {
    try {
      osc.stop()
      osc.disconnect()
    } catch {
      /* noop */
    }
    osc = null
  }

  const o = audio.createOscillator()
  o.type = "sine"
  o.frequency.value = hz
  const filter = audio.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.value = 420
  o.connect(filter)
  filter.connect(gain)
  o.start()
  osc = o

  const t = audio.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(0.028, t + 0.8)
}

export function stopPresentTone() {
  if (!ctx || !gain) return
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.linearRampToValueAtTime(0, t + 0.4)
  if (osc) {
    const o = osc
    setTimeout(() => {
      try {
        o.stop()
        o.disconnect()
      } catch {
        /* noop */
      }
    }, 500)
    osc = null
  }
}
