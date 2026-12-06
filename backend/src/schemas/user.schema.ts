import * as z from "zod"

export const userRoleSchema = z.enum(["admin", "kitchen", "moderator"])

export const createUserSchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.email(),
    username: z.string().min(1),
    password: z.string().min(1),
    role: userRoleSchema.optional(),
})

export const updateUserSchema = createUserSchema.partial()
