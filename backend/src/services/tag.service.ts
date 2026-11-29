import { Tag } from "../database/entities/tag.js"
import tagRepository from "../repositories/tag.repository.js"
import type { Repository } from "typeorm/browser"

export default class TagService {
    repository: Repository<Tag> = tagRepository

    async getTags(query: { limit: number; skip: number }): Promise<Tag[]> {
        const tags = await this.repository.find({
            take: query.limit,
            skip: query.skip,
        })

        return tags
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
