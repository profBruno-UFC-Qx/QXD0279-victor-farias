import { AppDataSource } from "../database/data-source.js"
import { MenuItem } from "../database/entities/menuItem.js"

export default AppDataSource.getRepository(MenuItem)
