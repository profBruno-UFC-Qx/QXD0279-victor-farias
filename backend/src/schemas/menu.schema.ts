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
            }),
        )
        .min(1),
})

export const reorderMenuSchema = z.object({
    itemIds: z.array(z.number().int().positive()).min(1),
})
