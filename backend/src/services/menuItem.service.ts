import { Like, type Repository } from "typeorm"
import { MenuItem } from "../database/entities/menuItem.js"
import menuItemRepository from "../repositories/menuItem.repository.js"
import type { MenuItemQuery } from "../schemas/menuItem.schema.js"

export default class MenuItemService {
    repository: Repository<MenuItem> = menuItemRepository

    async getMenuItems(query: MenuItemQuery): Promise<MenuItem[]> {
        const searchTerm = query.name || query.search

        return this.repository.find({
            where: {
                ...(query.categoryId && { category: { id: query.categoryId } }),
                ...(searchTerm && { name: Like(`%${searchTerm}%`) }),
            },
            relations: { tags: true, category: true },
            ...(query.limit !== undefined && { take: query.limit }),
            ...(query.skip !== undefined && { skip: query.skip }),
        })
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
