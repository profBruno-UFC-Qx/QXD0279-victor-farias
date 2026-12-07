import { Like, type Repository } from "typeorm"
import { Tag } from "../database/entities/tag.ts"
import tagRepository from "../repositories/tag.repository.ts"
import type { TagQuery } from "../schemas/tag.schema.ts"

export default class TagService {
    repository: Repository<Tag> = tagRepository

    async getTags(query: TagQuery = {}): Promise<Tag[]> {
        const searchTerm = query.name || query.search

        return this.repository.find({
            where: {
                ...(searchTerm && { name: Like(`%${searchTerm}%`) }),
            },
            ...(query.limit !== undefined && { take: query.limit }),
            ...(query.skip !== undefined && { skip: query.skip }),
        })
    }

    async getTagById(id: number): Promise<Tag | null> {
        const tag = await this.repository.findOneBy({ id })

        return tag
    }

    async postTag(tag: Tag) {
        const tagDB = await this.repository.save(tag)

        return tagDB
    }

    async putTagById(id: number, tag: Tag): Promise<Tag | null> {
        const tagDB = await this.repository.findOneBy({ id })

        if (tagDB === null) return null

        this.repository.merge(tagDB, tag)

        const updatedtag = await this.repository.save(tagDB)

        return updatedtag
    }

    async patchTagById(id: number, tag: any): Promise<Tag | null> {
        const tagDB = await this.repository.findOneBy({ id: id })

        if (tagDB === null) return null

        this.repository.merge(tagDB, tag)

        const updatedtag = await this.repository.save(tagDB)

        return updatedtag
    }

    async deleteTagById(id: number): Promise<boolean> {
        const result = await this.repository.delete({ id })

        return result.affected !== 0
    }
}
