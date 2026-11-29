<template>
  <q-item>
    <q-item-section>
      <q-item-label>{{ item.menuItem.name }}</q-item-label>
    </q-item-section>

    <q-item-section side>
      <q-item-label>R$ {{ item.price }}</q-item-label>
    </q-item-section>

    <q-item-section side>
      <div class="row q-gutter-xs">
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
          icon="edit"
          :disable="disabled"
          @click="onEdit"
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
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">
import type { MenuToMenuItem } from "@/services/menu.service";

defineProps<{
  item: MenuToMenuItem;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  moveUp: [];
  moveDown: [];
  edit: [];
  delete: [];
}>();

function onMoveUp() {
  emit("moveUp");
}

function onMoveDown() {
  emit("moveDown");
}

function onEdit() {
  emit("edit");
}

function onDelete() {
  emit("delete");
}
</script>
