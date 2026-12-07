import { AppDataSource } from "../database/data-source.ts"
import { MenuStyle } from "../database/entities/menuStyle.ts"

export default AppDataSource.getRepository(MenuStyle)
