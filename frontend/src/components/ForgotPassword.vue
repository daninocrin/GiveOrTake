<script setup lang="ts">
import { ref } from 'vue'
import { sendAuth } from '../auth'
import type { Player } from '../types'

const emit = defineEmits<{ loggedIn: [player: Player]; cancel: [] }>()

const isCodeSent = ref(false) // first the email, then the code and the new password
const email = ref('')
const code = ref('')
const password = ref('')
const repeatedPassword = ref('') // only to catch typos
const showPassword = ref(false) // dots or readable text
const errorMessage = ref('')
const isSending = ref(false) // true while the backend is busy

// does something with the backend, one thing at a time, and shows what went wrong
const run = async (action: () => Promise<void>) => {
  if (isSending.value) return
  isSending.value = true
  errorMessage.value = ''

  try {
    await action()
  } catch (error) {
    errorMessage.value = (error as Error).message
  } finally {
    isSending.value = false
  }
}

const askForCode = () =>
  run(async () => {
    await sendAuth('forgot-password', { email: email.value })
    isCodeSent.value = true
  })

const changePassword = () =>
  run(async () => {
    if (password.value !== repeatedPassword.value) throw new Error('The passwords are not the same')

    const response = await sendAuth('reset-password', {
      email: email.value,
      code: code.value,
      password: password.value,
    })
    emit('loggedIn', await response.json())
  })
</script>

<template>
  <main class="mx-auto my-auto w-full max-w-sm">
    <h2 class="text-center text-2xl">New password</h2>

    <!-- step 1: the email -->
    <form v-if="!isCodeSent" class="mt-4 space-y-4" @submit.prevent="askForCode">
      <p class="text-sm">Type your email, and we send you a code.</p>

      <label class="block">
        Email
        <input v-model="email" class="field" type="email" autocomplete="username" required />
      </label>

      <p v-if="errorMessage" class="text-center text-accent-dark" role="alert">{{ errorMessage }}</p>

      <div class="text-center">
        <button class="btn mt-2">{{ isSending ? 'Sending...' : 'Send code' }}</button>
      </div>
    </form>

    <!-- step 2: the code and the new password -->
    <form v-else class="mt-4 space-y-4" @submit.prevent="changePassword">
      <p class="text-sm">
        We sent a code to <span class="font-field text-xl break-all">{{ email }}</span>. Check your spam too.
      </p>

      <label class="block">
        Code
        <input
          v-model="code"
          class="field"
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="6"
          required
        />
      </label>

      <label class="block">
        New password
        <input
          v-model="password"
          class="field"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          required
        />
      </label>

      <button
        class="cursor-pointer text-xs underline underline-offset-4"
        type="button"
        @click="showPassword = !showPassword"
      >
        {{ showPassword ? 'Hide password' : 'Show password' }}
      </button>

      <p class="text-xs">
        At least 8 characters, with a small letter, a capital letter, a number and a special symbol.
      </p>

      <label class="block">
        Repeat password
        <input
          v-model="repeatedPassword"
          class="field"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          required
        />
      </label>

      <p v-if="errorMessage" class="text-center text-accent-dark" role="alert">{{ errorMessage }}</p>

      <div class="text-center">
        <button class="btn mt-2">Save</button>
      </div>
    </form>

    <p class="mt-6 text-center text-sm">
      <button class="cursor-pointer underline underline-offset-4" @click="$emit('cancel')">Back to log in</button>
    </p>
  </main>
</template>
