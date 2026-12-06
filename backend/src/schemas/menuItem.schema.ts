import * as z from "zod"

export const createMenuItemSchema = z.object({
    name: z.string().min(1),
    description: z.string().min(1),
    price: z.number().nonnegative(),
    tags: z.array(z.number().int().positive()).optional(),
    categoryId: z.number().int().positive().nullable().optional(),
})

export const updateMenuItemSchema = createMenuItemSchema.partial()

export const menuItemQuerySchema = z.object({
    limit: z.coerce.number().int().positive().optional(),
    skip: z.coerce.number().int().nonnegative().optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    name: z.string().trim().optional(),
    search: z.string().trim().optional(),
})

export type MenuItemQuery = z.infer<typeof menuItemQuerySchema>
