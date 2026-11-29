import * as z from "zod"

const Menu = z.object({
    id: z.number(),
    name: z.string(),
    menu_date: z.date(),
})

export const reorderMenuSchema = z.object({
    itemIds: z.array(z.number().int().positive()).min(1),
})
