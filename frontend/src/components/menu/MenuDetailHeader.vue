<template>
  <div class="row items-center q-mb-md q-gutter-sm">
    <q-btn flat round dense icon="arrow_back" @click="onBack" />
    <div>
      <div class="text-h4">{{ name }}</div>
      <div class="text-subtitle2 text-grey">{{ menuDate }}</div>
    </div>
    <q-space />
    <q-btn
      flat
      color="secondary"
      label="Visualizar"
      icon="open_in_new"
      @click="onPreview"
    />
    <q-btn
      outline
      color="primary"
      label="Estilo"
      icon="palette"
      @click="onEditStyle"
    />
    <q-btn
      outline
      color="primary"
      label="Nova Categoria"
      icon="category"
      @click="onAddCategory"
    />
    <q-btn
      color="primary"
      label="Adicionar Item"
      icon="add"
      @click="onAdd"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  name: string;
  menuDate: string;
}>();

const emit = defineEmits<{
  back: [];
  add: [];
  addCategory: [];
  editStyle: [];
  preview: [];
}>();

function onBack() {
  emit("back");
}

function onAdd() {
  emit("add");
}

function onAddCategory() {
  emit("addCategory");
}

function onEditStyle() {
  emit("editStyle");
}

function onPreview() {
  emit("preview");
}
</script>
