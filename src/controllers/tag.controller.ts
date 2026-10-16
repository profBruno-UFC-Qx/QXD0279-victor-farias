import { Tag } from "../database/entities/tag.js"
import TagService from "../services/tag.service.js"

const tagService = new TagService()

export async function getTags(req: any, res: any) {
    const tags = await tagService.getTags(req.query)

    return res.json({ tags })
}

export async function getTagById(req: any, res: any) {
    try {
        const tag = await tagService.getTagById(req.params.id)

        if (tag === null) return res.status(404).json({ message: "Tag not found" })

        return res.json(tag)
    } catch (e) {
        console.log(e)
        return res.status(500).json("Internal Server Error")
    }
}

export async function postTag(req: any, res: any) {
    const tag = new Tag()
    tag.name = req.body.name

    const tagDB = await tagService.postTag(tag)

    return res.status(201).json(tagDB)
}

export async function putTagById(req: any, res: any) {
    try {        
        const tag = await tagService.putTagById(req.params.id, req.body)
        
        if (tag === null) return res.status(404).send({ message: "tag not found" })

        return res.json(tag)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function patchTagById(req: any, res: any) {
    try {
        const tag = await tagService.patchTagById(req.params.id, req.body)

        if (tag === null) return res.status(404).send({ message: "tag not found" })

        return res.json(tag)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteTagById(req: any, res: any) {
    try {
        const result = await tagService.deleteTagById(req.params.id)

        if (result) return res.status(404).json({ message: "tag not found" })

        return res.json({ message: "Tag deleted" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
