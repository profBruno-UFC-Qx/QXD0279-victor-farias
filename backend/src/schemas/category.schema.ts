import * as z from "zod"

export const createCategorySchema = z.object({
    name: z.string().min(1),
    position: z.number().int().min(0).optional(),
})

export const updateCategorySchema = z.object({
    name: z.string().min(1).optional(),
    position: z.number().int().min(0).optional(),
})

export const reorderCategoriesSchema = z.object({
    categoryIds: z.array(z.number().int().positive()).min(1),
})
