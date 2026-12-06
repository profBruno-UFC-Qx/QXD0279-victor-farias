<template>
  <q-page class="public-home bg-grey-1">
    <section class="public-hero text-white q-px-md q-py-xl">
      <div class="public-container">
        <div class="text-overline text-grey-3">Área Pública</div>
        <h1 class="text-h3 text-weight-bold q-mt-xs q-mb-sm">
          Cardápios &amp; Pratos
        </h1>
        <p class="text-subtitle1 text-grey-3 q-mb-lg" style="max-width: 600px">
          Explore os cardápios disponíveis do restaurante e encontre seus pratos
          favoritos sem precisar fazer login.
        </p>

        <q-input
          v-model="searchQuery"
          outlined
          dense
          clearable
          debounce="300"
          bg-color="white"
          placeholder="Buscar pratos pelo nome..."
          style="max-width: 460px"
          @update:model-value="fetchMenuItems"
        >
          <template #prepend>
            <q-icon name="search" color="primary" />
          </template>
        </q-input>
      </div>
    </section>

    <div class="public-container q-pa-md q-py-lg">
      <section class="q-mb-xl">
        <div class="row items-center justify-between q-mb-md">
          <div>
            <div class="text-h5 text-weight-bold text-grey-9">
              Cardápios Disponíveis
            </div>
            <div class="text-caption text-grey-7">
              Selecione um cardápio para visualizar a versão completa
            </div>
          </div>
          <q-badge color="primary" outline class="q-pa-xs q-px-sm">
            {{ menus.length }}
            {{ menus.length === 1 ? "cardápio" : "cardápios" }}
          </q-badge>
        </div>

        <div v-if="loadingMenus" class="flex flex-center q-pa-xl">
          <q-spinner color="primary" size="3em" />
        </div>

        <q-card
          v-else-if="menus.length === 0"
          flat
          bordered
          class="text-center text-grey-7 q-pa-xl bg-white"
        >
          <q-icon name="restaurant_menu" size="42px" color="grey-5" />
          <div class="q-mt-sm">Nenhum cardápio disponível no momento.</div>
        </q-card>

        <div v-else class="row q-col-gutter-md">
          <div
            v-for="menu in menus"
            :key="menu.id"
            class="col-12 col-sm-6 col-md-4"
          >
            <q-card bordered class="menu-public-card column full-height">
              <q-card-section
                class="text-white"
                :style="getMenuBannerStyle(menu)"
              >
                <div class="text-h6 text-weight-bold">{{ menu.name }}</div>
                <div class="text-caption" style="opacity: 0.9">
                  {{ formatDate(menu.menu_date) }}
                </div>
              </q-card-section>

              <q-card-section class="col">
                <div class="row items-center text-caption text-grey-7 q-mb-sm">
                  <q-icon name="fastfood" size="16px" class="q-mr-xs" />
                  <span>
                    {{ getMenuItemCount(menu) }}
                    {{
                      getMenuItemCount(menu) === 1
                        ? "prato disponível"
                        : "pratos disponíveis"
                    }}
                  </span>
                </div>

                <div
                  v-if="menu.menuToMenuItems && menu.menuToMenuItems.length > 0"
                  class="row q-gutter-xs"
                >
                  <q-chip
                    v-for="entry in menu.menuToMenuItems.slice(0, 3)"
                    :key="entry.id"
                    dense
                    size="sm"
                    color="grey-2"
                    text-color="grey-9"
                  >
                    {{ entry.menuItem.name }}
                  </q-chip>
                  <q-chip
                    v-if="menu.menuToMenuItems.length > 3"
                    dense
                    size="sm"
                    color="primary"
                    text-color="white"
                  >
                    +{{ menu.menuToMenuItems.length - 3 }}
                  </q-chip>
                </div>

                <div v-else class="text-caption text-grey-6 text-italic">
                  Nenhum prato adicionado ainda
                </div>
              </q-card-section>

              <q-separator />

              <q-card-actions align="right">
                <q-btn
                  flat
                  no-caps
                  color="primary"
                  icon-right="arrow_forward"
                  label="Ver cardápio"
                  :to="`/menu/${menu.id}`"
                />
              </q-card-actions>
            </q-card>
          </div>
        </div>
      </section>

      <section>
        <div class="row items-center justify-between q-mb-sm">
          <div>
            <div class="text-h5 text-weight-bold text-grey-9">
              Pratos Disponíveis
            </div>
            <div class="text-caption text-grey-7">
              Filtre por categoria ou pesquise pelo nome do prato
            </div>
          </div>
          <q-badge color="secondary" outline class="q-pa-xs q-px-sm">
            {{ menuItems.length }}
            {{ menuItems.length === 1 ? "prato" : "pratos" }}
          </q-badge>
        </div>

        <div
          v-if="categories.length > 0"
          class="row q-gutter-xs q-mb-md q-mt-xs"
        >
          <q-chip
            clickable
            :outline="selectedCategoryId !== null"
            color="primary"
            :text-color="selectedCategoryId === null ? 'white' : 'primary'"
            @click="selectCategory(null)"
          >
            Todas
          </q-chip>
          <q-chip
            v-for="category in categories"
            :key="category.id"
            clickable
            :outline="selectedCategoryId !== category.id"
            color="primary"
            :text-color="
              selectedCategoryId === category.id ? 'white' : 'primary'
            "
            @click="selectCategory(category.id)"
          >
            {{ category.name }}
          </q-chip>
        </div>

        <div v-if="loadingItems" class="flex flex-center q-pa-xl">
          <q-spinner color="primary" size="3em" />
        </div>

        <q-card
          v-else-if="menuItems.length === 0"
          flat
          bordered
          class="text-center text-grey-7 q-pa-xl bg-white"
        >
          <q-icon name="search_off" size="42px" color="grey-5" />
          <div class="q-mt-sm">
            Nenhum prato encontrado para os filtros selecionados.
          </div>
        </q-card>

        <div v-else class="row q-col-gutter-md">
          <div
            v-for="item in menuItems"
            :key="item.id"
            class="col-12 col-sm-6 col-md-4"
          >
            <q-card bordered flat class="column full-height bg-white">
              <q-card-section class="col">
                <div
                  class="row items-start justify-between no-wrap q-gutter-x-sm"
                >
                  <div class="text-subtitle1 text-weight-bold text-grey-9">
                    {{ item.name }}
                  </div>
                  <div
                    class="text-subtitle1 text-weight-bold text-primary no-wrap"
                  >
                    R$ {{ formatPrice(item.price) }}
                  </div>
                </div>

                <div v-if="item.category" class="q-mt-xs">
                  <q-badge color="grey-3" text-color="grey-8">
                    {{ item.category.name }}
                  </q-badge>
                </div>

                <p class="text-body2 text-grey-7 q-mt-sm q-mb-none">
                  {{ item.description }}
                </p>
              </q-card-section>

              <q-card-section
                v-if="item.tags && item.tags.length > 0"
                class="q-pt-none"
              >
                <div class="row q-gutter-xs">
                  <q-chip
                    v-for="tag in item.tags"
                    :key="tag.id"
                    dense
                    size="sm"
                    outline
                    color="secondary"
                  >
                    {{ tag.name }}
                  </q-chip>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </section>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useQuasar } from "quasar";
