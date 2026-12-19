<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ buttonText: string; welcomeText: string }>()
defineEmits(['play'])

const showRules = ref(false) // opens and closes the rules
</script>

<template>
  <main class="my-auto text-center">
    <p v-if="welcomeText" class="mb-4 text-xl">{{ welcomeText }}</p>
    <p>Guess how long things take. 5 new questions every day.</p>
    <div class="flex flex-wrap justify-center gap-x-4">
      <button class="btn" @click="$emit('play')">{{ buttonText }}</button>
      <slot />
    </div>

    <div class="mt-6">
      <button
        class="cursor-pointer text-sm underline underline-offset-4"
        :aria-expanded="showRules"
        @click="showRules = !showRules"
      >
        {{ showRules ? 'Hide rules' : 'How to play?' }}
      </button>
    </div>

    <ol v-if="showRules" class="mt-4 list-decimal space-y-2 pl-8 text-left text-sm">
      <li>You get 5 questions about how long something takes.</li>
      <li>Type your best guess. The unit is already given.</li>
      <li>A good guess feeds the fire. A bad one makes it fade.</li>
      <li>Keep the fire alive, and come back tomorrow for 5 new questions!</li>
    </ol>
  </main>
</template>