<template>
  <q-item>
    <q-item-section avatar>
      <q-avatar square color="grey-3" />
    </q-item-section>

    <q-item-section>
      <q-item-label>{{ menuItem.name }}</q-item-label>
      <q-item-label caption lines="1">
        {{ menuItem.description || "Sem descrição" }}
      </q-item-label>
      <q-item-label v-if="menuItem.tags && menuItem.tags.length > 0" caption>
        <q-chip v-for="tag in menuItem.tags" :key="tag.id" dense size="sm">
          {{ tag.name }}
        </q-chip>
      </q-item-label>
    </q-item-section>

    <q-item-section side>
      <q-item-label>R$ {{ formatPrice(menuItem.price) }}</q-item-label>
    </q-item-section>

    <q-item-section side>
      <div class="row q-gutter-xs">
        <q-btn flat round dense icon="edit" @click="onEdit" />
        <q-btn
          flat
          round
          dense
          color="negative"
          icon="delete"
          @click="onDelete"
        />
      </div>
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">
import type { MenuItem } from "@/services/menuItem.service";

const props = defineProps<{
  menuItem: MenuItem;
}>();

const emit = defineEmits<{
  edit: [menuItem: MenuItem];
  delete: [menuItem: MenuItem];
}>();

function formatPrice(value: number): string {
  return Number(value).toFixed(2).replace(".", ",");
}

function onEdit() {
  emit("edit", props.menuItem);
}

function onDelete() {
  emit("delete", props.menuItem);
}
</script>
