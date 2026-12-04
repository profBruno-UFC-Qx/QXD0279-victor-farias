<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">
          {{ isEditing ? "Editar Categoria" : "Nova Categoria" }}
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input
          filled
          v-model="form.name"
          label="Nome da Categoria"
          autofocus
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
import type { Category, CategoryPayload } from "@/services/category.service";

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  category: Category | null;
}>();

const emit = defineEmits<{
  submit: [payload: CategoryPayload];
}>();

const isEditing = computed(() => props.category !== null);

const form = ref<CategoryPayload>({
  name: ""
});

function populateForm() {
  if (props.category) {
    form.value = { name: props.category.name };
  } else {
    form.value = { name: "" };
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
