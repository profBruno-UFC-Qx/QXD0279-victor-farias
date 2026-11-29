import { Category } from "../database/entities/category.js"
import CategoryService from "../services/category.service.js"

const categoryService = new CategoryService()

export async function getCategories(req: any, res: any) {
    try {
        const categories = await categoryService.getCategories(req.query)

        return res.json({ categories })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function getCategoryById(req: any, res: any) {
    try {
        const category = await categoryService.getCategoryById(Number(req.params.id))

        if (category === null) return res.status(404).json({ message: "Category not found" })

        return res.json(category)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function postCategory(req: any, res: any) {
    try {
        const category = new Category()
        category.name = req.body.name
        if (req.body.position !== undefined) {
            category.position = req.body.position
        }

        const categoryDB = await categoryService.postCategory(category)

        return res.status(201).json(categoryDB)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function putCategoryById(req: any, res: any) {
    try {
        const category = await categoryService.putCategoryById(Number(req.params.id), req.body)

        if (category === null) return res.status(404).json({ message: "Category not found" })

        return res.json(category)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function patchCategoryById(req: any, res: any) {
    try {
        const category = await categoryService.patchCategoryById(Number(req.params.id), req.body)

        if (category === null) return res.status(404).json({ message: "Category not found" })

        return res.json(category)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteCategoryById(req: any, res: any) {
    try {
        const result = await categoryService.deleteCategoryById(Number(req.params.id))

        if (!result) return res.status(404).json({ message: "Category not found" })

        return res.json({ message: "Category deleted" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function reorderCategories(req: any, res: any) {
    try {
        const result = await categoryService.reorderCategories(req.body.categoryIds)

        if (result.status === "invalid_categories") {
            return res.status(400).json({ message: result.message })
        }

        return res.status(200).json({ categories: result.categories })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
