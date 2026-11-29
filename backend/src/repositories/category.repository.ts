import { AppDataSource } from "../database/data-source.js"
import { Category } from "../database/entities/category.js"

export default AppDataSource.getRepository(Category)
