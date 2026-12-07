import { In, Like, type FindOptionsRelations, type Repository } from "typeorm"
import { AppDataSource } from "../database/data-source.ts"
import type { Category } from "../database/entities/category.ts"
import { Menu } from "../database/entities/menu.ts"
import { MenuItem } from "../database/entities/menuItem.ts"
import { MenuToMenuItem } from "../database/entities/menuToMenuItem.ts"
import menuRepository from "../repositories/menu.repository.ts"
import menuToMenuItemRepository from "../repositories/menuToMenuItem.repository.ts"
import type { MenuQuery } from "../schemas/menu.schema.ts"

export default class MenuService {
    repository: Repository<Menu> = menuRepository
    repositoryMenuToMenuItem = menuToMenuItemRepository

    async getMenus(query: MenuQuery = {}): Promise<Menu[]> {
        const searchTerm = query.name || query.search

        return this.repository.find({
            where: {
                ...(searchTerm && { name: Like(`%${searchTerm}%`) }),
            },
            ...(query.limit !== undefined && { take: query.limit }),
            ...(query.skip !== undefined && { skip: query.skip }),
            relations: {
                menuToMenuItems: { menuItem: { tags: true }, category: true },
                categories: true,
                menuStyle: true,
            },
            order: {
                menuToMenuItems: { position: "ASC" },
                categories: { position: "ASC", id: "ASC" },
            },
        })
    }

    async getMenuById(id: number): Promise<Menu | null> {
        const menu = await this.repository.findOne({
            where: { id },
            relations: {
                menuToMenuItems: { menuItem: { tags: true }, category: true },
                categories: true,
                menuStyle: true,
            },
            order: {
                menuToMenuItems: { position: "ASC" },
                categories: { position: "ASC", id: "ASC" },
            },
        })

        return menu
    }

    async postMenu(menu: Menu) {
        const menuDB = await this.repository.save(menu)

        return menuDB
    }

    async putMenuById(id: number, menu: Menu): Promise<Menu | null> {
        const menuDB = await this.repository.findOneBy({ id: id })

        if (menuDB === null) return null

        this.repository.merge(menuDB, menu)

        const updatedmenu = await this.repository.save(menuDB)

        return updatedmenu
    }

    async patchMenuById(id: number, menu: any): Promise<Menu | null> {
        const menuDB = await this.repository.findOneBy({ id: id })

        if (menuDB === null) return null

        this.repository.merge(menuDB, menu)

        const updatedmenu = await this.repository.save(menuDB)

        return updatedmenu
    }

    async deleteMenuById(id: number): Promise<boolean> {
        const result = await this.repository.delete({ id })

        return result.affected !== 0
    }

    async postMenuItemToMenu(
        menuId: number,
        menuItems: { id: number; price: number; categoryId?: number | null }[],
    ) {
        const menu = await this.repository.findOneBy({ id: menuId })

        if (!menu) return null

        if (!menuItems || menuItems.length === 0) throw Error("no itens")

        const existingItems = await this.repositoryMenuToMenuItem.find({
            where: { menu: { id: menuId } },
            order: { position: "DESC" },
            take: 1,
        })
        const startPosition = existingItems.length > 0 ? existingItems[0]!.position + 1 : 0

        const menuItemsP = menuItems.map((el, index: number) => {
            const menuToMenuItem = new MenuToMenuItem()

            menuToMenuItem.price = el.price
            menuToMenuItem.position = startPosition + index
            menuToMenuItem.menu = menu
            menuToMenuItem.menuItem = { id: Number(el.id) } as MenuItem
            menuToMenuItem.category = el.categoryId
                ? ({ id: Number(el.categoryId) } as Category)
                : null

            return menuToMenuItem
        })

        const menuToMenuItemSaved = await this.repositoryMenuToMenuItem.save(menuItemsP)

        const menuToMenuItemPopulated = await this.repositoryMenuToMenuItem.find({
            relations: {
                menu: true,
                menuItem: { tags: true },
                category: true,
            } as FindOptionsRelations<MenuToMenuItem>,
            where: {
                id: In(menuToMenuItemSaved.map((el) => el.id)),
            },
        })

        return menuToMenuItemPopulated
    }

    async getMenuItemFromMenu(id: number) {
        const menu = await this.repository.findOne({
            where: { id },
            relations: { menuToMenuItems: { category: true } },
            order: { menuToMenuItems: { position: "ASC" } },
        })

        return menu
    }

    async patchMenuItemInMenu(
        menuId: number,
        itemId: number,
        payload: { price?: number; categoryId?: number | null },
    ): Promise<MenuToMenuItem | null> {
        const item = await this.repositoryMenuToMenuItem.findOne({
            where: [
                { id: itemId, menu: { id: menuId } },
                { menuItem: { id: itemId }, menu: { id: menuId } },
            ],
            relations: { menuItem: { tags: true }, category: true },
        })

        if (!item) return null

        if (payload.price !== undefined) {
            item.price = payload.price
        }

        if (payload.categoryId !== undefined) {
            item.category = payload.categoryId
                ? ({ id: Number(payload.categoryId) } as Category)
                : null
        }

        await this.repositoryMenuToMenuItem.save(item)

        return this.repositoryMenuToMenuItem.findOne({
            where: { id: item.id },
            relations: { menuItem: { tags: true }, category: true },
        })
    }

    async deleteMenuItemFromMenu(menuId: number, itemId: number): Promise<boolean> {
        const items = await this.repositoryMenuToMenuItem.find({
            where: [
                { id: itemId, menu: { id: menuId } },
                { menuItem: { id: itemId }, menu: { id: menuId } },
            ],
        })

        if (items.length === 0) return false

        await this.repositoryMenuToMenuItem.remove(items)

        return true
    }

    async reorderMenuItems(
        menuId: number,
        itemIds: number[],
    ): Promise<
        | { status: "not_found" }
        | { status: "invalid_items"; message: string }
        | { status: "ok"; menu: Menu }
    > {
        const menu = await this.repository.findOne({
            where: { id: menuId },
            relations: { menuToMenuItems: true },
            order: { menuToMenuItems: { position: "ASC" } },
        })

        if (!menu) return { status: "not_found" }

        const uniqueIds = new Set(itemIds)
        if (uniqueIds.size !== itemIds.length) {
            return { status: "invalid_items", message: "itemIds must not contain duplicates" }
        }

        const itemMap = new Map(menu.menuToMenuItems.map((item) => [item.id, item]))
        const invalidIds = itemIds.filter((id) => !itemMap.has(id))

        if (invalidIds.length > 0) {
            return {
                status: "invalid_items",
                message: `Items not found in menu ${menuId}: ${invalidIds.join(", ")}`,
            }
        }

        const updatedItems: MenuToMenuItem[] = []
        itemIds.forEach((id, index) => {
            const item = itemMap.get(id)!
            item.position = index
            updatedItems.push(item)
        })

        let nextPosition = itemIds.length
        for (const item of menu.menuToMenuItems) {
            if (!uniqueIds.has(item.id)) {
                item.position = nextPosition++
                updatedItems.push(item)
            }
        }

        await AppDataSource.transaction(async (manager) => {
            await manager.save(MenuToMenuItem, updatedItems)
        })

        const updatedMenu = (await this.getMenuById(menuId))!

        return { status: "ok", menu: updatedMenu }
    }
}
