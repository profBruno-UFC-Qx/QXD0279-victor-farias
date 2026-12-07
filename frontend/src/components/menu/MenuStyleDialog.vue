<template>
  <q-dialog v-model="dialogOpen">
    <q-card style="min-width: 350px">
      <q-card-section>
        <div class="text-h6">Estilo do Cardápio</div>
      </q-card-section>

      <q-card-section class="q-pt-none column q-gutter-y-md">
        <q-input
          filled
          v-model="form.primaryColor"
          label="Cor Primária"
          :rules="['anyColor']"
        >
          <template #append>
            <q-icon name="colorize" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-color v-model="form.primaryColor" />
              </q-popup-proxy>
            </q-icon>
          </template>
          <template #prepend>
            <div
              class="rounded-borders"
              :style="{
                width: '20px',
                height: '20px',
                backgroundColor: form.primaryColor
              }"
            />
          </template>
        </q-input>

        <q-input
          filled
          v-model="form.secondaryColor"
          label="Cor Secundária"
          :rules="['anyColor']"
        >
          <template #append>
            <q-icon name="colorize" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-color v-model="form.secondaryColor" />
              </q-popup-proxy>
            </q-icon>
          </template>
          <template #prepend>
            <div
              class="rounded-borders"
              :style="{
                width: '20px',
                height: '20px',
                backgroundColor: form.secondaryColor
              }"
            />
          </template>
        </q-input>
      </q-card-section>

      <q-card-actions align="right" class="text-primary">
        <q-btn flat label="Cancelar" v-close-popup />
        <q-btn
          flat
          color="primary"
          label="Salvar"
          :loading="loading"
          @click="onSubmit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import type { MenuStyle, MenuStylePayload } from "@/services/menuStyle.service";

const dialogOpen = defineModel<boolean>({ required: true });

const props = defineProps<{
  loading: boolean;
  menuStyle: MenuStyle | null;
}>();

const emit = defineEmits<{
  submit: [payload: MenuStylePayload];
}>();

const form = ref<MenuStylePayload>({
  primaryColor: "#1976d2",
  secondaryColor: "#26a69a"
});

function populateForm() {
  if (props.menuStyle) {
    form.value = {
      primaryColor: props.menuStyle.primaryColor,
      secondaryColor: props.menuStyle.secondaryColor
    };
  } else {
    form.value = {
      primaryColor: "#1976d2",
      secondaryColor: "#26a69a"
    };
  }
}

watch(dialogOpen, function (isOpen) {
  if (isOpen) {
    populateForm();
  }
});

function onSubmit() {
  emit("submit", { ...form.value });
}
</script>
