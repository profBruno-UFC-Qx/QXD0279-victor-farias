<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h4">Pratos</div>
      <q-space />
      <q-btn
        color="primary"
        label="Novo Prato"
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
      placeholder="Pesquisar pratos por nome..."
      class="q-mb-md"
      @update:model-value="onSearchChange"
    >
      <template #prepend>
        <q-icon name="search" />
      </template>
    </q-input>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <template v-else>
      <PaginationControls
        v-model="page"
        :has-next-page="hasNextPage"
        :loading="loading"
        @change="onPageChange"
      />

      <div
        v-if="menuItems.length === 0"
        class="text-center text-grey text-italic q-pa-xl"
      >
        Nenhum prato cadastrado
      </div>

      <q-list v-else bordered separator>
        <MenuItemCard
          v-for="item in menuItems"
          :key="item.id"
          :menu-item="item"
          @edit="openEditDialog"
          @delete="deleteMenuItem"
        />
      </q-list>

      <PaginationControls
        v-model="page"
        :has-next-page="hasNextPage"
        :loading="loading"
        @change="onPageChange"
      />
    </template>

    <MenuItemDialog
      v-model="showDialog"
      :loading="isSubmitting"
      :menu-item="selectedMenuItem"
      :available-tags="tags"
      @submit="saveMenuItem"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import MenuItemCard from "@/components/menuItem/MenuItemCard.vue";
import MenuItemDialog from "@/components/menuItem/MenuItemDialog.vue";
import PaginationControls from "@/components/common/PaginationControls.vue";
import { getAuthToken } from "@/services/api";
import {
  menuItemService,
  type MenuItem,
  type MenuItemPayload
} from "@/services/menuItem.service";
import { tagService, type Tag } from "@/services/tag.service";

const quasar = useQuasar();
const router = useRouter();

const pageSize = 6;

const menuItems = ref<MenuItem[]>([]);
const tags = ref<Tag[]>([]);
const loading = ref(true);
const page = ref(1);
const hasNextPage = ref(false);
const searchQuery = ref<string | null>("");

const showDialog = ref(false);
const isSubmitting = ref(false);
const selectedMenuItem = ref<MenuItem | null>(null);

function openCreateDialog() {
  selectedMenuItem.value = null;
  showDialog.value = true;
}

function openEditDialog(menuItem: MenuItem) {
  selectedMenuItem.value = menuItem;
  showDialog.value = true;
}

async function fetchTags() {
  try {
    tags.value = await tagService.getTags();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar tags";
    quasar.notify({ type: "negative", message });
  }
}

async function fetchMenuItems() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      const skip = (page.value - 1) * pageSize;
      const term = searchQuery.value?.trim() || undefined;
      const items = await menuItemService.getMenuItems({
        limit: pageSize + 1,
        skip,
        ...(term ? { name: term } : {})
      });
      hasNextPage.value = items.length > pageSize;
      menuItems.value = items.slice(0, pageSize);
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar pratos";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

function onSearchChange() {
  page.value = 1;
  void fetchMenuItems();
}

function onPageChange(newPage: number) {
  page.value = newPage;
  fetchMenuItems();
}

async function saveMenuItem(payload: MenuItemPayload) {
  if (!payload.name || !payload.description || payload.price <= 0) {
    quasar.notify({
      type: "warning",
      message: "Preencha o nome, a descrição e um preço válido"
    });
  } else {
    isSubmitting.value = true;
    try {
      if (selectedMenuItem.value) {
        await menuItemService.updateMenuItem(
          selectedMenuItem.value.id,
          payload
        );
        quasar.notify({ type: "positive", message: "Prato atualizado!" });
      } else {
        await menuItemService.createMenuItem(payload);
        quasar.notify({
          type: "positive",
          message: "Prato criado com sucesso!"
        });
      }
      showDialog.value = false;
      await fetchMenuItems();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao salvar prato";
      quasar.notify({ type: "negative", message });
    } finally {
      isSubmitting.value = false;
    }
  }
}

function deleteMenuItem(menuItem: MenuItem) {
  quasar
    .dialog({
      title: "Excluir Prato",
      message: `Tem certeza que deseja excluir "${menuItem.name}"? Esta ação não pode ser desfeita.`,
      cancel: true,
      persistent: true
    })
    .onOk(async function () {
      try {
        await menuItemService.deleteMenuItem(menuItem.id);
        quasar.notify({
          type: "positive",
          message: "Prato excluído com sucesso!"
        });
        if (menuItems.value.length === 1 && page.value > 1) {
          page.value -= 1;
        }
        await fetchMenuItems();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro ao excluir prato";
        quasar.notify({ type: "negative", message });
      }
    });
}

onMounted(() => {
  fetchMenuItems();
  fetchTags();
});
</script>
