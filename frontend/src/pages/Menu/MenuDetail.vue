<template>
  <q-page padding>
    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner color="primary" size="3em" />
    </div>

    <template v-else-if="menu">
      <MenuDetailHeader
        :name="menu.name"
        :menu-date="menu.menu_date"
        @back="goBack"
        @add="openAddDialog"
        @add-category="openCategoryDialog"
        @edit-style="openStyleDialog"
        @preview="openMenuView"
      />

      <div
        v-if="categories.length === 0 && uncategorizedItems.length === 0"
        class="text-center text-grey text-italic q-pa-xl"
      >
        Nenhum item cadastrado neste cardápio
      </div>

      <div v-else class="column q-gutter-md">
        <MenuCategoryBox
          v-for="(category, index) in categories"
          :key="category.id"
          :title="category.name"
          :items="getItemsByCategory(category.id)"
          :reorderable="true"
          :is-first="index === 0"
          :is-last="index === categories.length - 1"
          :disabled="isReordering"
          @move-up="moveCategory(index, index - 1)"
          @move-down="moveCategory(index, index + 1)"
          @delete="removeCategory(category)"
          @move-item="(from, to) => moveItemInGroup(category.id, from, to)"
          @edit-item="openEditItemDialog"
          @delete-item="removeItem"
        />

        <MenuCategoryBox
          v-if="uncategorizedItems.length > 0"
          title="Sem categoria"
          :items="uncategorizedItems"
          :reorderable="false"
          :is-first="true"
          :is-last="true"
          :disabled="isReordering"
          @move-item="(from, to) => moveItemInGroup(null, from, to)"
          @edit-item="openEditItemDialog"
          @delete-item="removeItem"
        />
      </div>
    </template>

    <AddMenuItemDialog
      v-model="showAddDialog"
      :loading="isSubmitting"
      :available-items="availableItems"
      :available-categories="categories"
      @submit="addItem"
    />

    <MenuItemDialog
      v-model="showEditItemDialog"
      :loading="isSavingItem"
      :menu-item="selectedItem"
      :available-tags="tags"
      :available-categories="categories"
      @submit="saveEditedItem"
    />

    <CategoryDialog
      v-model="showCategoryDialog"
      :loading="isSavingCategory"
      :category="null"
      @submit="createCategory"
    />

    <MenuStyleDialog
      v-model="showStyleDialog"
      :loading="isSavingStyle"
      :menu-style="menu?.menuStyle ?? null"
      @submit="saveMenuStyle"
    />
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import MenuDetailHeader from "@/components/menu/MenuDetailHeader.vue";
import MenuCategoryBox from "@/components/menu/MenuCategoryBox.vue";
import AddMenuItemDialog, {
  type AddMenuItemSubmit
} from "@/components/menu/AddMenuItemDialog.vue";
import MenuItemDialog from "@/components/menuItem/MenuItemDialog.vue";
import CategoryDialog from "@/components/category/CategoryDialog.vue";
import MenuStyleDialog from "@/components/menu/MenuStyleDialog.vue";
import { getAuthToken } from "@/services/api";
import {
  categoryService,
  type Category,
  type CategoryPayload
} from "@/services/category.service";
import {
  menuStyleService,
  type MenuStylePayload
} from "@/services/menuStyle.service";
import {
  menuService,
  type Menu,
  type MenuToMenuItem
} from "@/services/menu.service";
import {
  menuItemService,
  type MenuItem,
  type MenuItemPayload
} from "@/services/menuItem.service";
import { tagService, type Tag } from "@/services/tag.service";

const quasar = useQuasar();
const route = useRoute();
const router = useRouter();

const menu = ref<Menu | null>(null);
const availableItems = ref<MenuItem[]>([]);
const categories = ref<Category[]>([]);
const tags = ref<Tag[]>([]);
const loading = ref(true);
const isReordering = ref(false);
const showAddDialog = ref(false);
const isSubmitting = ref(false);
const showCategoryDialog = ref(false);
const isSavingCategory = ref(false);
const showEditItemDialog = ref(false);
const isSavingItem = ref(false);
const selectedItem = ref<MenuItem | null>(null);
const showStyleDialog = ref(false);
const isSavingStyle = ref(false);

const items = computed(() => menu.value?.menuToMenuItems ?? []);

const uncategorizedItems = computed(() =>
  items.value.filter(item => !item.menuItem.category)
);

function getItemsByCategory(categoryId: number): MenuToMenuItem[] {
  return items.value.filter(item => item.menuItem.category?.id === categoryId);
}

function getMenuId(): number {
  return Number(route.params.id);
}

function goBack() {
  router.push("/menus");
}

function openAddDialog() {
  showAddDialog.value = true;
}

function openCategoryDialog() {
  showCategoryDialog.value = true;
}

function openStyleDialog() {
  showStyleDialog.value = true;
}

function openMenuView() {
  router.push(`/menu/${getMenuId()}`);
}

async function fetchMenu() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      menu.value = await menuService.getMenuById(getMenuId());
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar cardápio";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

async function fetchAvailableItems() {
  try {
    availableItems.value = await menuItemService.getMenuItems();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar pratos";
    quasar.notify({ type: "negative", message });
  }
}

