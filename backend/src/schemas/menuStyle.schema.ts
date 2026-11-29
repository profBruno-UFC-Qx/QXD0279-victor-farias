import * as z from "zod"

export const MenuStyle = z.object({
    id: z.number(),
    primaryColor: z.string(),
    secondaryColor: z.string(),
})
