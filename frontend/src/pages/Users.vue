<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h4">Usuários</div>
      <q-space />
      <q-btn
        color="primary"
        label="Novo Usuário"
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
      placeholder="Pesquisar usuários por nome, username ou e-mail..."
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
        v-if="users.length === 0"
        class="text-center text-grey text-italic q-pa-xl"
      >
        Nenhum usuário cadastrado
      </div>

      <q-list v-else bordered separator>
        <UserCard
          v-for="user in users"
          :key="user.id"
          :user="user"
          @edit="openEditDialog"
          @delete="deleteUser"
        />
      </q-list>

      <PaginationControls
        v-model="page"
        :has-next-page="hasNextPage"
        :loading="loading"
        @change="onPageChange"
      />
    </template>

    <UserDialog
      v-model="showDialog"
      :loading="isSubmitting"
      :user="selectedUser"
      @submit="saveUser"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import UserCard from "@/components/user/UserCard.vue";
import UserDialog from "@/components/user/UserDialog.vue";
import PaginationControls from "@/components/common/PaginationControls.vue";
import { getAuthToken } from "@/services/api";
import {
  userService,
  type CreateUserPayload,
  type UpdateUserPayload,
  type User
} from "@/services/user.service";

const quasar = useQuasar();
const router = useRouter();

const pageSize = 6;

const users = ref<User[]>([]);
const loading = ref(true);
const page = ref(1);
const hasNextPage = ref(false);
const searchQuery = ref<string | null>("");

const showDialog = ref(false);
const isSubmitting = ref(false);
const selectedUser = ref<User | null>(null);

function openCreateDialog() {
  selectedUser.value = null;
  showDialog.value = true;
}

function openEditDialog(user: User) {
  selectedUser.value = user;
  showDialog.value = true;
}

async function fetchUsers() {
  loading.value = true;
  try {
    const token = getAuthToken();
    if (!token) {
      await router.push("/");
    } else {
      const skip = (page.value - 1) * pageSize;
      const term = searchQuery.value?.trim() || undefined;
      const items = await userService.getUsers({
        limit: pageSize + 1,
        skip,
        ...(term ? { name: term } : {})
      });
      hasNextPage.value = items.length > pageSize;
      users.value = items.slice(0, pageSize);
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar usuários";
    quasar.notify({ type: "negative", message });
  } finally {
    loading.value = false;
  }
}

function onSearchChange() {
  page.value = 1;
  void fetchUsers();
}

function onPageChange(newPage: number) {
  page.value = newPage;
  fetchUsers();
}

async function saveUser(payload: CreateUserPayload) {
  const missingFields =
    !payload.firstName ||
    !payload.lastName ||
    !payload.email ||
    !payload.username ||
    (!selectedUser.value && !payload.password);

  if (missingFields) {
    quasar.notify({
      type: "warning",
      message: "Preencha todos os campos obrigatórios"
    });
  } else {
    isSubmitting.value = true;
    try {
      if (selectedUser.value) {
        const updatePayload: UpdateUserPayload = {
          firstName: payload.firstName,
          lastName: payload.lastName,
          email: payload.email,
          username: payload.username,
          role: payload.role
        };
        if (payload.password) {
          updatePayload.password = payload.password;
        }
        await userService.patchUser(selectedUser.value.id, updatePayload);
        quasar.notify({ type: "positive", message: "Usuário atualizado!" });
      } else {
        await userService.createUser(payload);
        quasar.notify({
          type: "positive",
          message: "Usuário criado com sucesso!"
        });
      }
      showDialog.value = false;
      await fetchUsers();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao salvar usuário";
      quasar.notify({ type: "negative", message });
    } finally {
      isSubmitting.value = false;
    }
  }
}

function deleteUser(user: User) {
  quasar
    .dialog({
      title: "Excluir Usuário",
      message: `Tem certeza que deseja excluir "${user.firstName} ${user.lastName}"? Esta ação não pode ser desfeita.`,
      cancel: true,
      persistent: true
    })
    .onOk(async function () {
      try {
        await userService.deleteUser(user.id);
        quasar.notify({
          type: "positive",
          message: "Usuário excluído com sucesso!"
        });
        if (users.value.length === 1 && page.value > 1) {
          page.value -= 1;
        }
        await fetchUsers();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro ao excluir usuário";
        quasar.notify({ type: "negative", message });
      }
    });
}

onMounted(() => {
  fetchUsers();
});
</script>
