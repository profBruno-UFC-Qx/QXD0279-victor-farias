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

    <q-input
      v-model="searchQuery"
      outlined
      dense
      clearable
      debounce="300"
      placeholder="Pesquisar cardápios por nome..."
      class="q-mb-md"
      @update:model-value="fetchMenus"
    >
      <template #prepend>
        <q-icon name="search" />
      </template>
    </q-input>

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
          :can-delete="authStore.isAdmin"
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
import MenuCard from "@/components/menu/MenuCard.vue";
import CreateMenuDialog from "@/components/menu/CreateMenuDialog.vue";
import { getAuthToken } from "@/services/api";
import {
  menuService,
  type Menu,
  type MenuPayload
} from "@/services/menu.service";
import { useAuthStore } from "@/stores/auth";

const quasar = useQuasar();
const router = useRouter();
const authStore = useAuthStore();

const menus = ref<Menu[]>([]);
const loading = ref(true);
const searchQuery = ref<string | null>("");

const showCreateDialog = ref(false);
const isSubmitting = ref(false);

function openCreateDialog() {
  showCreateDialog.value = true;
}

function viewMenu(menu: Menu) {
  router.push(`/menus/${menu.id}`);
}

async function fetchMenus() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      const term = searchQuery.value?.trim() || undefined;
      menus.value = await menuService.getMenus(
        term ? { name: term } : undefined
      );
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar cardápios";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

async function createMenu(payload: MenuPayload) {
  if (!payload.name || !payload.menu_date) {
    quasar.notify({ type: "warning", message: "Preencha o nome e a data" });
  } else {
    isSubmitting.value = true;
    try {
      await menuService.createMenu(payload);
      quasar.notify({
        type: "positive",
        message: "Cardápio criado com sucesso!"
      });
      showCreateDialog.value = false;
      await fetchMenus();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao criar cardápio";
      quasar.notify({ type: "negative", message });
    } finally {
      isSubmitting.value = false;
    }
  }
}

function deleteMenu(menu: Menu) {
  quasar
    .dialog({
      title: "Excluir Cardápio",
      message: `Tem certeza que deseja excluir "${menu.name}"? Esta ação não pode ser desfeita.`,
      cancel: true,
      persistent: true
    })
    .onOk(async function () {
      try {
        await menuService.deleteMenu(menu.id);
        quasar.notify({
          type: "positive",
          message: "Cardápio excluído com sucesso!"
        });
        menus.value = menus.value.filter(m => m.id !== menu.id);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro ao excluir cardápio";
        quasar.notify({ type: "negative", message });
      }
    });
}

function editMenu(menu: Menu) {
  quasar
    .dialog({
      title: "Editar Cardápio",
      message: "Insira o novo nome do cardápio:",
      prompt: {
        model: menu.name,
        type: "text"
      },
      cancel: true,
      persistent: true
    })
    .onOk(async function (newName: string) {
      if (newName && newName.trim() !== "") {
        try {
          await menuService.updateMenu(menu.id, {
            name: newName,
            menu_date: menu.menu_date
          });
          quasar.notify({ type: "positive", message: "Cardápio atualizado!" });
          await fetchMenus();
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Erro ao editar cardápio";
          quasar.notify({ type: "negative", message });
        }
      }
    });
}

onMounted(() => {
  fetchMenus();
});
</script>
