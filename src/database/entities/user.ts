import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import type { MenuToMenuItem } from "./menuToMenuItem.js"

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    firstName!: string

    @Column()
    lastName!: string

    @Column()
    age!: number

    @OneToMany("MenuToMenuItem", (menuToMenuItem: MenuToMenuItem) => menuToMenuItem.menuItem)
    menuToMenuItems!: MenuToMenuItem[]
}
