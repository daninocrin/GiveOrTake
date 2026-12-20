// Calm campfire music, played live by the browser (no audio file).
// The flute picks its own notes, so it never sounds exactly the same twice.

import type { Rating } from './types'

type Instrument = 'harp' | 'flute' | 'strings' | 'fire'

interface Chord {
  bass: number
  notes: [number, number, number, number]
}

// the mix: how loud everything is, from 0 to 1
const VOLUMES: Record<Instrument, number> = { harp: 0.7, flute: 0.6, strings: 0.6, fire: 0.5 }

const STEP_LENGTH = 0.37 // seconds per note
const STEPS_PER_BAR = 6

// notes are numbers, like the keys of a piano: 60 is the middle C
const CHORDS: Chord[] = [
  { bass: 40, notes: [55, 59, 64, 66] },
  { bass: 36, notes: [55, 59, 64, 67] },
  { bass: 43, notes: [55, 59, 62, 67] },
  { bass: 38, notes: [54, 57, 62, 66] },
  { bass: 45, notes: [55, 60, 64, 67] },
  { bass: 40, notes: [55, 59, 64, 67] },
  { bass: 36, notes: [52, 55, 59, 64] },
  { bass: 38, notes: [55, 57, 62, 67] },
]
const HARP_PATTERN = [0, 0, 1, 2, 3, 2] // which note of the chord the harp plays on each step
const FLUTE_NOTES = [67, 69, 71, 74, 76, 79, 81, 83] // notes the flute can choose from

let audio: AudioContext | null = null // the browser's sound player, made on the first play
let master: GainNode // the volume knob for everything together
let volume = 0.6 // from 0 to 1, the player chooses it in the settings
let channels: Record<Instrument, GainNode> // one volume knob for each instrument
let noise: AudioBuffer // random sound, used for the fire
let isPlaying = false
let nextStepTime = 0
let step = 0
let fluteIndex = 3

const toFrequency = (note: number) => 440 * 2 ** ((note - 69) / 12)

// plays one note that fades in and out
const playNote = (
  audio: AudioContext,
  instrument: Instrument,
  note: number,
  time: number,
  wave: OscillatorType,
  volume: number,
  fadeIn: number,
  length: number,
) => {
  const sound = audio.createOscillator()
  const knob = audio.createGain()

  sound.type = wave
  sound.frequency.value = toFrequency(note)
  knob.gain.setValueAtTime(0.0001, time)
  knob.gain.linearRampToValueAtTime(volume, time + fadeIn)
  knob.gain.exponentialRampToValueAtTime(0.0001, time + length)

  // the flute trembles a little, like a real one
  if (instrument === 'flute') {
    const tremble = audio.createOscillator()
    const strength = audio.createGain()
    tremble.frequency.value = 4.8
    strength.gain.setValueAtTime(0, time)
    strength.gain.linearRampToValueAtTime(toFrequency(note) * 0.006, time + length / 2)
    tremble.connect(strength).connect(sound.frequency)
    tremble.start(time)
    tremble.stop(time + length)
  }

  sound.connect(knob).connect(channels[instrument])
  sound.start(time)
  sound.stop(time + length + 0.05)
}

// one short crack of the fire
const playCrackle = (audio: AudioContext, time: number) => {
  const sound = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const knob = audio.createGain()
  const length = 0.01 + Math.random() * 0.04

  sound.buffer = noise
  filter.type = 'bandpass'
  filter.frequency.value = 900 + Math.random() * 3200
  filter.Q.value = 1.5
  knob.gain.setValueAtTime(0.08 + Math.random() * 0.4, time)
  knob.gain.exponentialRampToValueAtTime(0.0001, time + length)

  sound.connect(filter).connect(knob).connect(channels.fire)
  sound.start(time, Math.random() * 1.5, length + 0.02)
}

// moves the flute a little up or down, and to a note that fits the chord at the start of a bar
const pickFluteNote = (chord: Chord, isBarStart: boolean) => {
  const jumps = [-2, -1, -1, 1, 1, 2]
  const jump = jumps[Math.floor(Math.random() * jumps.length)] ?? 0
  fluteIndex = Math.max(0, Math.min(FLUTE_NOTES.length - 1, fluteIndex + jump))

  if (isBarStart) {
    const fitting = [0, 1, -1, 2, -2].find((move) => {
      const note = FLUTE_NOTES[fluteIndex + move]
      return note !== undefined && chord.notes.some((chordNote) => (chordNote - note) % 12 === 0)
    })
    fluteIndex += fitting ?? 0
  }

  return FLUTE_NOTES[fluteIndex] ?? 74
}

