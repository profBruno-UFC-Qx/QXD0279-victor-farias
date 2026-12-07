import * as z from "zod"

export const createCategorySchema = z.object({
    name: z.string().min(1),
    position: z.number().int().min(0).optional(),
    menuId: z.number().int().positive().nullable().optional(),
})

export const updateCategorySchema = z.object({
    name: z.string().min(1).optional(),
    position: z.number().int().min(0).optional(),
    menuId: z.number().int().positive().nullable().optional(),
})

export const categoryQuerySchema = z.object({
    limit: z.coerce.number().int().positive().optional(),
    skip: z.coerce.number().int().nonnegative().optional(),
    menuId: z.coerce.number().int().positive().optional(),
})

export type CategoryQuery = z.infer<typeof categoryQuerySchema>

export const reorderCategoriesSchema = z.object({
    categoryIds: z.array(z.number().int().positive()).min(1),
})
