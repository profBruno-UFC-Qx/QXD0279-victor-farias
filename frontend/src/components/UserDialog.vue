<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">
          {{ isEditing ? "Editar Usuário" : "Novo Usuário" }}
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input
          filled
          v-model="form.firstName"
          label="Nome"
          autofocus
        />
        <q-input filled v-model="form.lastName" label="Sobrenome" />
        <q-input
          filled
          v-model.number="form.age"
          type="number"
          label="Idade"
        />
        <q-input filled v-model="form.username" label="Nome de usuário" />
        <q-input
          v-if="!isEditing"
          filled
          v-model="form.password"
          type="password"
          label="Senha"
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
  age: 0,
  username: "",
  password: ""
});

function populateForm() {
  if (props.user) {
    form.value = {
      firstName: props.user.firstName,
      lastName: props.user.lastName,
      age: props.user.age,
      username: props.user.username,
      password: ""
    };
  } else {
    form.value = {
      firstName: "",
      lastName: "",
      age: 0,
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
