<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 380px; max-width: 95vw">
      <q-card-section>
        <div class="text-h6">
          {{ isEditing ? "Editar Usuário" : "Novo Usuário" }}
        </div>
      </q-card-section>

      <q-form ref="formRef" greedy @submit.prevent="onSubmit">
        <q-card-section class="q-pt-none column q-gutter-y-sm">
          <q-input
            filled
            v-model="form.firstName"
            label="Nome"
            autofocus
            lazy-rules="ondemand"
            :rules="[val => Boolean(val && val.trim()) || 'Informe o nome']"
          />
          <q-input
            filled
            v-model="form.lastName"
            label="Sobrenome"
            lazy-rules="ondemand"
            :rules="[
              val => Boolean(val && val.trim()) || 'Informe o sobrenome'
            ]"
          />
          <q-input
            filled
            v-model="form.email"
            type="email"
            label="E-mail"
            lazy-rules="ondemand"
            :rules="[
              val => Boolean(val && val.trim()) || 'Informe o e-mail',
              val => isValidEmail(val) || 'Informe um e-mail válido'
            ]"
          />
          <q-input
            filled
            v-model="form.username"
            label="Nome de usuário"
            lazy-rules="ondemand"
            :rules="[
              val => Boolean(val && val.trim()) || 'Informe o nome de usuário',
              val =>
                !/\s/.test(val ?? '') ||
                'O nome de usuário não pode conter espaços'
            ]"
          />
          <q-select
            filled
            v-model="form.role"
            :options="roleOptions"
            label="Papel"
            emit-value
            map-options
            lazy-rules="ondemand"
            :rules="[val => Boolean(val) || 'Selecione um papel']"
          />
          <q-input
            filled
            v-model="form.password"
            type="password"
            :label="isEditing ? 'Nova senha (opcional)' : 'Senha'"
            lazy-rules="ondemand"
            :rules="
              isEditing
                ? []
                : [val => Boolean(val && val.length > 0) || 'Informe a senha']
            "
          />
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn
            flat
            type="submit"
            color="primary"
            :label="isEditing ? 'Salvar' : 'Criar'"
            :loading="loading"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { QForm } from "quasar";
import type { CreateUserPayload, User } from "@/services/user.service";
import type { UserRole } from "@/stores/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  user: User | null;
}>();

const emit = defineEmits<{
  submit: [payload: CreateUserPayload];
}>();

const roleOptions: { label: string; value: UserRole }[] = [
  { label: "Administrador", value: "admin" },
  { label: "Moderador", value: "moderator" },
  { label: "Cozinha", value: "kitchen" }
];

const formRef = ref<QForm | null>(null);
const isEditing = computed(() => props.user !== null);

const form = ref<CreateUserPayload>({
  firstName: "",
  lastName: "",
  email: "",
  username: "",
  password: "",
  role: "moderator"
});

function isValidEmail(value: string | null | undefined): boolean {
  return Boolean(value && EMAIL_REGEX.test(value.trim()));
}

function populateForm() {
  if (props.user) {
    form.value = {
      firstName: props.user.firstName,
      lastName: props.user.lastName,
      email: props.user.email,
      username: props.user.username,
      password: "",
      role: props.user.role
    };
  } else {
    form.value = {
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: "",
      role: "moderator"
    };
  }
}

watch(dialogOpen, function (isOpen) {
  if (isOpen) {
    populateForm();
    void nextTick(() => {
      formRef.value?.resetValidation();
    });
  }
});

async function onSubmit() {
  const valid = await formRef.value?.validate();
  if (!valid) {
    return;
  }

  emit("submit", {
    ...form.value,
    firstName: form.value.firstName.trim(),
    lastName: form.value.lastName.trim(),
    email: form.value.email.trim(),
    username: form.value.username.trim()
  });
}
</script>
