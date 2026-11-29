<template>
  <q-card bordered class="shadow-2">
    <q-card-section
      class="bg-primary text-white"
      :style="
        menu.menuStyle
          ? { backgroundColor: menu.menuStyle.primaryColor }
          : undefined
      "
    >
      <div class="text-h6">{{ menu.name }}</div>
      <div class="text-subtitle2">{{ menu.menu_date }}</div>
    </q-card-section>

    <q-separator />

    <q-list separator dense class="q-py-sm">
      <q-item>
        <q-item-section class="text-grey text-italic">
          Descrição descrição
        </q-item-section>
      </q-item>
    </q-list>

    <q-card-actions align="right">
      <q-btn flat color="secondary" label="Ver Itens" @click="onView" />
      <q-btn flat color="primary" label="Editar" @click="onEdit" />
      <q-btn flat color="negative" label="Excluir" @click="onDelete" />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import type { Menu } from "@/services/menu.service";

const props = defineProps<{
  menu: Menu;
}>();

const emit = defineEmits<{
  view: [menu: Menu];
  edit: [menu: Menu];
  delete: [menu: Menu];
}>();

function onView() {
  emit("view", props.menu);
}

function onEdit() {
  emit("edit", props.menu);
}

function onDelete() {
  emit("delete", props.menu);
}
</script>
