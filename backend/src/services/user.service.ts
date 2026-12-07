import { User } from "../database/entities/user.ts"
import userRepository from "../repositories/user.repository.ts"
import type { UserQuery } from "../schemas/user.schema.ts"
import bcrypt from "bcrypt"
import { Like, type Repository } from "typeorm"

export default class UserService {
    repository: Repository<User> = userRepository

    async getUsers(query: UserQuery = {}): Promise<User[]> {
        const searchTerm = query.name || query.search

        return this.repository.find({
            ...(searchTerm && {
                where: [
                    { firstName: Like(`%${searchTerm}%`) },
                    { lastName: Like(`%${searchTerm}%`) },
                    { username: Like(`%${searchTerm}%`) },
                    { email: Like(`%${searchTerm}%`) },
                ],
            }),
            ...(query.limit !== undefined && { take: query.limit }),
            ...(query.skip !== undefined && { skip: query.skip }),
        })
    }

    async getUserById(id: number): Promise<User | null> {
        const user = await this.repository.findOneBy({ id })

        return user
    }

    async getUserByUsernameWithPassword(username: string): Promise<User | null> {
        const user = await this.repository.findOne({
            where: { username: username },
            select: { id: true, username: true, password: true, role: true },
        })
        return user
    }

    async postUser(user: User) {
        user.password = await bcrypt.hash(user.password, 10)
        const userDB = await this.repository.save(user)
        const { password, ...userPublic } = userDB
        return userPublic
    }

    async putUserById(id: number, user: User): Promise<Omit<User, "password"> | null> {
        const userDB = await this.repository.findOneBy({ id })

        if (userDB === null) return null

        if (user.password) {
            user.password = await bcrypt.hash(user.password, 10)
        }

        this.repository.merge(userDB, user)

        const updateduser = await this.repository.save(userDB)
        const { password, ...userPublic } = updateduser

        return userPublic
    }

    async patchUserById(id: number, user: any): Promise<Omit<User, "password"> | null> {
        const userDB = await this.repository.findOneBy({ id: id })

        if (userDB === null) return null

        if (user.password) {
            user.password = await bcrypt.hash(user.password, 10)
        }

        this.repository.merge(userDB, user)

        const updateduser = await this.repository.save(userDB)
        const { password, ...userPublic } = updateduser

        return userPublic
    }

    async deleteUserById(id: number): Promise<boolean> {
        const result = await this.repository.delete({ id })

        return result.affected !== 0
    }
}
