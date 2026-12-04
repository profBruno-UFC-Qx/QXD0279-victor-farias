<template>
  <q-item>
    <q-item-section>
      <q-item-label>{{ tag.name }}</q-item-label>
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
import type { Tag } from "@/services/tag.service";

const props = defineProps<{
  tag: Tag;
}>();

const emit = defineEmits<{
  edit: [tag: Tag];
  delete: [tag: Tag];
}>();

function onEdit() {
  emit("edit", props.tag);
}

function onDelete() {
  emit("delete", props.tag);
}
</script>
