import * as z from "zod"

export const createUserSchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    username: z.string().min(1),
    password: z.string().min(1),
})

export const updateUserSchema = createUserSchema.partial()
