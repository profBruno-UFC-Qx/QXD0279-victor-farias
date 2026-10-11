import { In, type FindOptionsRelations } from "typeorm"
import { Menu } from "../database/entities/menu.js"
import { MenuItem } from "../database/entities/menuItem.js"
import { MenuToMenuItem } from "../database/entities/menuToMenuItem.js"
import menuRepository from "../repositories/menu.repository.js"
import type { Repository } from "typeorm/browser"
import menuToMenuItemRepository from "../repositories/menuToMenuItem.repository.js"


class MenuService {
	repository: Repository<Menu> = menuRepository
	repositoryMenuToMenuItem = menuToMenuItemRepository

	async getMenus(query: { limit: number, skip: number }) {
		const menus = await this.repository.find({
			take: query.limit,
			skip: query.skip,
		})

		return { menus: menus }
	}

	async getMenuById(id: number) {
		const menu = await this.repository.findOneBy({ id: id })

		if (menu === null) throw Error("Not found")

		return menu
	}

	async postMenu(menu: Menu) {
		const menuDB = await this.repository.save(menu)

		return menuDB
	}

	async putMenuById(menu: Menu, id: number) {
		const menuDB = await this.repository.findOneBy({ id: id })

		if (menuDB === null) throw Error("menu not found")

		this.repository.merge(menuDB, menu)

		const updatedmenu = await this.repository.save(menuDB)

		return updatedmenu
	}

	async patchMenuById(menu: Menu, id: number) {
		const menuDB = await this.repository.findOneBy({ id: id })

		if (menuDB === null) throw Error("menu not found")

		this.repository.merge(menuDB, menu)

		const updatedmenu = await this.repository.save(menuDB)

		return updatedmenu
	}

	async deleteMenuById(id: number) {
		const result = await this.repository.delete({ id })

		return result.affected
	}

	async postMenuItemToMenu(menuId: number, menuItems: MenuItem[]) {
		try {
			const menu = await this.repository.findOneBy({ id: menuId })

			if (!menu) throw Error("not found")

			if (!menuItems || menuItems.length === 0)  throw Error("no itens")

			const menuItemsP = menuItems.map((el: any) => {
				const menuToMenuItem = new MenuToMenuItem()

				menuToMenuItem.price = el.price
				menuToMenuItem.menu = menu
				menuToMenuItem.menuItem = { id: Number(el.id) } as MenuItem

				return menuToMenuItem
			})

			const menuToMenuItemSaved = await this.repositoryMenuToMenuItem.save(menuItemsP)

			const menuToMenuItemPopulated = await this.repositoryMenuToMenuItem.find({
				relations: { menu: true, menuItem: {tags: true} } as FindOptionsRelations<MenuToMenuItem>,
				where: {
					id: In(menuToMenuItemSaved.map((el: any) => el.id)),
				},
			})

			return menuToMenuItemPopulated
		} catch (e) {
			console.log(e)
		}
	}

	async getMenuItemFromMenu(id: number) {
		const menu = this.repository.findOne(
			{ where: { id }, relations: { menuToMenuItems: true }
		})

		return menu
	}
}