<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title>
          <router-link to="/" class="text-white" style="text-decoration: none">
            Cardápio Inteligente
          </router-link>
        </q-toolbar-title>

        <div
          v-if="authStore.isAuthenticated"
          class="row items-center q-gutter-sm"
        >
          <q-chip dense outline color="white" text-color="white" icon="person">
            {{ authStore.user?.username }}
            <span v-if="roleLabel" class="q-ml-xs text-caption">
              ({{ roleLabel }})
            </span>
          </q-chip>

          <q-btn
            flat
            dense
            no-caps
            icon="logout"
            label="Sair"
            @click="handleLogout"
          />
        </div>

        <q-btn
          v-else
          flat
          dense
          no-caps
          icon="login"
          label="Entrar"
          to="/login"
        />
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      :show-if-above="authStore.isAuthenticated"
      bordered
    >
      <q-list>
        <q-item-label header>Navegação</q-item-label>

        <EssentialLink
          label="Área Pública"
          caption="Cardápios e pratos"
          icon="storefront"
          link="/"
        />

        <template v-if="authStore.isAuthenticated">
          <q-separator class="q-my-sm" />
          <q-item-label header>Gestão</q-item-label>

          <EssentialLink
            v-for="link in visibleManagementLinks"
            :key="link.label"
            :label="link.label"
            :icon="link.icon"
            :link="link.link"
          />
        </template>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import EssentialLink, {
  type EssentialLinkProps
} from "@/components/common/EssentialLink.vue";
import { useAuthStore, type UserRole } from "@/stores/auth";

interface RoleLink extends EssentialLinkProps {
  link: string;
  icon: string;
  roles: UserRole[];
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  moderator: "Moderador",
  kitchen: "Cozinha"
};

const managementLinks: RoleLink[] = [
  {
    label: "Usuários",
    icon: "people",
    link: "/users",
    roles: ["admin"]
  },
  {
    label: "Cardápios",
    icon: "restaurant_menu",
    link: "/menus",
    roles: ["admin", "moderator"]
  },
  {
    label: "Categorias",
    icon: "category",
    link: "/categories",
    roles: ["admin", "moderator"]
  },
  {
    label: "Itens do Cardápio",
    icon: "fastfood",
    link: "/menuItems",
    roles: ["admin", "moderator", "kitchen"]
  },
  {
    label: "Tags",
    icon: "label",
    link: "/tags",
    roles: ["admin", "moderator", "kitchen"]
  }
];

const router = useRouter();
const quasar = useQuasar();
const authStore = useAuthStore();

const leftDrawerOpen = ref(authStore.isAuthenticated);

const visibleManagementLinks = computed(() =>
  managementLinks.filter(item => authStore.hasRole(...item.roles))
);

const roleLabel = computed(() =>
  authStore.role ? ROLE_LABELS[authStore.role] : ""
);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

async function handleLogout() {
  authStore.logout();
  leftDrawerOpen.value = false;
  quasar.notify({
    type: "info",
    message: "Sessão encerrada"
  });
  await router.push("/");
}
</script>
