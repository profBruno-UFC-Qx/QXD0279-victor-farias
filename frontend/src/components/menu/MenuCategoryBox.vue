<template>
  <q-card bordered flat>
    <q-card-section class="row items-center q-py-xs q-px-md bg-grey-2">
      <div class="text-subtitle1 text-weight-medium">{{ title }}</div>
      <q-space />
      <div v-if="reorderable" class="row q-gutter-xs">
        <q-btn
          flat
          round
          dense
          icon="arrow_upward"
          :disable="isFirst || disabled"
          @click="onMoveUp"
        />
        <q-btn
          flat
          round
          dense
          icon="arrow_downward"
          :disable="isLast || disabled"
          @click="onMoveDown"
        />
        <q-btn
          flat
          round
          dense
          color="negative"
          icon="delete"
          :disable="disabled"
          @click="onDelete"
        />
      </div>
    </q-card-section>

    <q-separator />

    <q-card-section class="q-pa-sm">
      <div
        v-if="items.length === 0"
        class="text-caption text-grey text-italic q-pa-sm"
      >
        Nenhum item nesta categoria
      </div>

      <q-list v-else bordered separator>
        <q-item
          dense
          class="bg-grey-1 text-caption text-weight-bold text-grey-7 gt-sm"
        >
          <div class="row items-center full-width q-col-gutter-sm">
            <div class="col-5">Produto</div>
            <div class="col-2 text-right">Valor Real</div>
            <div class="col-2 text-right">No Cardápio</div>
            <div class="col-3 text-right">Ações</div>
          </div>
        </q-item>

        <MenuDetailItem
          v-for="(item, index) in items"
          :key="item.id"
          :item="item"
          :is-first="index === 0"
          :is-last="index === items.length - 1"
          :disabled="disabled"
          @move-up="onMoveItem(index, index - 1)"
          @move-down="onMoveItem(index, index + 1)"
          @edit="onEditItem(item)"
          @delete="onDeleteItem(item)"
        />
      </q-list>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import MenuDetailItem from "@/components/menu/MenuDetailItem.vue";
import type { MenuToMenuItem } from "@/services/menu.service";

defineProps<{
  title: string;
  items: MenuToMenuItem[];
  reorderable: boolean;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  moveUp: [];
  moveDown: [];
  delete: [];
  moveItem: [fromIndex: number, toIndex: number];
  editItem: [item: MenuToMenuItem];
  deleteItem: [item: MenuToMenuItem];
}>();

function onMoveUp() {
  emit("moveUp");
}

function onMoveDown() {
  emit("moveDown");
}

function onDelete() {
  emit("delete");
}

function onMoveItem(fromIndex: number, toIndex: number) {
  emit("moveItem", fromIndex, toIndex);
}

function onEditItem(item: MenuToMenuItem) {
  emit("editItem", item);
}

function onDeleteItem(item: MenuToMenuItem) {
  emit("deleteItem", item);
}
</script>
