import * as z from "zod"

export const createMenuStyleSchema = z.object({
    primaryColor: z.string().min(1),
    secondaryColor: z.string().min(1),
})

export const updateMenuStyleSchema = createMenuStyleSchema.partial()
