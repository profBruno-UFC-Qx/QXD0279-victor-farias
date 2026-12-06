import bcrypt from "bcrypt"
import request from "supertest"
import app from "../../src/app.js"
import { AppDataSource } from "../../src/database/data-source.js"
import { User, type UserRole } from "../../src/database/entities/user.js"
import TokenService from "../../src/services/jwt.service.js"

const tokenService = new TokenService()

export function getAuthHeader(role: UserRole = "admin") {
    const token = tokenService.signToken({
        id: 9999,
        username: `test_${role}`,
        role,
    })

    return `Bearer ${token}`
}

export async function createUserAndGetToken(role: UserRole, username = `user_${role}`) {
    const repo = AppDataSource.getRepository(User)
    const user = new User()
    user.firstName = "Test"
    user.lastName = "User"
    user.email = `${username}@example.com`
    user.username = username
    user.password = await bcrypt.hash("secret", 10)
    user.role = role
    await repo.save(user)

    const tokenResponse = await request(app).post("/token").send({
        username,
        password: "secret",
    })

    return tokenResponse.body.token as string
}
