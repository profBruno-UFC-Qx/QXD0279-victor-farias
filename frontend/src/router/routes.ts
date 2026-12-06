import type { RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: () => import("@/layouts/MainLayout.vue"),
    children: [
      { path: "", component: () => import("@/pages/IndexPage.vue") },
      { path: "login", component: () => import("@/pages/Login.vue") },
      { path: "users", component: () => import("@/pages/Users.vue") },
      { path: "menus", component: () => import("@/pages/Menus.vue") },
      {
        path: "menus/:id",
        component: () => import("@/pages/Menu/MenuDetail.vue")
      },
      { path: "menuItems", component: () => import("@/pages/MenuItems.vue") },
      { path: "tags", component: () => import("@/pages/Tags.vue") }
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
