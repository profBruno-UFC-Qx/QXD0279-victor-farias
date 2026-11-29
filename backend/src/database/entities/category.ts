import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import type { MenuItem } from "./menuItem.js"

@Entity()
export class Category {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column({ type: "int", default: 0 })
    position!: number

    @OneToMany("MenuItem", (menuItem: MenuItem) => menuItem.category)
    menuItems!: MenuItem[]
}
