<template>
  <div class="flex flex-center q-my-md">
    <q-pagination
      v-model="currentPage"
      :max="maxPage"
      direction-links
      :disable="loading"
      @update:model-value="onChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const currentPage = defineModel<number>({ required: true });

const props = defineProps<{
  hasNextPage: boolean;
  loading: boolean;
}>();

const emit = defineEmits<{
  change: [page: number];
}>();

const maxPage = computed(() =>
  props.hasNextPage ? currentPage.value + 1 : currentPage.value
);

function onChange(value: number) {
  emit("change", value);
}
</script>
