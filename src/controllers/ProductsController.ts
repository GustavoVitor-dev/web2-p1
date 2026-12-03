//Importar Biblioteca Express
import express, {Request, Response} from "express";
import { Product } from "../entity/Products";
import { AppDataSource } from "../data-source";
import { PaginationService } from "../services/PaginationServices";
import * as yup from "yup";
import { Not } from "typeorm";
import slugify from "slugify";
//Criar aplicação express
const router = express.Router();


//Criar a Lista 
router.get("/products", async(req: Request, res: Response)=>{
    try {
        //Obter o repositório da entidade Product
        const productRepository = AppDataSource.getRepository(Product);

        //Receber o numero da pagina e definir pagina 1 como padrão
        const page = Number(req.query.page) || 1;
        
        //Definir o limite de registros por página 
        const limit = Number(req.query.limit) || 10;

        const result = await PaginationService.paginate(productRepository, page, limit, { id: "DESC" }, ["productSituation", "productCategory"]);

        //Retornar a resposta com os dados e informações de paginação

        res.status(200).json(result);
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao listar produtos" 
        });
        return;
    }
});

//Criar a visualização do item cadastrado em produto
router.get("/products/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;
        
        const productRepository = AppDataSource.getRepository(Product);

        const product = await productRepository.findOne({
            relations: ["productSituation", "productCategory"],
            where: { id: parseInt(id) }
        });

        if(!product){
            res.status(404).json({
                message: "Produto não encontrado"});
            return;
        }

        res.status(200).json(product);
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao visualizar produto" 
        });
        return;
    }
});

//Criar rota POST 
router.post("/products", async (req: Request, res: Response)=>{

    try {
        var data = req.body;

        //Validar os dados utilizando o yup
        const schema = yup.object().shape({
            name: yup
                .string()
                .required("O campo nome é obrigatório!")
                .min(3, "O campo nome deve ter no mínimo 3 caracteres!")
                .max(255, "O campo nome deve ter no máximo 255 caracteres!"),

            slug: yup
                .string()
                .required("O campo slug é obrigatório!")
                .min(3, "O campo slug deve ter no mínimo 3 caracteres!")
                .max(255, "O campo slug deve ter no máximo 255 caracteres!"),

            description: yup
                .string()
                .required("O campo descrição é obrigatório!")
                .min(10, "O campo descrição deve ter pelo menos 10 caracteres!"),

            price: yup
                .number()
                .typeError("O campo preço deve ser um número!")
                .required("O campo preço é obrigatório!")
                .positive("O campo preço deve ser um valor positivo!")
                .test(
                    "is-decimal",
                    "O preço deve ter no máximo duas casas decimais!",
                    (value) => /^\d+(\.\d{1,2})?$/.test(value?.toString() || "")
                ),

            productSituation: yup
                .number()
                .typeError("O campo situação do produto deve ser um número!")
                .required("O campo situação do produto é obrigatório!")
                .integer("O campo situação deve ser um número inteiro!")
                .positive("O campo situação deve ser um valor positivo!"),

            productCategory: yup
                .number()
                .typeError("O campo categoria do produto deve ser um número!")
                .required("O campo categoria do produto é obrigatório!")
                .integer("O campo categoria deve ser um número inteiro!")
                .positive("O campo categoria deve ser um valor positivo!"),
        });

        //Verificar se os dados passaram pela validação
        await schema.validate(data, { abortEarly: false });

        //Gerar slug automaticamente com base no nome
        data.slug = slugify(data.slug, { lower: true, strict: true });

        //Criar uma instância do repositório de Product
        const productRepository = AppDataSource.getRepository(Product);

        //Recuperar o registro do banco de dados com o valor da coluna slug
        const existingProduct = await productRepository.findOne({
            where: { slug: data.slug }
        });

        //Verificar se já existe um produto com o mesmo slug
        if (existingProduct) {
            res.status(400).json({
                message: "Já existe um produto cadastrado com esse slug!",
            });
            return;
        }

        // Criar um novo registro
        const newProduct = productRepository.create(data);

        //Salvar registro no banco de dados
        await productRepository.save(newProduct);

        //Retornar resposta de sucesso
        res.status(201).json({
            message: "Produto cadastrado com sucesso",
            product: newProduct,
        });

    } catch (error) {
        if (error instanceof yup.ValidationError) {
            //Retornar erros de validação
            res.status(400).json({ 
                message: error.errors
            });
            return;
        }

        //Retornar erro em caso de falha
        res.status(500).json({ 
            message: "Erro ao cadastrar produto" 
        });
    }
});

