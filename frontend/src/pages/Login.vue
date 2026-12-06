<template>
  <q-page class="flex flex-center bg-grey-1 q-pa-md">
    <q-card bordered class="shadow-2" style="width: 100%; max-width: 380px">
      <q-card-section class="column items-center q-pb-none">
        <q-avatar
          color="primary"
          text-color="white"
          size="64px"
          class="q-mb-sm"
        >
          <q-icon name="restaurant_menu" size="34px" />
        </q-avatar>
        <div class="text-h5 text-weight-medium">Acesso Administrativo</div>
        <div class="text-caption text-grey-7 q-mt-xs">
          Entre com suas credenciais para gerenciar o restaurante
        </div>
      </q-card-section>

      <q-card-section>
        <q-form class="column q-gutter-y-md" @submit.prevent="onSubmit">
          <q-input
            filled
            type="text"
            v-model="username"
            label="Nome de usuário"
            autocomplete="username"
            :disable="loading"
          >
            <template #prepend>
              <q-icon name="person" />
            </template>
          </q-input>

          <q-input
            filled
            label="Senha"
            type="password"
            v-model="password"
            autocomplete="current-password"
            :disable="loading"
          >
            <template #prepend>
              <q-icon name="lock" />
            </template>
          </q-input>

          <q-btn
            label="Entrar"
            type="submit"
            color="primary"
            class="full-width"
            :loading="loading"
          />

          <q-btn
            flat
            no-caps
            color="grey-7"
            icon="arrow_back"
            label="Voltar para os cardápios públicos"
            to="/"
            class="full-width"
          />
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useAuthStore } from "@/stores/auth";

const quasar = useQuasar();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const username = ref("");
const password = ref("");
const loading = ref(false);

function getDefaultRoute(): string {
  const redirect = route.query.redirect;
  if (typeof redirect === "string" && redirect.startsWith("/")) {
    return redirect;
  }

  if (authStore.hasRole("admin", "moderator")) {
    return "/menus";
  }

  return "/menuItems";
}

async function onSubmit() {
  if (!username.value.trim() || !password.value) {
    quasar.notify({
      type: "warning",
      message: "Preencha o nome de usuário e a senha"
    });
    return;
  }

  loading.value = true;

  try {
    await authStore.login(username.value.trim(), password.value);
    quasar.notify({
      type: "positive",
      message: `Bem-vindo, ${authStore.user?.username}!`
    });
    await router.push(getDefaultRoute());
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Usuário ou senha inválidos";
    quasar.notify({
      type: "negative",
      message
    });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) {
    void router.replace(getDefaultRoute());
  }
});
</script>
