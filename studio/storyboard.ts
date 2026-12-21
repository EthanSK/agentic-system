// Timing and motion shared by the renderer in Node and the film set in the browser. Every value is a
// pure function of the clock, so a frame looks the same however many times it is captured.
import type { Story } from '../src/stories.ts'
import type { AppId } from '../src/apps.ts'
import type { Scene } from './scenes.ts'

// The set is laid out at 1280 × 720 and captured at 1920 × 1080.
export const frame = { width: 1280, height: 720, density: 1.5, rate: 30 }

export type Beat = {
  scene: Scene
  app: AppId
  title: string
  text: string
  start: number
  speech: number
  end: number
}

// Lay the measured voice takes end to end with the same pauses for every film.
export function plan(story: Story, seconds: number[]) {
  let total = 0
  const beats = story.steps.map(({ scene, app, title, text }, i): Beat => {
    if (!scene) throw Error('Add a scene to step ' + (i + 1) + ' of ' + story.id)
    const start = total
    const speech = start + (i === 0 ? 0.78 : 0.42)
    const end = speech + seconds[i]
    const pause = i === story.steps.length - 1 ? 1.1 : 0.36
    total = Math.ceil((end + pause) * frame.rate) / frame.rate
    return { scene, app, title, text, start, speech, end }
  })
  return { beats, total }
}

// The takes have no word timings. Position in the sentence is a close estimate at a steady pace.
export function spoken({ text, speech, end }: Beat, position: number) {
  return speech + ((end - speech) * position) / (text.length + 1)
}

export function captions(beat: Beat) {
  const words = beat.text.split(' '),
    parts: string[] = []
  // Keep the last caption readable even when the sentence is just over one line. — GPT-6.3 Astra
  const count = Math.max(1, Math.ceil(beat.text.length / 56))
  while (words.length) {
    const target = words.join(' ').length / (count - parts.length)
    let phrase = words.shift()!
    while (
      words.length &&
      (parts.length === count - 1 ||
        (phrase.length + words[0].length / 2 < target &&
          !(/[.!?]$/.test(phrase) && phrase.length > target * 0.78)))
    ) {
      phrase += ' ' + words.shift()
    }
    parts.push(phrase)
  }
  let position = 0
  return parts.map((text) => {
    const from = spoken(beat, position)
    position += text.length + 1
    return { from, until: spoken(beat, position), text }
  })
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const ramp = (t: number, from: number, seconds: number) => clamp((t - from) / seconds)
export const glide = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)
export const settle = (p: number) => 1 - (1 - p) ** 4
export const spring = (p: number) => (p === 0 ? 0 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2)

// Move a value to each target in turn. A move that starts early blends out of the one before it.
export type Move = readonly [at: number, seconds: number, to: number]
export function follow(t: number, from: number, moves: readonly Move[]) {
  let value = from
  for (const [at, seconds, to] of moves) value += (to - value) * glide(ramp(t, at, seconds))
  return value
}

// 0 before an element arrives, 1 while it is on screen and 0 again after it leaves.
export function present(t: number, from: number, until = Infinity) {
  return settle(ramp(t, from, 0.6)) * (1 - glide(ramp(t, until, 0.45)))
}
