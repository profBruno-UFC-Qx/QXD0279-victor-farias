import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm"
import type { Category } from "./category.ts"
import type { Menu } from "./menu.ts"
import type { MenuItem } from "./menuItem.ts"

@Entity()
export class MenuToMenuItem {
    @PrimaryGeneratedColumn()
    id!: number

    @Column({ type: "float" })
    price!: number

    @Column({ type: "int", default: 0 })
    position!: number

    @ManyToOne("MenuItem", (menuItem: MenuItem) => menuItem.menuToMenuItems, {
        onDelete: "CASCADE",
    })
    menuItem: MenuItem

    @ManyToOne("Menu", (menu: Menu) => menu.menuToMenuItems, {
        onDelete: "CASCADE",
    })
    menu: Menu

    @ManyToOne("Category", (category: Category) => category.menuToMenuItems, {
        nullable: true,
        onDelete: "SET NULL",
    })
    category!: Category | null
}
