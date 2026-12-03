import {DataSource} from "typeorm";
import { Product } from "../entity/Products";
import { ProductSituation } from "../entity/ProductSituations";
import { ProductCategory } from "../entity/ProductCategories";

export default class CreateProductSeeds {

    public async run(dataSource: DataSource): Promise<void> {
        console.log("Iniciando o seed para a tabela products...");

        // Obter o repositório da entidade Product e ProductSituation
        const productRepository = dataSource.getRepository(Product);
        const productSituationRepository = dataSource.getRepository(ProductSituation);
        const productCategoryRepository = dataSource.getRepository(ProductCategory);

        const existingCount = await productRepository.count();

        if (existingCount > 0) {
            console.log("A tabela products já possui dados. Nenhuma alteração foi realizada.");
            return;
        }

        // Buscar a situação no banco de dados
        const situation = await productSituationRepository.findOne({ where: { id: 1 } });

        // Verificar se encontrou a situação no banco de dados
        if (!situation) {
            console.error("Erro: Nenhuma situação encontrada com ID 1. Verifique se a tabela 'product_situations' está populada corretamente.");
            return;
        }

        // Buscar a categoria no banco de dados
        const category = await productCategoryRepository.findOne({ where: { id: 1 } });

        // Verificar se encontrou a categoria no banco de dados
        if (!situation) {
            console.error("Erro: Nenhuma categoria encontrada com ID 1. Verifique se a tabela 'product_categories' está populada corretamente.");
            return;
        }

        // Criar os produtos com a referência correta à situação
        // Criar os produtos como instâncias da entidade Product
        const products = [
            Object.assign(new Product(), {
                id: 1,
                name: "Notebook",
                slug: "notebook",
                description: "Notebook com 16GB de memória RAM e SSD de 512GB",
                price: 3500.00,
                productSituation: situation,
                productCategory: category,
            }),
            Object.assign(new Product(), {
                id: 2,
                name: "Camiseta",
                slug: "camiseta",
                description: "Camiseta de algodão com gola redonda",
                price: 59.90,
                productSituation: situation,
                productCategory: category,
            }),
            Object.assign(new Product(), {
                id: 3,
                name: "Arroz",
                slug: "arroz",
                description: "Arroz branco tipo 1 com pacote de 5kg",
                price: 24.50,
                productSituation: situation,
                productCategory: category,
            }),
        ];

        // Salvar os registros no banco de dados.
        await productRepository.save(products);

        console.log("Seed para a tabela products concluído com sucesso!");
    }
}