const playStep = (audio: AudioContext, time: number) => {
  const bar = Math.floor(step / STEPS_PER_BAR)
  const stepInBar = step % STEPS_PER_BAR
  const isBarStart = stepInBar === 0
  const chord = CHORDS[bar % CHORDS.length]
  if (!chord) return

  // harp, on every step
  const harpNote = isBarStart ? chord.bass + 12 : (chord.notes[HARP_PATTERN[stepInBar] ?? 0] ?? chord.bass)
  const harpTime = time + Math.random() * 0.018 // never exactly on time, like a real player
  playNote(audio, 'harp', harpNote, harpTime, 'triangle', isBarStart ? 0.2 : 0.13, 0.005, isBarStart ? 2.6 : 1.7)
  playNote(audio, 'harp', harpNote + 12, harpTime, 'sine', 0.035, 0.004, 0.7)

  // strings, one long chord for each bar
  if (isBarStart) {
    playNote(audio, 'strings', chord.bass, time, 'sine', 0.13, 0.9, 3.4)
    for (const note of chord.notes.slice(0, 3)) {
      playNote(audio, 'strings', note, time, 'triangle', 0.035, 1, 3.4)
    }
  }

  // flute, joins after 4 bars and rests now and then
  const isResting = bar < 4 || bar % 4 === 3
  const wantsToPlay =
    isBarStart || (stepInBar === 3 && Math.random() < 0.55) || (stepInBar === 5 && Math.random() < 0.3)
  if (!isResting && wantsToPlay) {
    playNote(audio, 'flute', pickFluteNote(chord, isBarStart), time, 'sine', 0.15, 0.12, isBarStart ? 1.5 : 1)
  }

  // fire
  for (let i = 0; i < 3; i++) {
    if (Math.random() < 0.5) playCrackle(audio, time + Math.random() * STEP_LENGTH)
  }
}

// makes the sound player, the volume knobs and the echo
const setUp = () => {
  const audio = new AudioContext()
  master = audio.createGain()
  master.gain.setValueAtTime(0, audio.currentTime)
  master.gain.linearRampToValueAtTime(volume, audio.currentTime + 1.5) // fade in
  master.connect(audio.destination)

  noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
  noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1))

  // echo, so it sounds like a big open place
  const echoSound = audio.createBuffer(2, audio.sampleRate * 3, audio.sampleRate)
  for (const side of [0, 1]) {
    echoSound
      .getChannelData(side)
      .forEach((_, i, data) => (data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3))
  }
  const echo = audio.createConvolver()
  const echoKnob = audio.createGain()
  echo.buffer = echoSound
  echoKnob.gain.value = 0.45
  echo.connect(echoKnob).connect(master)

  const makeChannel = (instrument: Instrument) => {
    const knob = audio.createGain()
    knob.gain.value = VOLUMES[instrument]
    knob.connect(master)
    if (instrument !== 'fire') knob.connect(echo)
    return knob
  }
  channels = {
    harp: makeChannel('harp'),
    flute: makeChannel('flute'),
    strings: makeChannel('strings'),
    fire: makeChannel('fire'),
  }

  // soft rumble of the fire, always on
  const rumble = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const knob = audio.createGain()
  rumble.buffer = noise
  rumble.loop = true
  filter.type = 'lowpass'
  filter.frequency.value = 260
  knob.gain.value = 0.1
  rumble.connect(filter).connect(knob).connect(channels.fire)
  rumble.start()

  // plan the next notes a little ahead, so the music never stutters
  nextStepTime = audio.currentTime + 0.1
  window.setInterval(() => {
    while (nextStepTime < audio.currentTime + 0.6) {
      playStep(audio, nextStepTime)
      nextStepTime += STEP_LENGTH
      step++
    }
  }, 150)

  // silent when the player switches to another tab
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void audio.suspend()
    else if (isPlaying) void audio.resume()
  })

  return audio
}

/** Starts the music, or continues it. Browsers only allow this after a click. */
export const playMusic = () => {
  isPlaying = true
  audio ??= setUp()
  void audio.resume()
}

/** Pauses the music. */
export const pauseMusic = () => {
  isPlaying = false
  void audio?.suspend()
}

/** Changes how loud everything is, from 0 to 100. */
export const setVolume = (percent: number) => {
  volume = percent / 100
  if (!audio) return // not started yet, it will use the new volume when it does

  master.gain.cancelScheduledValues(audio.currentTime)
  master.gain.setTargetAtTime(volume, audio.currentTime, 0.05) // quickly, but without a click
}

/** The sound after a guess, 3 harp notes, the same harp as the music: up for good (4 for perfect), a small climb for okay, down for poor. */
export const playReaction = (rating: Rating) => {
  if (!audio || !isPlaying) return // the sound is off

  const player = audio
  const time = player.currentTime + 0.02
  const gap = rating === 'perfect' ? 0.11 : 0.16 // perfect has 4 notes, a bit faster so it ends at the same time
  const notes = { perfect: [72, 76, 79, 84], good: [72, 76, 79], okay: [69, 71, 72], poor: [62, 57, 50] }[rating] // C E G C, C E G, A B C, D A D

  notes.forEach((note, i) => {
    const start = time + i * gap
    playNote(player, 'harp', note, start, 'triangle', 0.3, 0.005, 1.4)
    playNote(player, 'harp', note + 12, start, 'sine', 0.06, 0.004, 0.6)
  })
}
