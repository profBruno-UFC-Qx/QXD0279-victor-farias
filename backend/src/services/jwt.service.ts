import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import UserService from "./user.service.js"

const userService = new UserService()

export default class TokenService {
    async getToken(username: string, password: string) {
        const SECRET = "testando-brunogois"

        const user = await userService.getUserByUsernameWithPassword(username)
        if (!user) return null

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) return null

        const token = jwt.sign({ username, role: "user" }, SECRET)

        return token
    }

    async verifyToken(token: string) {}
}
