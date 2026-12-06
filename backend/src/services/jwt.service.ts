import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import type { UserRole } from "../database/entities/user.js"
import UserService from "./user.service.js"

const userService = new UserService()
const JWT_SECRET = process.env.JWT_SECRET ?? "testando-brunogois"

export interface TokenPayload {
    id: number
    username: string
    role: UserRole
}

export default class TokenService {
    async getToken(username: string, password: string) {
        const user = await userService.getUserByUsernameWithPassword(username)
        if (!user) return null

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) return null

        const payload: TokenPayload = {
            id: user.id,
            username: user.username,
            role: user.role,
        }

        return this.signToken(payload)
    }

    signToken(payload: TokenPayload): string {
        return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" })
    }

    verifyToken(token: string): TokenPayload | null {
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload
            if (!decoded || typeof decoded !== "object" || !decoded.role) {
                return null
            }
            return decoded
        } catch {
            return null
        }
    }
}
