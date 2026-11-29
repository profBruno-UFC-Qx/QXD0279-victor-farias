import * as z from "zod"

export const Tag = z.object({
    id: z.number(),
    name: z.string(),
})
