import { AppDataSource } from "../database/data-source.ts"
import { Tag } from "../database/entities/tag.ts"

export default AppDataSource.getRepository(Tag)
