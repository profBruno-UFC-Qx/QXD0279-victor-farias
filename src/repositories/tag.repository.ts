import { AppDataSource } from "../database/data-source.js"
import { Tag } from "../database/entities/tag.js"

export default AppDataSource.getRepository(Tag)
