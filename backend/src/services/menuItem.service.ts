import { MenuItem } from "../database/entities/menuItem.js"
import menuItemRepository from "../repositories/menuItem.repository.js"
import type { Repository } from "typeorm"

export default class MenuItemService {
    repository: Repository<MenuItem> = menuItemRepository

    async getMenuItems(query: {
        limit?: number
        skip?: number
        categoryId?: number
    }): Promise<MenuItem[]> {
        const where = query.categoryId ? { category: { id: Number(query.categoryId) } } : undefined

        const menuItems = await this.repository.find({
            where,
            relations: { tags: true, category: true },
            take: query.limit,
            skip: query.skip,
        })

        return menuItems
    }

    async getMenuItemById(id: number): Promise<MenuItem | null> {
        const menuItem = await this.repository.findOne({
            where: { id },
            relations: { tags: true, category: true },
        })

        if (menuItem === null) return null

        return menuItem
    }

    async postMenuItem(menuItem: MenuItem) {
        const menuItemDB = await this.repository.save(menuItem)

        return menuItemDB
    }
    async putMenuItemById(id: number, menuItem: MenuItem): Promise<MenuItem | null> {
        const menuItemDB = await this.repository.findOneBy({ id: id })

        if (menuItemDB === null) return null

        this.repository.merge(menuItemDB, menuItem)

        const updatedmenuItem = await this.repository.save(menuItemDB)

        return updatedmenuItem
    }

    async patchMenuItemById(id: number, menuItem: any): Promise<MenuItem | null> {
        const menuItemDB = await this.repository.findOne({
            where: { id },
            relations: { tags: true, category: true },
        })

        if (menuItemDB === null) return null

        this.repository.merge(menuItemDB, menuItem)

        const updatedmenuItem = await this.repository.save(menuItemDB)

        return updatedmenuItem
    }

    async deleteMenuItemById(id: number): Promise<boolean> {
        const menuItemDB = await this.repository.findOneBy({ id })
        if (!menuItemDB) return false
        await this.repository.remove(menuItemDB)

        return true
    }
}
