<template>
  <article class="menu-view-card">
    <div class="menu-view-card-body">
      <div>
        <div class="menu-view-item-name">{{ item.menuItem.name }}</div>
        <div
          v-if="item.menuItem.description"
          class="menu-view-item-description"
        >
          {{ item.menuItem.description }}
        </div>
        <div
          v-if="item.menuItem.tags && item.menuItem.tags.length > 0"
          class="menu-view-item-tags"
        >
          <span
            v-for="tag in item.menuItem.tags"
            :key="tag.id"
            class="menu-view-tag"
            :style="theme.tagStyle"
          >
            {{ tag.name }}
          </span>
        </div>
      </div>

      <div class="menu-view-item-price" :style="theme.priceStyle">
        R$ {{ formatPrice(item.price) }}
      </div>
    </div>

    <div class="menu-view-thumb" />
  </article>
</template>

<script setup lang="ts">
import type { MenuToMenuItem } from "@/services/menu.service";
import type { MenuViewTheme } from "@/styles/menuView.style";

defineProps<{
  item: MenuToMenuItem;
  theme: MenuViewTheme;
}>();

function formatPrice(value: number): string {
  return Number(value).toFixed(2).replace(".", ",");
}
</script>
