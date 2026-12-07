import * as z from "zod"

export const Tag = z.object({
    id: z.number(),
    name: z.string(),
})

export const createTagSchema = z.object({
    name: z.string().min(1),
})

export const updateTagSchema = createTagSchema.partial()

export const tagQuerySchema = z.object({
    limit: z.coerce.number().int().positive().optional(),
    skip: z.coerce.number().int().nonnegative().optional(),
    name: z.string().trim().optional(),
    search: z.string().trim().optional(),
})

export type TagQuery = z.infer<typeof tagQuerySchema>
