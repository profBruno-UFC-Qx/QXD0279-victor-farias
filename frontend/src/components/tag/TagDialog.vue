<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">{{ isEditing ? "Editar Tag" : "Nova Tag" }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input filled v-model="form.name" label="Nome da Tag" autofocus />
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
import type { Tag, TagPayload } from "@/services/tag.service";

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  tag: Tag | null;
}>();

const emit = defineEmits<{
  submit: [payload: TagPayload];
}>();

const isEditing = computed(() => props.tag !== null);

const form = ref<TagPayload>({
  name: ""
});

function populateForm() {
  if (props.tag) {
    form.value = { name: props.tag.name };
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
