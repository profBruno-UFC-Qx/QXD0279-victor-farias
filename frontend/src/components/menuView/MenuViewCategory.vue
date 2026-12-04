<template>
  <section :id="sectionKey" class="menu-view-section">
    <div class="menu-view-category-header">
      <span class="menu-view-category-bar" :style="theme.categoryBarStyle" />
      <h2 class="menu-view-category-title">{{ title }}</h2>
      <span class="menu-view-category-count">{{ items.length }}</span>
    </div>

    <div class="menu-view-grid">
      <MenuViewItem
        v-for="item in items"
        :key="item.id"
        :item="item"
        :theme="theme"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import MenuViewItem from "@/components/menuView/MenuViewItem.vue";
import type { MenuToMenuItem } from "@/services/menu.service";
import type { MenuViewTheme } from "@/styles/menuView.style";

defineProps<{
  sectionKey: string;
  title: string;
  items: MenuToMenuItem[];
  theme: MenuViewTheme;
}>();
</script>
