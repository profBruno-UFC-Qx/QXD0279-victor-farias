<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">Adicionar Item ao Cardápio</div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-select
          filled
          v-model="selectedItemId"
          :options="availableItems"
          option-value="id"
          option-label="name"
          emit-value
          map-options
          label="Prato"
          @update:model-value="onSelectItem"
        />
        <q-input
          filled
          v-model.number="price"
          type="number"
          step="0.01"
          label="Preço no Cardápio"
        />
        <q-select
          v-if="availableCategories.length > 0"
          filled
          clearable
          v-model="categoryId"
          :options="availableCategories"
          option-value="id"
          option-label="name"
          emit-value
          map-options
          label="Categoria"
        />
      </q-card-section>

      <q-card-actions align="right" class="text-primary">
        <q-btn flat label="Cancelar" v-close-popup />
        <q-btn
          flat
          color="primary"
          label="Adicionar"
          :loading="loading"
          @click="onSubmit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import type { Category } from "@/services/category.service";
import type { AddMenuItemPayload } from "@/services/menu.service";
import type { MenuItem } from "@/services/menuItem.service";

export interface AddMenuItemSubmit extends AddMenuItemPayload {
  categoryId: number | null;
}

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  availableItems: MenuItem[];
  availableCategories: Category[];
}>();

const emit = defineEmits<{
  submit: [payload: AddMenuItemSubmit];
}>();

const selectedItemId = ref<number | null>(null);
const price = ref(0);
const categoryId = ref<number | null>(null);

watch(dialogOpen, function (isOpen) {
  if (isOpen) {
    selectedItemId.value = null;
    price.value = 0;
    categoryId.value = null;
  }
});

function onSelectItem(id: number | null) {
  const found = props.availableItems.find(item => item.id === id);
  if (found) {
    price.value = found.price;
    categoryId.value = found.category ? found.category.id : null;
  }
}

function onSubmit() {
  if (selectedItemId.value !== null) {
    emit("submit", {
      id: selectedItemId.value,
      price: price.value,
      categoryId: categoryId.value
    });
  }
}
</script>
