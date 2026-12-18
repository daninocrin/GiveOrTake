<script setup lang="ts">
import { ref } from 'vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'

const isPlaying = ref(false) // becomes true when the player clicks Play
</script>

<template>
  <h1>Give or Take</h1>
  <GameScreen v-if="isPlaying" />
  <HomeScreen v-else @play="isPlaying = true" />
</template>