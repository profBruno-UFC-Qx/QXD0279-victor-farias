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

        <q-toolbar-title> Cardápio Inteligente </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header></q-item-label>

        <EssentialLink
          v-for="link in linksList"
          :key="link.label"
          v-bind="link"
        />
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import EssentialLink, {
  type EssentialLinkProps
} from "@/components/EssentialLink.vue";

const linksList: EssentialLinkProps[] = [
  {
    label: "Usuários",
    icon: "people",
    link: "/users"
  },
  {
    label: "Cardápios",
    icon: "restaurant_menu",
    link: "/menus"
  },
  {
    label: "Itens do Cardápio",
    icon: "fastfood",
    link: "/menuItems"
  },
  {
    label: "Tags",
    icon: "label",
    link: "/tags"
  },
  {
    label: "Receitas",
    icon: "receipt_long",
    link: "/recipes"
  },
  {
    label: "Ingredientes",
    icon: "scale",
    link: "/ingredient"
  }
];

const leftDrawerOpen = ref(false);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}
</script>
