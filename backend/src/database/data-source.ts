import "reflect-metadata"
import { DataSource } from "typeorm"
import { User } from "./entities/user.ts"
import { MenuItem } from "./entities/menuItem.ts"
import { MenuToMenuItem } from "./entities/menuToMenuItem.ts"
import { Menu } from "./entities/menu.ts"
import { Tag } from "./entities/tag.ts"
import { Category } from "./entities/category.ts"
import { MenuStyle } from "./entities/menuStyle.ts"

const isTest = process.env.NODE_ENV === "test"

export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: isTest ? ":memory:" : "database.sqlite",
    dropSchema: isTest,
    synchronize: true,
    logging: false,
    entities: [User, MenuToMenuItem, MenuItem, Menu, Tag, Category, MenuStyle],
    migrations: [],
    subscribers: [],
})
