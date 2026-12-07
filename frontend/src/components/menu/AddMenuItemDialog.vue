<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 420px; max-width: 95vw">
      <q-card-section>
        <div class="text-h6">Adicionar Item ao Cardápio</div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input
          filled
          clearable
          debounce="250"
          v-model="searchQuery"
          label="Pesquisar prato por nome"
          placeholder="Digite para buscar..."
          autofocus
          @update:model-value="searchItems"
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
          <template v-if="searching" #append>
            <q-spinner color="primary" size="20px" />
          </template>
        </q-input>

        <div
          v-if="selectedItem"
          class="row items-center justify-between q-pa-sm bg-blue-1 rounded-borders"
        >
          <div>
            <div class="text-caption text-primary text-weight-medium">
              Prato selecionado
            </div>
            <div class="text-subtitle2">{{ selectedItem.name }}</div>
          </div>
          <q-btn
            flat
            round
            dense
            icon="close"
            size="sm"
            @click="clearSelection"
          />
        </div>

        <q-list
          bordered
          separator
          class="rounded-borders"
          style="max-height: 210px; overflow-y: auto"
        >
          <q-item v-if="!searching && results.length === 0">
            <q-item-section class="text-grey text-italic text-center">
              Nenhum prato encontrado
            </q-item-section>
          </q-item>

          <q-item
            v-for="item in results"
            :key="item.id"
            clickable
            :active="selectedItem?.id === item.id"
            active-class="bg-blue-1 text-primary"
            @click="selectItem(item)"
          >
            <q-item-section>
              <q-item-label>{{ item.name }}</q-item-label>
              <q-item-label caption lines="1">
                {{ item.description }}
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-item-label class="text-weight-medium">
                R$ {{ formatPrice(item.price) }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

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
          :disable="!selectedItem"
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
import { menuItemService, type MenuItem } from "@/services/menuItem.service";

export interface AddMenuItemSubmit extends AddMenuItemPayload {
  categoryId: number | null;
}

const dialogOpen = defineModel<boolean>({ required: true });

defineProps<{
  loading: boolean;
  availableCategories: Category[];
}>();

const emit = defineEmits<{
  submit: [payload: AddMenuItemSubmit];
}>();

const searchQuery = ref<string | null>("");
const results = ref<MenuItem[]>([]);
const searching = ref(false);
const selectedItem = ref<MenuItem | null>(null);
const price = ref(0);
const categoryId = ref<number | null>(null);

function formatPrice(value: number): string {
  return Number(value).toFixed(2).replace(".", ",");
}

async function searchItems() {
  searching.value = true;
  try {
    const term = searchQuery.value?.trim() || undefined;
    results.value = await menuItemService.getMenuItems({
      limit: 10,
      ...(term ? { name: term } : {})
    });
  } catch {
    results.value = [];
  } finally {
    searching.value = false;
  }
}

function selectItem(item: MenuItem) {
  selectedItem.value = item;
  price.value = Number(item.price);
}

function clearSelection() {
  selectedItem.value = null;
  price.value = 0;
}

watch(dialogOpen, function (isOpen) {
  if (isOpen) {
    searchQuery.value = "";
    selectedItem.value = null;
    price.value = 0;
    categoryId.value = null;
    void searchItems();
  }
});

function onSubmit() {
  if (selectedItem.value) {
    emit("submit", {
      id: selectedItem.value.id,
      price: price.value,
      categoryId: categoryId.value
    });
  }
}
</script>
