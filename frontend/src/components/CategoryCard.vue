<template>
  <q-item>
    <q-item-section>
      <q-item-label>{{ category.name }}</q-item-label>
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
import type { Category } from "@/services/category.service";

const props = defineProps<{
  category: Category;
}>();

const emit = defineEmits<{
  edit: [category: Category];
  delete: [category: Category];
}>();

function onEdit() {
  emit("edit", props.category);
}

function onDelete() {
  emit("delete", props.category);
}
</script>
