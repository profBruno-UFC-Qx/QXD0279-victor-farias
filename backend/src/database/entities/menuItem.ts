import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToMany, JoinTable } from "typeorm"
import type { MenuToMenuItem } from "./menuToMenuItem.ts"
import { Tag } from "./tag.ts"

@Entity()
export class MenuItem {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column()
    description!: string

    @Column({ type: "float" })
    price!: number

    @OneToMany("MenuToMenuItem", (menuToMenuItem: MenuToMenuItem) => menuToMenuItem.menuItem)
    menuToMenuItems!: MenuToMenuItem[]

    @ManyToMany(() => Tag)
    @JoinTable()
    tags!: Tag[]
}
