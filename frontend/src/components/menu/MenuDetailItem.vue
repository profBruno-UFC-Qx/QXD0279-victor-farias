<template>
  <q-item>
    <div class="row items-center full-width q-col-gutter-sm">
      <div class="col-12 col-md-5">
        <div class="text-body2 text-weight-medium">
          {{ item.menuItem.name }}
        </div>
      </div>

      <div class="col-6 col-md-2 text-right">
        <div class="text-caption text-grey-6 lt-md">Valor Real</div>
        <div class="text-body2 text-grey-8">
          R$ {{ formatPrice(basePrice) }}
        </div>
      </div>

      <div class="col-6 col-md-2 text-right">
        <div class="text-caption text-grey-6 lt-md">No Cardápio</div>
        <div class="text-body2 text-weight-bold">
          R$ {{ formatPrice(menuPrice) }}
        </div>
      </div>

      <div class="col-12 col-md-3">
        <div class="row justify-end q-gutter-xs">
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
      </div>
    </div>
  </q-item>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { MenuToMenuItem } from "@/services/menu.service";

const props = defineProps<{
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

const basePrice = computed(() => Number(props.item.menuItem.price ?? 0));
const menuPrice = computed(() => Number(props.item.price ?? 0));

function formatPrice(value: number): string {
  return Number(value).toFixed(2).replace(".", ",");
}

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
