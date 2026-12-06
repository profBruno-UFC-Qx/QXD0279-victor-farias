<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h4">Categorias</div>
      <q-space />
      <q-btn
        color="primary"
        label="Nova Categoria"
        icon="add"
        @click="openCreateDialog"
      />
    </div>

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
        v-if="categories.length === 0"
        class="text-center text-grey text-italic q-pa-xl"
      >
        Nenhuma categoria cadastrada
      </div>

      <q-list v-else bordered separator>
        <CategoryCard
          v-for="category in categories"
          :key="category.id"
          :category="category"
          @edit="openEditDialog"
          @delete="deleteCategory"
        />
      </q-list>

      <PaginationControls
        v-model="page"
        :has-next-page="hasNextPage"
        :loading="loading"
        @change="onPageChange"
      />
    </template>

    <CategoryDialog
      v-model="showDialog"
      :loading="isSubmitting"
      :category="selectedCategory"
      @submit="saveCategory"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import CategoryCard from "@/components/category/CategoryCard.vue";
import CategoryDialog from "@/components/category/CategoryDialog.vue";
import PaginationControls from "@/components/common/PaginationControls.vue";
import { getAuthToken } from "@/services/api";
import {
  categoryService,
  type Category,
  type CategoryPayload
} from "@/services/category.service";

const quasar = useQuasar();
const router = useRouter();

const pageSize = 6;

const categories = ref<Category[]>([]);
const loading = ref(true);
const page = ref(1);
const hasNextPage = ref(false);

const showDialog = ref(false);
const isSubmitting = ref(false);
const selectedCategory = ref<Category | null>(null);

function openCreateDialog() {
  selectedCategory.value = null;
  showDialog.value = true;
}

function openEditDialog(category: Category) {
  selectedCategory.value = category;
  showDialog.value = true;
}

async function fetchCategories() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      const skip = (page.value - 1) * pageSize;
      const items = await categoryService.getCategories({
        limit: pageSize + 1,
        skip
      });
      hasNextPage.value = items.length > pageSize;
      categories.value = items.slice(0, pageSize);
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar categorias";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

function onPageChange(newPage: number) {
  page.value = newPage;
  fetchCategories();
}

async function saveCategory(payload: CategoryPayload) {
  if (!payload.name || payload.name.trim() === "") {
    quasar.notify({ type: "warning", message: "Preencha o nome da categoria" });
  } else {
    isSubmitting.value = true;
    try {
      if (selectedCategory.value) {
        await categoryService.updateCategory(
          selectedCategory.value.id,
          payload
        );
        quasar.notify({ type: "positive", message: "Categoria atualizada!" });
      } else {
        await categoryService.createCategory(payload);
        quasar.notify({
          type: "positive",
          message: "Categoria criada com sucesso!"
        });
      }
      showDialog.value = false;
      await fetchCategories();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao salvar categoria";
      quasar.notify({ type: "negative", message });
    } finally {
      isSubmitting.value = false;
    }
  }
}

function deleteCategory(category: Category) {
  quasar
    .dialog({
      title: "Excluir Categoria",
      message: `Tem certeza que deseja excluir "${category.name}"? Esta ação não pode ser desfeita.`,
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
        if (categories.value.length === 1 && page.value > 1) {
          page.value -= 1;
        }
        await fetchCategories();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro ao excluir categoria";
        quasar.notify({ type: "negative", message });
      }
    });
}

onMounted(() => {
  fetchCategories();
});
</script>
