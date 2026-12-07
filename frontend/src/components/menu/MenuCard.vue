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
        <q-item-section avatar>
          <q-icon name="fastfood" color="grey-7" size="20px" />
        </q-item-section>
        <q-item-section class="text-grey-8">
          {{ itemCount }} {{ itemCount === 1 ? "item" : "itens" }} no cardápio
        </q-item-section>
      </q-item>
    </q-list>

    <q-card-actions align="right">
      <q-btn
        flat
        color="grey-8"
        icon="open_in_new"
        label="Público"
        :to="`/menu/${menu.id}`"
      />
      <q-btn flat color="secondary" label="Ver Itens" @click="onView" />
      <q-btn flat color="primary" label="Editar" @click="onEdit" />
      <q-btn
        v-if="canDelete"
        flat
        color="negative"
        label="Excluir"
        @click="onDelete"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Menu } from "@/services/menu.service";

const props = withDefaults(
  defineProps<{
    menu: Menu;
    canDelete?: boolean;
  }>(),
  {
    canDelete: true
  }
);

const emit = defineEmits<{
  view: [menu: Menu];
  edit: [menu: Menu];
  delete: [menu: Menu];
}>();

const itemCount = computed(() => props.menu.menuToMenuItems?.length ?? 0);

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
