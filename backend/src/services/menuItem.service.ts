import { MenuItem } from "../database/entities/menuItem.js"
import menuItemRepository from "../repositories/menuItem.repository.js"
import type { Repository } from "typeorm/browser"

export default class MenuItemService {
    repository: Repository<MenuItem> = menuItemRepository

    async getMenuItems(query: { limit: number; skip: number }): Promise<MenuItem[]> {
        const menuItems = await this.repository.find({
            relations: { tags: true },
            take: query.limit,
            skip: query.skip,
        })

        return menuItems
    }

    async getMenuItemById(id: number): Promise<MenuItem | null> {
        const menuItem = await this.repository.findOne({
            where: { id },
            relations: { tags: true },
        })

        if (menuItem === null) return null

        return menuItem
    }

    async postMenuItem(menuItem: MenuItem) {
        const menuItemDB = await this.repository.save(menuItem)

        return menuItemDB
    }
    // aqui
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
            relations: { tags: true },
        })

        if (menuItemDB === null) return null

        this.repository.merge(menuItemDB, menuItem)

        const updatedmenuItem = await this.repository.save(menuItemDB)

        return updatedmenuItem
    }

    async deleteMenuItemById(id: number): Promise<boolean> {
        const menuItemDB = await this.repository.findOneBy({ id })
        if (menuItemDB) return false
        const result = await this.repository.remove(menuItemDB)

        return true
    }
}
