<template>
  <q-page class="flex flex-center">
    <div class="column items-center">
      <img
        alt="Quasar logo"
        src="~@/assets/quasar-logo-vertical.svg"
        style="width: 200px; height: 200px"
      />
      <q-form class="q-ma-md column q-gutter-y-md">
        <q-input
          filled
          type="text"
          v-model="username"
          label="Nome de usuário"
        />
        <q-input
          filled
          label="Senha"
          type="password"
          v-model="password"
        />
        <q-btn
          label="Entrar"
          type="submit"
          color="primary"
          class="full-width"
        />
      </q-form>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const username = ref('')
const password = ref('')
</script>
