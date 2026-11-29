import * as z from "zod"
import { Tag } from "./tag.schema.js"

const MenuItem = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string(),
    price: z.number(),
    tags: z.array(Tag),
})
