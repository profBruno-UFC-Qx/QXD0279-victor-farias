import { AppDataSource } from "../database/data-source.js"
import { MenuStyle } from "../database/entities/menuStyle.js"

export default AppDataSource.getRepository(MenuStyle)
