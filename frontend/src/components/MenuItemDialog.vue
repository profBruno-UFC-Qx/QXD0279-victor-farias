<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">{{
          isEditing ? "Editar Prato" : "Novo Prato"
        }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input filled v-model="form.name" label="Nome do Prato" autofocus />
        <q-input
          filled
          v-model="form.description"
          type="textarea"
          autogrow
          label="Descrição"
        />
        <q-input
          filled
          v-model.number="form.price"
          type="number"
          step="0.01"
          label="Preço"
        />
        <q-select
          v-if="availableCategories.length > 0"
          filled
          clearable
          v-model="form.categoryId"
          :options="availableCategories"
          option-value="id"
          option-label="name"
          emit-value
          map-options
          label="Categoria"
        />
        <q-select
          v-if="availableTags.length > 0"
          filled
          v-model="form.tags"
          :options="availableTags"
          option-value="id"
          option-label="name"
          emit-value
          map-options
          multiple
          use-chips
          label="Tags"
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
import type { Category } from "@/services/category.service";
import type { MenuItem, MenuItemPayload } from "@/services/menuItem.service";
import type { Tag } from "@/services/tag.service";

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  menuItem: MenuItem | null;
  availableTags: Tag[];
  availableCategories: Category[];
}>();

const emit = defineEmits<{
  submit: [payload: MenuItemPayload];
}>();

const isEditing = computed(() => props.menuItem !== null);

const form = ref<MenuItemPayload>({
  name: "",
  description: "",
  price: 0,
  tags: [],
  categoryId: null
});

function populateForm() {
  if (props.menuItem) {
    form.value = {
      name: props.menuItem.name,
      description: props.menuItem.description,
      price: props.menuItem.price,
      tags: props.menuItem.tags ? props.menuItem.tags.map(t => t.id) : [],
      categoryId: props.menuItem.category ? props.menuItem.category.id : null
    };
  } else {
    form.value = {
      name: "",
      description: "",
      price: 0,
      tags: [],
      categoryId: null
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