async function fetchCategories() {
  try {
    categories.value = await categoryService.getCategories();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar categorias";
    quasar.notify({ type: "negative", message });
  }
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

async function openEditItemDialog(item: MenuToMenuItem) {
  try {
    selectedItem.value = await menuItemService.getMenuItemById(
      item.menuItem.id
    );
    showEditItemDialog.value = true;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar prato";
    quasar.notify({ type: "negative", message });
  }
}

async function saveEditedItem(payload: MenuItemPayload) {
  if (!payload.name || !payload.description || payload.price <= 0) {
    quasar.notify({
      type: "warning",
      message: "Preencha o nome, a descrição e um preço válido"
    });
  } else if (selectedItem.value) {
    isSavingItem.value = true;
    try {
      await menuItemService.updateMenuItem(selectedItem.value.id, payload);
      quasar.notify({ type: "positive", message: "Prato atualizado!" });
      showEditItemDialog.value = false;
      await fetchMenu();
      await fetchAvailableItems();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao editar prato";
      quasar.notify({ type: "negative", message });
    } finally {
      isSavingItem.value = false;
    }
  }
}

function removeItem(item: MenuToMenuItem) {
  quasar
    .dialog({
      title: "Remover do Cardápio",
      message: `Tem certeza que deseja remover "${item.menuItem.name}" deste cardápio?`,
      cancel: true,
      persistent: true
    })
    .onOk(async function () {
      try {
        await menuService.removeItemFromMenu(getMenuId(), item.id);
        quasar.notify({
          type: "positive",
          message: "Item removido do cardápio!"
        });
        await fetchMenu();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Erro ao remover item do cardápio";
        quasar.notify({ type: "negative", message });
      }
    });
}

async function moveCategory(fromIndex: number, toIndex: number) {
  const updated = [...categories.value];
  const moved = updated[fromIndex];
  const target = updated[toIndex];

  if (moved && target) {
    updated[fromIndex] = target;
    updated[toIndex] = moved;

    isReordering.value = true;
    try {
      const categoryIds = updated.map(cat => cat.id);
      categories.value = await categoryService.reorderCategories(categoryIds);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao reordenar categorias";
      quasar.notify({ type: "negative", message });
    } finally {
      isReordering.value = false;
    }
  }
}

async function moveItemInGroup(
  categoryId: number | null,
  fromIndex: number,
  toIndex: number
) {
  const groupItems =
    categoryId === null
      ? [...uncategorizedItems.value]
      : [...getItemsByCategory(categoryId)];

  const moved = groupItems[fromIndex];
  const target = groupItems[toIndex];

  if (moved && target) {
    groupItems[fromIndex] = target;
    groupItems[toIndex] = moved;

    const orderedIds: number[] = [];

    for (const category of categories.value) {
      const catItems =
        category.id === categoryId
          ? groupItems
          : getItemsByCategory(category.id);
      for (const item of catItems) {
        orderedIds.push(item.id);
      }
    }

    const otherItems =
      categoryId === null ? groupItems : uncategorizedItems.value;
    for (const item of otherItems) {
      orderedIds.push(item.id);
    }

    isReordering.value = true;
    try {
      menu.value = await menuService.reorderMenuItems(getMenuId(), orderedIds);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao reordenar itens";
      quasar.notify({ type: "negative", message });
    } finally {
      isReordering.value = false;
    }
  }
}

async function addItem(payload: AddMenuItemSubmit) {
  if (payload.price <= 0) {
    quasar.notify({ type: "warning", message: "Informe um preço válido" });
  } else {
    isSubmitting.value = true;
    try {
      if (payload.categoryId !== null) {
        await menuItemService.patchMenuItem(payload.id, {
          categoryId: payload.categoryId
        });
      }
      await menuService.addItemsToMenu(getMenuId(), [
        { id: payload.id, price: payload.price }
      ]);
      quasar.notify({
        type: "positive",
        message: "Item adicionado ao cardápio!"
      });
      showAddDialog.value = false;
      await fetchMenu();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao adicionar item";
      quasar.notify({ type: "negative", message });
    } finally {
      isSubmitting.value = false;
    }
  }
}

async function createCategory(payload: CategoryPayload) {
  if (!payload.name || payload.name.trim() === "") {
    quasar.notify({ type: "warning", message: "Preencha o nome da categoria" });
  } else {
    isSavingCategory.value = true;
    try {
      await categoryService.createCategory(payload);
      quasar.notify({
        type: "positive",
        message: "Categoria criada com sucesso!"
      });
      showCategoryDialog.value = false;
      await fetchCategories();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao criar categoria";
      quasar.notify({ type: "negative", message });
    } finally {
      isSavingCategory.value = false;
    }
  }
}

function removeCategory(category: Category) {
  quasar
    .dialog({
      title: "Excluir Categoria",
      message: `Tem certeza que deseja excluir "${category.name}"?`,
      cancel: true,
      persistent: true
    })
    .onOk(async function () {
      try {
        await categoryService.deleteCategory(category.id);
        quasar.notify({
          type: "positive",
          message: "Categoria excluída com sucesso!"
        });
        await fetchCategories();
        await fetchMenu();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro ao excluir categoria";
        quasar.notify({ type: "negative", message });
      }
    });
}

async function saveMenuStyle(payload: MenuStylePayload) {
  isSavingStyle.value = true;
  try {
    if (menu.value?.menuStyle) {
      await menuStyleService.updateMenuStyle(menu.value.menuStyle.id, payload);
    } else {
      const created = await menuStyleService.createMenuStyle(payload);
      await menuService.patchMenu(getMenuId(), { menuStyleId: created.id });
    }
    quasar.notify({ type: "positive", message: "Estilo salvo com sucesso!" });
    showStyleDialog.value = false;
    await fetchMenu();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao salvar estilo";
    quasar.notify({ type: "negative", message });
  } finally {
    isSavingStyle.value = false;
  }
}

onMounted(() => {
  fetchMenu();
  fetchAvailableItems();
  fetchCategories();
  fetchTags();
});
</script>
