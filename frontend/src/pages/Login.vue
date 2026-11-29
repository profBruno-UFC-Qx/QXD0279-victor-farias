<template>
  <q-page class="flex flex-center">
    <div class="column items-center">
      <img
        alt="Quasar logo"
        src="~@/assets/quasar-logo-vertical.svg"
        style="width: 200px; height: 200px"
      />
      <q-form class="q-ma-md column q-gutter-y-md" @submit="onSubmit">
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
          :loading="loading"
        />
      </q-form>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'

const quasar = useQuasar()

const username = ref('')
const password = ref('')
const loading = ref(false)

const router = useRouter()

async function onSubmit() {
  loading.value = true

  try {
    const response = await fetch('http://localhost:3000/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    })

    const data = await response.json()

    if (response.ok) {
      localStorage.setItem('token', data.token)
      router.push('/admin/menus')
    } else {
      quasar.notify('Usuário ou senha inválidos')
    }
  } catch (e) {
    console.log(e)
  } finally {
    loading.value = false
  }
}
</script>
