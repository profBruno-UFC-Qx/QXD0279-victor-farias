import type { Repository } from "typeorm"
import { MenuStyle } from "../database/entities/menuStyle.js"
import menuStyleRepository from "../repositories/menuStyle.repository.js"

export default class MenuStyleService {
    repository: Repository<MenuStyle> = menuStyleRepository

    async getMenuStyles(query: { limit?: number; skip?: number }): Promise<MenuStyle[]> {
        const menuStyles = await this.repository.find({
            take: query.limit,
            skip: query.skip,
            relations: { menus: true },
        })

        return menuStyles
    }

    async getMenuStyleById(id: number): Promise<MenuStyle | null> {
        const menuStyle = await this.repository.findOne({
            where: { id },
            relations: { menus: true },
        })

        return menuStyle
    }

    async postMenuStyle(menuStyle: MenuStyle): Promise<MenuStyle> {
        const menuStyleDB = await this.repository.save(menuStyle)

        return menuStyleDB
    }

    async putMenuStyleById(id: number, menuStyle: MenuStyle): Promise<MenuStyle | null> {
        const menuStyleDB = await this.repository.findOneBy({ id })

        if (menuStyleDB === null) return null

        this.repository.merge(menuStyleDB, menuStyle)

        const updatedMenuStyle = await this.repository.save(menuStyleDB)

        return updatedMenuStyle
    }

    async patchMenuStyleById(id: number, menuStyle: any): Promise<MenuStyle | null> {
        const menuStyleDB = await this.repository.findOneBy({ id })

        if (menuStyleDB === null) return null

        this.repository.merge(menuStyleDB, menuStyle)

        const updatedMenuStyle = await this.repository.save(menuStyleDB)

        return updatedMenuStyle
    }

    async deleteMenuStyleById(id: number): Promise<boolean> {
        const result = await this.repository.delete({ id })

        return result.affected !== 0
    }
}