//Criar rota PUT
router.put("/products/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;

        var data = req.body;

        //Validar os dados utilizando o yup
        const schema = yup.object().shape({
            name: yup
                .string()
                .required("O campo nome é obrigatório!")
                .min(3, "O campo nome deve ter no mínimo 3 caracteres!")
                .max(255, "O campo nome deve ter no máximo 255 caracteres!"),

            slug: yup
                .string()
                .required("O campo slug é obrigatório!")
                .min(3, "O campo slug deve ter no mínimo 3 caracteres!")
                .max(255, "O campo slug deve ter no máximo 255 caracteres!"),

            description: yup
                .string()
                .required("O campo descrição é obrigatório!")
                .min(10, "O campo descrição deve ter pelo menos 10 caracteres!"),

            price: yup
                .number()
                .typeError("O campo preço deve ser um número!")
                .required("O campo preço é obrigatório!")
                .positive("O campo preço deve ser um valor positivo!")
                .test(
                    "is-decimal",
                    "O preço deve ter no máximo duas casas decimais!",
                    (value) => /^\d+(\.\d{1,2})?$/.test(value?.toString() || "")
                ),

            productSituation: yup
                .number()
                .typeError("O campo situação do produto deve ser um número!")
                .required("O campo situação do produto é obrigatório!")
                .integer("O campo situação deve ser um número inteiro!")
                .positive("O campo situação deve ser um valor positivo!"),

            productCategory: yup
                .number()
                .typeError("O campo categoria do produto deve ser um número!")
                .required("O campo categoria do produto é obrigatório!")
                .integer("O campo categoria deve ser um número inteiro!")
                .positive("O campo categoria deve ser um valor positivo!"),
        });

        //Verificar se os dados passaram pela validação
        await schema.validate(data, {abortEarly: false});

        const productRepository = AppDataSource.getRepository(Product);

        const product = await productRepository.findOneBy({id: parseInt(id)});

        if(!product){
            res.status(404).json({
                message: "Produto não encontrado"});
            return;
        }

        // Gerar slug automaticamente com base no nome
        data.slug = slugify(data.slug, { lower: true, strict: true });

        //Verificar se já existe outro produto com o mesmo slug, mas que nao seja o registro atual
        const existingProduct = await productRepository.findOne({
            where: { 
                slug: data.slug, 
                id: Not(parseInt(id)) // Exclui o próprio registro de busca 
            },
        });

        if (existingProduct) {
            res.status(400).json({
                message: "Ja existe um produto com esse slug"
            });
            return;
        }

        //Atualiza os dados 
        productRepository.merge(product, data);
        //Salvar as alterações de dados
        const updatedProduct = await productRepository.save(product);

        res.status(200).json({
            message: "Produto atualizado com sucesso",
            product: updatedProduct
        });
        return;
    
    }catch (error) {
        if (error instanceof yup.ValidationError) {
            //Retornar erros de validação
            res.status(400).json({ 
                message: error.errors
            });
            return;
        }

        res.status(500).json({ 
            message: "Erro ao atualizar produto" 
        });
        return;
    }
});

//Criar rota DELETE
router.delete("/products/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;
        
        const productRepository = AppDataSource.getRepository(Product);

        const product = await productRepository.findOneBy({id: parseInt(id)});

        if(!product){
            res.status(404).json({
                message: "Produto não encontrado"});
            return;
        }
        //Remover os dados no banco de dados
        await productRepository.remove(product);

        res.status(200).json({
            message: "Produto removido com sucesso"
        });
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao remover produto" 
        });
        return;
    }
});
//Exportar instruçoes da rota 
export default router 