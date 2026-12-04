<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">
          {{ isEditing ? "Editar Usuário" : "Novo Usuário" }}
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input filled v-model="form.firstName" label="Nome" autofocus />
        <q-input filled v-model="form.lastName" label="Sobrenome" />
        <q-input filled v-model="form.email" type="email" label="E-mail" />
        <q-input filled v-model="form.username" label="Nome de usuário" />
        <q-input
          filled
          v-model="form.password"
          type="password"
          :label="isEditing ? 'Nova senha (opcional)' : 'Senha'"
        />
      </q-card-section>

      <q-card-actions align="right" class="text-primary">
        <q-btn flat label="Cancelar" v-close-popup />
        <q-btn
          flat
          color="primary"
          :label="isEditing ? 'Salvar' : 'Criar'"
          :loading="loading"
          @click="onSubmit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { CreateUserPayload, User } from "@/services/user.service";

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  user: User | null;
}>();

const emit = defineEmits<{
  submit: [payload: CreateUserPayload];
}>();

const isEditing = computed(() => props.user !== null);

const form = ref<CreateUserPayload>({
  firstName: "",
  lastName: "",
  email: "",
  username: "",
  password: ""
});

function populateForm() {
  if (props.user) {
    form.value = {
      firstName: props.user.firstName,
      lastName: props.user.lastName,
      email: props.user.email,
      username: props.user.username,
      password: ""
    };
  } else {
    form.value = {
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: ""
    };
  }
}

watch(dialogOpen, function (isOpen) {
  if (isOpen) {
    populateForm();
  }
});

function onSubmit() {
  emit("submit", { ...form.value });
}
</script>
