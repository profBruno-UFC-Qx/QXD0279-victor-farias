import { Entity, PrimaryGeneratedColumn, Column } from "typeorm"

export type UserRole = "admin" | "kitchen" | "moderator"

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    firstName!: string

    @Column()
    lastName!: string

    @Column()
    email!: string

    @Column()
    username!: string

    @Column({ select: false })
    password!: string

    @Column({ type: "varchar", default: "moderator" })
    role!: UserRole
}
