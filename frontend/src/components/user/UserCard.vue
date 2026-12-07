<template>
  <q-item>
    <q-item-section>
      <q-item-label class="row items-center q-gutter-x-sm">
        <span>{{ user.firstName }} {{ user.lastName }}</span>
        <q-badge :color="roleColor" outline>{{ roleLabel }}</q-badge>
      </q-item-label>
      <q-item-label caption>
        @{{ user.username }} · {{ user.email }}
      </q-item-label>
    </q-item-section>

    <q-item-section side>
      <div class="row q-gutter-xs">
        <q-btn flat round dense icon="edit" @click="onEdit" />
        <q-btn
          flat
          round
          dense
          color="negative"
          icon="delete"
          @click="onDelete"
        />
      </div>
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { User } from "@/services/user.service";
import type { UserRole } from "@/stores/auth";

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  moderator: "Moderador",
  kitchen: "Cozinha"
};

const ROLE_COLORS: Record<UserRole, string> = {
  admin: "primary",
  moderator: "secondary",
  kitchen: "deep-orange"
};

const props = defineProps<{
  user: User;
}>();

const emit = defineEmits<{
  edit: [user: User];
  delete: [user: User];
}>();

const roleLabel = computed(
  () => ROLE_LABELS[props.user.role] ?? props.user.role
);
const roleColor = computed(() => ROLE_COLORS[props.user.role] ?? "grey");

function onEdit() {
  emit("edit", props.user);
}

function onDelete() {
  emit("delete", props.user);
}
</script>
