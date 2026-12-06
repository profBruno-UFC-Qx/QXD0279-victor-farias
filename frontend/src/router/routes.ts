import type { RouteRecordRaw } from "vue-router";
import type { UserRole } from "@/stores/auth";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    roles?: UserRole[];
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: () => import("@/layouts/MainLayout.vue"),
    children: [
      { path: "", component: () => import("@/pages/IndexPage.vue") },
      { path: "login", component: () => import("@/pages/Login.vue") },
      {
        path: "users",
        component: () => import("@/pages/Users.vue"),
        meta: { requiresAuth: true, roles: ["admin"] }
      },
      {
        path: "menus",
        component: () => import("@/pages/Menus.vue"),
        meta: { requiresAuth: true, roles: ["admin", "moderator"] }
      },
      {
        path: "menus/:id",
        component: () => import("@/pages/Menu/MenuDetail.vue"),
        meta: { requiresAuth: true, roles: ["admin", "moderator"] }
      },
      {
        path: "categories",
        component: () => import("@/pages/Categories.vue"),
        meta: { requiresAuth: true, roles: ["admin", "moderator"] }
      },
      {
        path: "menuItems",
        component: () => import("@/pages/MenuItems.vue"),
        meta: { requiresAuth: true, roles: ["admin", "moderator", "kitchen"] }
      },
      {
        path: "tags",
        component: () => import("@/pages/Tags.vue"),
        meta: { requiresAuth: true, roles: ["admin", "moderator", "kitchen"] }
      }
    ]
  },

  {
    path: "/menu/:id",
    component: () => import("@/pages/Menu/MenuView.vue")
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("@/pages/ErrorNotFound.vue")
  }
];

export default routes;
