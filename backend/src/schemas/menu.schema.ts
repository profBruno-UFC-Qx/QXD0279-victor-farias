import * as z from "zod"

export const createMenuSchema = z.object({
    name: z.string().min(1),
    menu_date: z.string().min(1),
    menuStyleId: z.number().int().positive().nullable().optional(),
})

export const updateMenuSchema = createMenuSchema.partial()

export const addMenuItemsSchema = z.object({
    menuItems: z
        .array(
            z.object({
                id: z.number().int().positive(),
                price: z.number().nonnegative(),
                categoryId: z.number().int().positive().nullable().optional(),
            }),
        )
        .min(1),
})

export const updateMenuItemInMenuSchema = z.object({
    price: z.number().nonnegative().optional(),
    categoryId: z.number().int().positive().nullable().optional(),
})

export const reorderMenuSchema = z.object({
    itemIds: z.array(z.number().int().positive()).min(1),
})

export const menuQuerySchema = z.object({
    limit: z.coerce.number().int().positive().optional(),
    skip: z.coerce.number().int().nonnegative().optional(),
    name: z.string().trim().optional(),
    search: z.string().trim().optional(),
})

export type MenuQuery = z.infer<typeof menuQuerySchema>
