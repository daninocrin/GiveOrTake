<script setup lang="ts">
import { ref } from 'vue'
import type { PlayedQuestion } from '../types'

const props = defineProps<{ results: PlayedQuestion[]; fireStage: number; date: string }>()

const EMOJIS = { good: '🔥', okay: '🪵', poor: '💨' }

// one ending for each stage of the fire, from 0 to 6
const ENDINGS = [
  'My fire went out',
  'Only a few embers are left',
  'I kept a small flame alive!',
  'I ended with a cozy campfire!',
  'I ended with a warm fire!',
  'I ended with a big fire!',
  'I lit a huge blaze!',
]

const buttonText = ref('Share')

/** Makes the text to share, without giving away the answers. */
const getShareText = () => {
  const day = new Date(props.date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
  const emojis = props.results.map((result) => EMOJIS[result.rating]).join('')

  return `Give or Take, ${day}\n${emojis}\n${ENDINGS[props.fireStage]}\nhttps://giveortake.fun`
}

const share = async () => {
  const text = getShareText()
  const isTouchScreen = window.matchMedia('(pointer: coarse)').matches

  // phones open their own share menu
  if (isTouchScreen && navigator.share) {
    await navigator.share({ text }).catch(() => {}) // closing the menu is not an error
    return
  }

  // computers copy the text
  try {
    await navigator.clipboard.writeText(text)
    buttonText.value = 'Copied!'
  } catch {
    buttonText.value = "Can't copy"
  }

  setTimeout(() => (buttonText.value = 'Share'), 2000)
}
</script>

<template>
  <button class="btn" @click="share">{{ buttonText }}</button>
</template>
