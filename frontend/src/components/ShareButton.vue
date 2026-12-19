<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ fireStage: number }>()

const message = ref('') // shown for a moment instead of the icon

/** Makes the text to share. At stage 0 the fire is out. */
const getShareText = () => {
  const text =
    props.fireStage > 0
      ? 'I kept my campfire alive today. Can you?'
      : 'My campfire went out today. Can you do better?'

  return `${text}\nhttps://giveortake.fun`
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
    message.value = 'Copied!'
  } catch {
    message.value = "Can't copy"
  }

  setTimeout(() => (message.value = ''), 2000)
}
</script>

<template>
  <button class="btn" :aria-label="message || 'Share'" @click="share">
    <template v-if="message">{{ message }}</template>
    <!-- pixel share icon: three dots connected by two lines -->
    <svg v-else class="size-[27px]" viewBox="0 0 9 9" fill="currentColor" shape-rendering="crispEdges">
      <path d="M6 0h3v3h-3zM0 3h3v3h-3zM6 6h3v3h-3z" />
      <path d="M5 2h1v1h-1zM4 2h1v1h-1zM3 3h1v1h-1zM3 5h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1z" />
    </svg>
  </button>
</template>
