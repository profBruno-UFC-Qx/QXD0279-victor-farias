<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h4">Tags</div>
      <q-space />
      <q-btn
        color="primary"
        label="Nova Tag"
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
      placeholder="Pesquisar tags por nome..."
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
        v-if="tags.length === 0"
        class="text-center text-grey text-italic q-pa-xl"
      >
        Nenhuma tag cadastrada
      </div>

      <q-list v-else bordered separator>
        <TagCard
          v-for="tag in tags"
          :key="tag.id"
          :tag="tag"
          @edit="openEditDialog"
          @delete="deleteTag"
        />
      </q-list>

      <PaginationControls
        v-model="page"
        :has-next-page="hasNextPage"
        :loading="loading"
        @change="onPageChange"
      />
    </template>

    <TagDialog
      v-model="showDialog"
      :loading="isSubmitting"
      :tag="selectedTag"
      @submit="saveTag"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import TagCard from "@/components/tag/TagCard.vue";
import TagDialog from "@/components/tag/TagDialog.vue";
import PaginationControls from "@/components/common/PaginationControls.vue";
import { getAuthToken } from "@/services/api";
import { tagService, type Tag, type TagPayload } from "@/services/tag.service";

const quasar = useQuasar();
const router = useRouter();

const pageSize = 6;

const tags = ref<Tag[]>([]);
const loading = ref(true);
const page = ref(1);
const hasNextPage = ref(false);
const searchQuery = ref<string | null>("");

const showDialog = ref(false);
const isSubmitting = ref(false);
const selectedTag = ref<Tag | null>(null);

function openCreateDialog() {
  selectedTag.value = null;
  showDialog.value = true;
}

function openEditDialog(tag: Tag) {
  selectedTag.value = tag;
  showDialog.value = true;
}

async function fetchTags() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      const skip = (page.value - 1) * pageSize;
      const term = searchQuery.value?.trim() || undefined;
      const items = await tagService.getTags({
        limit: pageSize + 1,
        skip,
        ...(term ? { name: term } : {})
      });
      hasNextPage.value = items.length > pageSize;
      tags.value = items.slice(0, pageSize);
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar tags";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

function onSearchChange() {
  page.value = 1;
  void fetchTags();
}

function onPageChange(newPage: number) {
  page.value = newPage;
  fetchTags();
}

async function saveTag(payload: TagPayload) {
  if (!payload.name || payload.name.trim() === "") {
    quasar.notify({ type: "warning", message: "Preencha o nome da tag" });
  } else {
    isSubmitting.value = true;
    try {
      if (selectedTag.value) {
        await tagService.updateTag(selectedTag.value.id, payload);
        quasar.notify({ type: "positive", message: "Tag atualizada!" });
      } else {
        await tagService.createTag(payload);
        quasar.notify({ type: "positive", message: "Tag criada com sucesso!" });
      }
      showDialog.value = false;
      await fetchTags();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao salvar tag";
      quasar.notify({ type: "negative", message });
    } finally {
      isSubmitting.value = false;
    }
  }
}

function deleteTag(tag: Tag) {
  quasar
    .dialog({
      title: "Excluir Tag",
      message: `Tem certeza que deseja excluir "${tag.name}"? Esta ação não pode ser desfeita.`,
      cancel: true,
      persistent: true
    })
    .onOk(async function () {
      try {
        await tagService.deleteTag(tag.id);
        quasar.notify({
          type: "positive",
          message: "Tag excluída com sucesso!"
        });
        if (tags.value.length === 1 && page.value > 1) {
          page.value -= 1;
        }
        await fetchTags();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro ao excluir tag";
        quasar.notify({ type: "negative", message });
      }
    });
}

onMounted(() => {
  fetchTags();
});
</script>
