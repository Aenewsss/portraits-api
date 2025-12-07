import { ApiProperty } from '@nestjs/swagger';
import { UserRoleEnum } from 'src/shared/enums/user.enum';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
    @ApiProperty()
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    @ApiProperty({ uniqueItems: true, maxLength: 255 })
    email: string;

    @ApiProperty({ maxLength: 255 })
    @Column()
    password: string;

    @ApiProperty({ maxLength: 255 })
    @Column()
    firstName: string;

    @ApiProperty({ maxLength: 255 })
    @Column()
    lastName: string;

    @ApiProperty({
        description: 'First name + last name combined automatically',
    })
    get fullName(): string {
        return `${this.firstName} ${this.lastName}`.trim();
    }

    @ApiProperty({ enum: UserRoleEnum, default: UserRoleEnum.CUSTOMER })
    @Column({
        type: 'enum',
        enum: UserRoleEnum,
        default: UserRoleEnum.CUSTOMER,
    })
    role: UserRoleEnum;

    @Column({ type: 'timestamp', nullable: true })
    deleted_at: Date | null;

    @ApiProperty()
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @ApiProperty()
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
