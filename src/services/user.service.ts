import { User } from "../database/entities/user.js"
import userRepository from "../repositories/user.repository.js"
import type { Repository } from "typeorm/browser"


export default class UserService {
	repository: Repository<User> = userRepository

	async getUsers(query: { limit: number, skip: number }): Promise<User[]> {
		const users = await this.repository.find({
			take: query.limit,
			skip: query.skip,
		})

		return users
	}

	async getUserById(id: number): Promise<User | null> {
		const user = await this.repository.findOneBy({ id })

		return user
	}

	async postUser(user: User) {
		const userDB = await this.repository.save(user)

		return userDB
	}

	async putUserById(id: number, user: User): Promise<User | null> {
		const userDB = await this.repository.findOneBy({ id })

		if (userDB === null) return null

		this.repository.merge(userDB, user)

		const updateduser = await this.repository.save(userDB)

		return updateduser
	}

	async patchUserById(id: number, user: any): Promise<User | null> {
		const userDB = await this.repository.findOneBy({ id: id })

		if (userDB === null) return null

		this.repository.merge(userDB, user)

		const updateduser = await this.repository.save(userDB)

		return updateduser
	}

	async deleteUserById(id: number): Promise<boolean> {
		const result = await this.repository.delete({ id })

		return result.affected !== 0
	}
}