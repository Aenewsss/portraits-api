import { MigrationInterface, QueryRunner } from "typeorm";
import * as bcrypt from "bcrypt";

export class CreateUsersTable1765140934546 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE users (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
                deleted_at TIMESTAMP NULL
            );
        `);

        const hashed = await bcrypt.hash('admin123', 10);

        await queryRunner.query(`
            INSERT INTO users (email, password, role)
            VALUES ('admin@admin.com', '${hashed}', 'ADMIN');
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE users`);
    }

}
