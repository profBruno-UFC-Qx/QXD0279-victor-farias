import { AppDataSource } from "../database/data-source.js"
import { MenuItem } from "../database/entities/menuItems.js"

export default AppDataSource.getRepository(MenuItem)
