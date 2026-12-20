<script setup lang="ts">
import { ref, useId } from 'vue'

defineProps<{ label: string; autocomplete: string }>()
const password = defineModel<string>({ required: true })

const isVisible = ref(false) // dots or readable text
const id = useId() // connects the label to the field
</script>

<template>
  <div>
    <label :for="id">{{ label }}</label>
    <div class="relative">
      <input
        :id="id"
        v-model="password"
        class="field pr-14"
        :type="isVisible ? 'text' : 'password'"
        :autocomplete="autocomplete"
        required
      />
      <button
        class="absolute inset-y-0 right-0 flex w-14 cursor-pointer items-center justify-center"
        type="button"
        :aria-label="isVisible ? 'Hide password' : 'Show password'"
        @click="isVisible = !isVisible"
      >
        <!-- pixel eye, crossed out when the password is visible -->
        <svg class="h-[22px] w-[30px]" viewBox="0 0 15 11" fill="currentColor" shape-rendering="crispEdges">
          <path v-if="isVisible" d="M1 0h2v1h-2zM2 1h2v1h-2zM6 1h4v1h-4zM3 2h2v1h-2zM10 2h2v1h-2zM2 3h1v1h-1zM4 3h2v1h-2zM8 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM5 4h2v1h-2zM9 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM6 5h2v1h-2zM13 5h1v1h-1zM1 6h1v1h-1zM5 6h1v1h-1zM7 6h2v1h-2zM13 6h1v1h-1zM2 7h1v1h-1zM6 7h1v1h-1zM8 7h2v1h-2zM12 7h1v1h-1zM3 8h2v1h-2zM9 8h2v1h-2zM5 9h4v1h-4zM10 9h2v1h-2zM11 10h2v1h-2z" />
          <path v-else d="M5 1h5v1h-5zM3 2h2v1h-2zM10 2h2v1h-2zM2 3h1v1h-1zM6 3h3v1h-3zM12 3h1v1h-1zM1 4h1v1h-1zM5 4h5v1h-5zM13 4h1v1h-1zM1 5h1v1h-1zM5 5h5v1h-5zM13 5h1v1h-1zM1 6h1v1h-1zM5 6h5v1h-5zM13 6h1v1h-1zM2 7h1v1h-1zM6 7h3v1h-3zM12 7h1v1h-1zM3 8h2v1h-2zM10 8h2v1h-2zM5 9h5v1h-5z" />
        </svg>
      </button>
    </div>
  </div>
</template>
