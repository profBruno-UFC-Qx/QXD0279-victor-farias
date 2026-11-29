<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">Novo Cardápio</div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input
          filled
          v-model="form.name"
          label="Nome do Cardápio"
          autofocus
        />
        <q-input
          filled
          type="date"
          v-model="form.menu_date"
          label="Data do Cardápio"
        />
      </q-card-section>

      <q-card-actions align="right" class="text-primary">
        <q-btn flat label="Cancelar" v-close-popup />
        <q-btn
          flat
          color="primary"
          label="Criar"
          :loading="loading"
          @click="onSubmit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import type { MenuPayload } from "@/services/menu.service";

const dialogOpen = defineModel<boolean>({ required: true });

defineProps<{
  loading: boolean;
}>();

const emit = defineEmits<{
  submit: [payload: MenuPayload];
}>();

const form = ref<MenuPayload>({
  name: "",
  menu_date: ""
});

function resetForm() {
  const hoje = new Date().toISOString().split("T")[0] ?? "";
  form.value = { name: "", menu_date: hoje };
}

watch(dialogOpen, function onDialogToggle(isOpen) {
  if (isOpen) {
    resetForm();
  }
});

function onSubmit() {
  emit("submit", { ...form.value });
}
</script>
