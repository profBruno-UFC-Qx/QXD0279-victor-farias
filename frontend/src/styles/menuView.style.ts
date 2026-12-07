import type { Menu } from "@/services/menu.service";
import { menuStyleService, type MenuStyle } from "@/services/menuStyle.service";

export const DEFAULT_MENU_STYLE: MenuStyle = {
  id: 0,
  primaryColor: "#1e293b",
  secondaryColor: "#0f766e"
};

export interface MenuViewTheme {
  primaryColor: string;
  secondaryColor: string;
  heroStyle: Record<string, string>;
  navActiveStyle: Record<string, string>;
  categoryBarStyle: Record<string, string>;
  priceStyle: Record<string, string>;
  tagStyle: Record<string, string>;
}

export async function loadMenuStyle(menu: Menu): Promise<MenuStyle> {
  if (menu.menuStyle?.id) {
    try {
      return await menuStyleService.getMenuStyleById(menu.menuStyle.id);
    } catch {
      return menu.menuStyle;
    }
  }

  return DEFAULT_MENU_STYLE;
}

export function buildMenuViewTheme(
  style: MenuStyle | null | undefined
): MenuViewTheme {
  const primaryColor = style?.primaryColor || DEFAULT_MENU_STYLE.primaryColor;
  const secondaryColor =
    style?.secondaryColor || DEFAULT_MENU_STYLE.secondaryColor;

  return {
    primaryColor,
    secondaryColor,
    heroStyle: {
      background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`
    },
    navActiveStyle: {
      borderColor: primaryColor,
      color: primaryColor
    },
    categoryBarStyle: {
      backgroundColor: primaryColor
    },
    priceStyle: {
      color: primaryColor
    },
    tagStyle: {
      backgroundColor: `${secondaryColor}18`,
      color: secondaryColor,
      borderColor: `${secondaryColor}44`
    }
  };
}
