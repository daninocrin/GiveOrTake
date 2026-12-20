<script setup lang="ts">
defineEmits(['close'])
</script>

<template>
  <main>
    <h2 class="text-center text-2xl">Privacy</h2>

    <!-- the font with small letters, because this is a lot to read -->
    <div class="mt-4 space-y-4 font-field text-xl">
      <p>
        Give or Take is a small game made by Dani. I save as little about you as I can. There are no ads, and nobody
        follows what you do here.
      </p>

      <section>
        <h3 class="font-sans text-base">Without an account</h3>
        <p>
          Today's guesses, your streak and your sound settings stay in your own browser. I only count how many people guess a
          question, not who they are.
        </p>
      </section>

      <section>
        <h3 class="font-sans text-base">With an account</h3>
        <p>
          I save your email, your username, when you made your account, and your password in a form that nobody can
          read back, not even me. I need them to let you log in, and to send you a code if you forget your password.
          Other players never see your email. I also save your streak, and for a day or two which questions you did, to
          count it.
        </p>
      </section>

      <section>
        <h3 class="font-sans text-base">Cookies</h3>
        <p>There's one, and only if you log in. It keeps you logged in for 30 days.</p>
      </section>

      <section>
        <h3 class="font-sans text-base">Who helps me run the game</h3>
        <ul class="list-disc pl-6">
          <li>Hetzner: the server with the game and the accounts, in Germany</li>
          <li>Cloudflare: protects the website, so it sees your internet address</li>
          <li>Resend: sends the emails, so it sees your email address</li>
        </ul>
        <p>
          Cloudflare and Resend are American companies, so some of this can be handled outside Europe. The game itself
          remembers your internet address for at most an hour, to stop people who guess passwords.
        </p>
      </section>

      <section>
        <h3 class="font-sans text-base">How long</h3>
        <p>
          Until you delete your account. You can do that yourself on the account screen. I keep it for 30 more days in
          case it was a mistake, and then it's gone from my server. Want it gone right away? Write to me. Resend keeps its list of sent emails for about 30 days.
        </p>
      </section>

      <section>
        <h3 class="font-sans text-base">Your rights</h3>
        <p>
          You can ask what I have about you, and let me correct or delete it. Write to
          <a class="underline" href="mailto:hello@giveortake.fun">hello@giveortake.fun</a>. If you're not happy with
          how I handle it, you can complain to the privacy authority of your country. In the Netherlands that's the
          Autoriteit Persoonsgegevens.
        </p>
      </section>

      <p>Last changed on 20 December 2026.</p>
    </div>

    <div class="text-center">
      <button class="btn" @click="$emit('close')">Back</button>
    </div>
  </main>
</template>
