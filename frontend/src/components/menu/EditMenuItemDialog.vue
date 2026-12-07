<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">Editar Item no Cardápio</div>
        <div v-if="menuEntry" class="text-subtitle2 text-grey-7">
          {{ menuEntry.menuItem.name }}
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input
          filled
          v-model.number="price"
          type="number"
          step="0.01"
          label="Preço no Cardápio"
          autofocus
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
          label="Salvar"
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
import type {
  MenuToMenuItem,
  UpdateMenuItemInMenuPayload
} from "@/services/menu.service";

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  menuEntry: MenuToMenuItem | null;
  availableCategories: Category[];
}>();

const emit = defineEmits<{
  submit: [payload: UpdateMenuItemInMenuPayload];
}>();

const price = ref(0);
const categoryId = ref<number | null>(null);

watch(dialogOpen, function (isOpen) {
  if (isOpen && props.menuEntry) {
    price.value = Number(props.menuEntry.price);
    categoryId.value = props.menuEntry.category
      ? props.menuEntry.category.id
      : null;
  }
});

function onSubmit() {
  emit("submit", {
    price: price.value,
    categoryId: categoryId.value
  });
}
</script>
