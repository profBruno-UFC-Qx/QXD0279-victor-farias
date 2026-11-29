<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h4">Cardápios</div>
      <q-space />
      <q-btn
        color="primary"
        label="Novo Cardápio"
        icon="add"
        @click="openCreateDialog"
      />
    </div>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <div v-else class="row q-col-gutter-md">
      <div
        v-for="menu in menus"
        :key="menu.id"
        class="col-12 col-sm-6 col-md-4"
      >
        <MenuCard
          :menu="menu"
          @view="viewMenu"
          @edit="editMenu"
          @delete="deleteMenu"
        />
      </div>
    </div>

    <CreateMenuDialog
      v-model="showCreateDialog"
      :loading="isSubmitting"
      @submit="createMenu"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import MenuCard from "@/components/MenuCard.vue";
import CreateMenuDialog from "@/components/CreateMenuDialog.vue";
import { getAuthToken } from "@/services/api";
import {
  menuService,
  type Menu,
  type MenuPayload
} from "@/services/menu.service";

const $q = useQuasar();
const router = useRouter();

const menus = ref<Menu[]>([]);
const loading = ref(true);

const showCreateDialog = ref(false);
const isSubmitting = ref(false);

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Ocorreu um erro inesperado";
}

function openCreateDialog() {
  showCreateDialog.value = true;
}

function viewMenu(menu: Menu) {
  void router.push(`/menus/${menu.id}`);
}

async function fetchMenus() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      menus.value = await menuService.getMenus();
    }
  } catch (error: unknown) {
    $q.notify({ type: "negative", message: getErrorMessage(error) });
  } finally {
    loading.value = false;
  }
}

async function createMenu(payload: MenuPayload) {
  if (!payload.name || !payload.menu_date) {
    $q.notify({ type: "warning", message: "Preencha o nome e a data" });
  } else {
    isSubmitting.value = true;
    try {
      await menuService.createMenu(payload);
      $q.notify({ type: "positive", message: "Cardápio criado com sucesso!" });
      showCreateDialog.value = false;
      await fetchMenus();
    } catch (error: unknown) {
      $q.notify({ type: "negative", message: getErrorMessage(error) });
    } finally {
      isSubmitting.value = false;
    }
  }
}

function deleteMenu(menu: Menu) {
  $q.dialog({
    title: "Excluir Cardápio",
    message: `Tem a certeza que deseja excluir "${menu.name}"? Esta ação não pode ser desfeita.`,
    cancel: true,
    persistent: true
  }).onOk(async function confirmDelete() {
    try {
      await menuService.deleteMenu(menu.id);
      $q.notify({
        type: "positive",
        message: "Cardápio excluído com sucesso!"
      });
      menus.value = menus.value.filter(m => m.id !== menu.id);
    } catch (error: unknown) {
      $q.notify({ type: "negative", message: getErrorMessage(error) });
    }
  });
}

function editMenu(menu: Menu) {
  $q.dialog({
    title: "Editar Cardápio",
    message: "Insira o novo nome do cardápio:",
    prompt: {
      model: menu.name,
      type: "text"
    },
    cancel: true,
    persistent: true
  }).onOk(async function confirmEdit(newName: string) {
    if (newName && newName.trim() !== "") {
      try {
        await menuService.updateMenu(menu.id, {
          name: newName,
          menu_date: menu.menu_date
        });
        $q.notify({ type: "positive", message: "Cardápio atualizado!" });
        await fetchMenus();
      } catch (error: unknown) {
        $q.notify({ type: "negative", message: getErrorMessage(error) });
      }
    }
  });
}

onMounted(() => {
  void fetchMenus();
});
</script>
