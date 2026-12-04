import * as z from "zod"

export const Tag = z.object({
    id: z.number(),
    name: z.string(),
})

export const createTagSchema = z.object({
    name: z.string().min(1),
})

export const updateTagSchema = createTagSchema.partial()
