<template>
  <div>
    <header class="menu-view-hero" :style="theme.heroStyle">
      <div class="menu-view-hero-inner">
        <div class="menu-view-eyebrow">Cardápio Digital</div>
        <h1 class="menu-view-title">{{ name }}</h1>
        <div class="menu-view-date">{{ formattedDate }}</div>
      </div>
    </header>

    <nav v-if="sectionLinks.length > 1" class="menu-view-nav">
      <div class="menu-view-nav-inner">
        <button
          v-for="section in sectionLinks"
          :key="section.key"
          type="button"
          class="menu-view-nav-btn"
          @click="scrollToSection(section.key)"
        >
          {{ section.title }}
        </button>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { MenuViewTheme } from "@/styles/menuView.style";

export interface SectionLink {
  key: string;
  title: string;
}

const props = defineProps<{
  name: string;
  menuDate: string;
  theme: MenuViewTheme;
  sectionLinks: SectionLink[];
}>();

const formattedDate = computed(function () {
  const parts = props.menuDate.split("-");
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const date = new Date(year, month, day);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    }
  }
  return props.menuDate;
});

function scrollToSection(key: string) {
  const el = document.getElementById(key);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
</script>
