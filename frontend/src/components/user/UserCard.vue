<template>
  <q-item>
    <q-item-section>
      <q-item-label>{{ user.firstName }} {{ user.lastName }}</q-item-label>
      <q-item-label caption>
        @{{ user.username }} · {{ user.email }}
      </q-item-label>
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
import type { User } from "@/services/user.service";

const props = defineProps<{
  user: User;
}>();

const emit = defineEmits<{
  edit: [user: User];
  delete: [user: User];
}>();

function onEdit() {
  emit("edit", props.user);
}

function onDelete() {
  emit("delete", props.user);
}
</script>