import { categoryService, type Category } from "@/services/category.service";
import { menuService, type Menu } from "@/services/menu.service";
import {
  menuItemService,
  type MenuItem,
  type MenuItemsQuery
} from "@/services/menuItem.service";

const quasar = useQuasar();

const menus = ref<Menu[]>([]);
const categories = ref<Category[]>([]);
const menuItems = ref<MenuItem[]>([]);

const searchQuery = ref<string | null>("");
const selectedCategoryId = ref<number | null>(null);

const loadingMenus = ref(true);
const loadingItems = ref(true);

function getMenuItemCount(menu: Menu): number {
  return menu.menuToMenuItems?.length ?? 0;
}

function getMenuBannerStyle(menu: Menu): Record<string, string> {
  const primary = menu.menuStyle?.primaryColor || "#1e293b";
  const secondary = menu.menuStyle?.secondaryColor || "#0f766e";

  return {
    background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`
  };
}

function formatDate(dateString: string): string {
  const parts = dateString.split("-");
  if (parts.length === 3) {
    const date = new Date(
      Number(parts[0]),
      Number(parts[1]) - 1,
      Number(parts[2])
    );
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    }
  }
  return dateString;
}

function formatPrice(value: number): string {
  return Number(value).toFixed(2).replace(".", ",");
}

async function fetchMenusAndCategories() {
  loadingMenus.value = true;
  try {
    const [menusData, categoriesData] = await Promise.all([
      menuService.getMenus(),
      categoryService.getCategories()
    ]);
    menus.value = menusData;
    categories.value = categoriesData;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao carregar cardápios";
    quasar.notify({ type: "negative", message });
  } finally {
    loadingMenus.value = false;
  }
}

async function fetchMenuItems() {
  loadingItems.value = true;
  try {
    const query: MenuItemsQuery = {};

    if (selectedCategoryId.value !== null) {
      query.categoryId = selectedCategoryId.value;
    }

    if (searchQuery.value && searchQuery.value.trim() !== "") {
      query.name = searchQuery.value.trim();
    }

    menuItems.value = await menuItemService.getMenuItems(query);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao carregar pratos";
    quasar.notify({ type: "negative", message });
  } finally {
    loadingItems.value = false;
  }
}

function selectCategory(categoryId: number | null) {
  selectedCategoryId.value = categoryId;
  void fetchMenuItems();
}

onMounted(() => {
  void fetchMenusAndCategories();
  void fetchMenuItems();
});
</script>

<style scoped lang="scss">
.public-hero {
  background: linear-gradient(135deg, #1e293b 0%, #0f766e 100%);
}

.public-container {
  max-width: 1140px;
  margin: 0 auto;
}

.menu-public-card {
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.1);
  }
}
</style>
