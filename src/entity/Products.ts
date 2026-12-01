import { Entity, PrimaryGeneratedColumn, Column, JoinColumn, ManyToOne,  } from "typeorm"
import { ProductSituation } from "./ProductSituations";
import { ProductCategory } from "./ProductCategories";
@Entity("products")
export class Product {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({unique: true})
    slug!: string;

    @Column({type: "text"})
    description!: string;

    @Column({type: "decimal", precision: 10, scale: 2})
    price!: number;

    @ManyToOne(() => ProductSituation, (productSituation) => productSituation.products)
    @JoinColumn({name: "productSituationId"})
    productSituation!: ProductSituation

    @ManyToOne(() => ProductCategory, (productCategory) => productCategory.products)
    @JoinColumn({name: "productCategoryId"})
    productCategory!: ProductCategory

    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    createdAt!: Date;

    @Column({type: "timestamp",default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP"})
    updatedAt!: Date;
}