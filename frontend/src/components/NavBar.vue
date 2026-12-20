<script setup lang="ts">
defineProps<{ streak: number }>()
defineEmits(['home', 'modes', 'leaderboard', 'account', 'settings'])
</script>

<template>
  <nav class="bar fixed inset-x-0 bottom-0 flex h-14 items-center gap-1 sm:gap-2 bg-accent px-2 text-ink">
    <button class="bevel h-10 cursor-pointer px-1 text-xs hover:brightness-110 sm:px-4 sm:text-base" @click="$emit('home')">
      Home
    </button>
    <button class="bevel h-10 cursor-pointer px-1 text-xs hover:brightness-110 sm:px-4 sm:text-base" @click="$emit('modes')">
      Modes
    </button>
    <button class="bevel h-10 cursor-pointer px-1 text-xs hover:brightness-110 sm:px-4 sm:text-base" @click="$emit('leaderboard')">
      Leaderboard
    </button>

    <!-- days played in a row, not a button -->
    <div class="ml-auto flex h-10 items-center gap-1 bg-ink/70 px-1 text-title sm:gap-1.5 sm:px-2" role="img" :aria-label="`Streak: ${streak}`">
      <!-- pixel flame -->
      <svg class="h-[18px] w-[14px]" viewBox="0 0 7 9" shape-rendering="crispEdges">
        <path fill="#e8622c" d="M3 0h1v1h-1zM3 1h2v1h-2zM2 2h3v1h-3zM1 3h5v1h-5zM0 4h7v4h-7zM1 8h5v1h-5z" />
        <path fill="#ffc27a" d="M3 4h1v1h-1zM2 5h3v1h-3zM2 6h3v2h-3z" />
      </svg>
      <span class="text-sm sm:text-base">{{ streak }}</span>
    </div>

    <button
      class="bevel flex h-10 w-8 shrink-0 cursor-pointer items-center justify-center hover:brightness-110 sm:w-10"
      aria-label="Account"
      @click="$emit('account')"
    >
      <!-- pixel person -->
      <svg class="size-[22px]" viewBox="0 0 11 11" fill="currentColor" shape-rendering="crispEdges">
        <path d="M4 0h3v5h-3zM3 1h5v3h-5z" />
        <path d="M2 6h7v1h-7zM1 7h9v1h-9zM0 8h11v3h-11z" />
      </svg>
    </button>

    <button
      class="bevel flex h-10 w-8 shrink-0 cursor-pointer items-center justify-center hover:brightness-110 sm:w-10"
      aria-label="Settings"
      @click="$emit('settings')"
    >
      <!-- pixel cog wheel -->
      <svg class="size-[22px]" viewBox="0 0 11 11" fill="currentColor" shape-rendering="crispEdges">
        <path d="M4 0h3v4h-3zM4 7h3v4h-3zM0 4h4v3h-4zM7 4h4v3h-4z" />
        <path d="M1 1h2v1h-2zM8 1h2v1h-2zM1 9h2v1h-2zM8 9h2v1h-2z" />
        <path d="M1 2h9v1h-9zM2 3h7v1h-7zM2 7h7v1h-7zM1 8h9v1h-9z" />
      </svg>
    </button>
  </nav>
</template>

<style scoped>
/* light edge on top */
.bar {
  box-shadow: inset 0 4px 0 rgb(255 255 255 / 0.35);
}
</style>
