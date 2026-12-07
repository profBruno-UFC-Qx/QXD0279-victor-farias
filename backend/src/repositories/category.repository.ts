import { AppDataSource } from "../database/data-source.ts"
import { Category } from "../database/entities/category.ts"

export default AppDataSource.getRepository(Category)
