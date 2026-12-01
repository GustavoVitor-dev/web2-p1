import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddDescriptionAndPriceToProducts1796083680309 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn('products', new TableColumn({
            name: "description",
            type: "text",
            isNullable: false,
        }));

        await queryRunner.addColumn('products', new TableColumn({
            name: "price",
            type: "decimal",
            precision: 10,
            scale: 2,
            isNullable: false,
        }));

        // Ajustar a ordem das colunas
        await queryRunner.query(`ALTER TABLE products MODIFY COLUMN description text AFTER slug`);
        await queryRunner.query(`ALTER TABLE products MODIFY COLUMN price decimal(10,2) AFTER description`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("products", "price");
        await queryRunner.dropColumn("products", "description");
    }

}
