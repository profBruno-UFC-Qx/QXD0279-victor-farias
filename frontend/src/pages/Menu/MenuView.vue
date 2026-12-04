<template>
  <q-layout view="lHh Lpr lFf" class="menu-view-page">
    <q-page-container>
      <q-page>
        <div v-if="loading" class="flex flex-center q-pa-xl">
          <q-spinner color="primary" size="3em" />
        </div>

        <div
          v-else-if="!menu"
          class="text-center text-grey text-italic q-pa-xl"
        >
          Cardápio não encontrado
        </div>

        <template v-else>
          <MenuViewHeader
            :name="menu.name"
            :menu-date="menu.menu_date"
            :theme="theme"
            :section-links="sectionLinks"
          />

          <main class="menu-view-content">
            <div
              v-if="sections.length === 0"
              class="text-center text-grey text-italic q-pa-xl"
            >
              Nenhum item disponível neste cardápio
            </div>

            <MenuViewCategory
              v-for="section in sections"
              :key="section.key"
              :section-key="section.key"
              :title="section.title"
              :items="section.items"
              :theme="theme"
            />
          </main>
        </template>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useQuasar } from "quasar";
import MenuViewHeader, {
  type SectionLink
} from "@/components/menuView/MenuViewHeader.vue";
import MenuViewCategory from "@/components/menuView/MenuViewCategory.vue";
import { categoryService, type Category } from "@/services/category.service";
import {
  menuService,
  type Menu,
  type MenuToMenuItem
} from "@/services/menu.service";
import type { MenuStyle } from "@/services/menuStyle.service";
import {
  buildMenuViewTheme,
  DEFAULT_MENU_STYLE,
  loadMenuStyle
} from "@/styles/menuView.style";
import "@/styles/menuView.scss";

interface MenuSection {
  key: string;
  title: string;
  items: MenuToMenuItem[];
}

const quasar = useQuasar();
const route = useRoute();

const menu = ref<Menu | null>(null);
const categories = ref<Category[]>([]);
const menuStyle = ref<MenuStyle>(DEFAULT_MENU_STYLE);
const loading = ref(true);

const theme = computed(() => buildMenuViewTheme(menuStyle.value));

const sections = computed(function (): MenuSection[] {
  const allItems = menu.value?.menuToMenuItems ?? [];
  const result: MenuSection[] = [];

  for (const category of categories.value) {
    const categoryItems = allItems.filter(
      item => item.menuItem.category?.id === category.id
    );
    if (categoryItems.length > 0) {
      result.push({
        key: `cat-${category.id}`,
        title: category.name,
        items: categoryItems
      });
    }
  }

  const uncategorized = allItems.filter(item => !item.menuItem.category);
  if (uncategorized.length > 0) {
    result.push({
      key: "uncategorized",
      title: "Outros",
      items: uncategorized
    });
  }

  return result;
});

const sectionLinks = computed(function (): SectionLink[] {
  return sections.value.map(section => ({
    key: section.key,
    title: section.title
  }));
});

async function fetchMenuView() {
  loading.value = true;
  try {
    const menuId = Number(route.params.id);
    const [menuData, categoriesData] = await Promise.all([
      menuService.getMenuById(menuId),
      categoryService.getCategories()
    ]);

    menu.value = menuData;
    categories.value = categoriesData;
    menuStyle.value = await loadMenuStyle(menuData);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao carregar cardápio";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchMenuView();
});
</script>
