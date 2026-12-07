import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm"
import { Category } from "./category.js"
import { Menu } from "./menu.js"
import { MenuItem } from "./menuItem.js"

@Entity()
export class MenuToMenuItem {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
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

    @ManyToOne(() => Category, (category) => category.menuToMenuItems, {
        nullable: true,
        onDelete: "SET NULL",
    })
    category!: Category | null
}
