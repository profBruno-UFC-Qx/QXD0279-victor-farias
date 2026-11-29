import type { Repository } from "typeorm"
import { AppDataSource } from "../database/data-source.js"
import { Category } from "../database/entities/category.js"
import categoryRepository from "../repositories/category.repository.js"

export default class CategoryService {
    repository: Repository<Category> = categoryRepository

    async getCategories(query: { limit?: number; skip?: number }): Promise<Category[]> {
        const categories = await this.repository.find({
            take: query.limit,
            skip: query.skip,
            order: { position: "ASC", id: "ASC" },
        })

        return categories
    }

    async getCategoryById(id: number): Promise<Category | null> {
        const category = await this.repository.findOne({
            where: { id },
            relations: { menuItems: true },
        })

        return category
    }

    async postCategory(category: Category): Promise<Category> {
        if (category.position === undefined) {
            const last = await this.repository.find({
                order: { position: "DESC" },
                take: 1,
            })
            category.position = last.length > 0 ? last[0]!.position + 1 : 0
        }

        const categoryDB = await this.repository.save(category)

        return categoryDB
    }

    async putCategoryById(id: number, category: Partial<Category>): Promise<Category | null> {
        const categoryDB = await this.repository.findOneBy({ id })

        if (categoryDB === null) return null

        this.repository.merge(categoryDB, category)

        const updatedCategory = await this.repository.save(categoryDB)

        return updatedCategory
    }

    async patchCategoryById(id: number, category: Partial<Category>): Promise<Category | null> {
        const categoryDB = await this.repository.findOneBy({ id })

        if (categoryDB === null) return null

        this.repository.merge(categoryDB, category)

        const updatedCategory = await this.repository.save(categoryDB)

        return updatedCategory
    }

    async deleteCategoryById(id: number): Promise<boolean> {
        const result = await this.repository.delete({ id })

        return result.affected !== 0
    }

    async reorderCategories(
        categoryIds: number[]
    ): Promise<
        | { status: "invalid_categories"; message: string }
        | { status: "ok"; categories: Category[] }
    > {
        const uniqueIds = new Set(categoryIds)
        if (uniqueIds.size !== categoryIds.length) {
            return {
                status: "invalid_categories",
                message: "categoryIds must not contain duplicates",
            }
        }

        const allCategories = await this.repository.find({
            order: { position: "ASC", id: "ASC" },
        })
        const categoryMap = new Map(allCategories.map((c) => [c.id, c]))
        const invalidIds = categoryIds.filter((id) => !categoryMap.has(id))

        if (invalidIds.length > 0) {
            return {
                status: "invalid_categories",
                message: `Categories not found: ${invalidIds.join(", ")}`,
            }
        }

        const updatedCategories: Category[] = []
        categoryIds.forEach((id, index) => {
            const category = categoryMap.get(id)!
            category.position = index
            updatedCategories.push(category)
        })

        let nextPosition = categoryIds.length
        for (const category of allCategories) {
            if (!uniqueIds.has(category.id)) {
                category.position = nextPosition++
                updatedCategories.push(category)
            }
        }

        await AppDataSource.transaction(async (manager) => {
            await manager.save(Category, updatedCategories)
        })

        const categories = await this.getCategories({})

        return { status: "ok", categories }
    }
}
