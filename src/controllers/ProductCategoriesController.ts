//Importar Biblioteca Express
import express, {Request, Response} from "express";
import { ProductCategory } from "../entity/ProductCategories";
import { AppDataSource } from "../data-source";
import { PaginationService } from "../services/PaginationServices";
import * as yup from 'yup';
import { Not } from "typeorm";
//Criar aplicação express
const router = express.Router();


//Criar a Lista 
router.get("/product-categories", async(req: Request, res: Response)=>{
    try {
        //Obter o repositório da entidade ProductCategory
        const productCategoryRepository = AppDataSource.getRepository(ProductCategory);

        //Receber o numero da pagina e definir pagina 1 como padrão
        const page = Number(req.query.page) || 1;
        
        //Definir o limite de registros por página 
        const limit = Number(req.query.limit) || 10;

        const result = await PaginationService.paginate(
            productCategoryRepository, page, limit, {id: "DESC"});

        //Retornar a resposta com os dados e informações de paginação

        res.status(200).json(result);
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao listar categorias de produtos" 
        });
        return;
    }
});

//Criar a visualização do item cadastrado em categoria de produto
router.get("/product-categories/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;
        
        const productCategoryRepository = AppDataSource.getRepository(ProductCategory);

        const productCategory = await productCategoryRepository.findOneBy({id: parseInt(id)});

        if(!productCategory){
            res.status(404).json({
                message: "Categoria de produto não encontrada"});
            return;
        }

        res.status(200).json(productCategory);
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao visualizar categoria de produto" 
        });
        return;
    }
});

//Criar rota POST 
router.post("/product-categories", async (req: Request, res: Response)=>{

    try {
        var data = req.body;

        //Validar os dados utilizando o yup
        const schema = yup.object().shape({
            name: yup.string()
                .required("O nome da categoria de produto é obrigatório")
                .min(3, "O nome da categoria de produto deve ter no mínimo 3 caracteres")
        });

        //Verificar se os dados passaram pela validação
        await schema.validate(data, { abortEarly: false });

        const productCategoryRepository = AppDataSource.getRepository(ProductCategory);

        //Recuperar o registro do banco de dados com o valor da coluna name
        const existingProductCategory = await productCategoryRepository.findOne({
            where: { name: data.name }
        });

        if(existingProductCategory){
            res.status(400).json({
                message: "Já existe uma categoria de produto com esse nome"
            });
            return;
        }

        const newProductCategory = productCategoryRepository.create(data);

        await productCategoryRepository.save(newProductCategory);

        res.status(201).json({
            message: "Categoria de produto cadastrada com sucesso",
            productCategory: newProductCategory,
        });

    } catch (error) {
        if (error instanceof yup.ValidationError) {
            //Retornar erros de validação
            res.status(400).json({ 
                message: error.errors 
            });
            return;
        }

        res.status(500).json({ 
            message: "Erro ao cadastrar categoria de produto" 
        });
    }
});

//Criar rota PUT
router.put("/product-categories/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;

        var data = req.body;

        //Validar os dados utilizando o yup
        const schema = yup.object().shape({
            name: yup.string()
                .required("O nome da categoria de produto é obrigatório")
                .min(3, "O nome da categoria de produto deve ter no mínimo 3 caracteres")
        });

        //Verificar se os dados passaram pela validação
        await schema.validate(data, { abortEarly: false });

        const productCategoryRepository = AppDataSource.getRepository(ProductCategory);

        const productCategory = await productCategoryRepository.findOneBy({id: parseInt(id)});

        if(!productCategory){
            res.status(404).json({
                message: "Categoria de produto não encontrada"});
            return;
        }

        //Verificar se já existe outro registro com o mesmo nome, mas que nao seja o registro atual
        const existingProductCategory = await productCategoryRepository.findOne({
            where: { 
                name: data.name,
                id: Not(parseInt(id)) // Exclui o próprio registro da busca
            }
        });

        if(existingProductCategory){
            res.status(400).json({
                message: "Já existe uma categoria de produto com esse nome"
            });
            return;
        }

        //Atualiza os dados 
        productCategoryRepository.merge(productCategory, data);
        //Salvar as alterações de dados
        const updatedProductCategory = await productCategoryRepository.save(productCategory);

        res.status(200).json({
            message: "Categoria de produto atualizada com sucesso",
            productCategory: updatedProductCategory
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
            message: "Erro ao atualizar categoria de produto" 
        });
        return;
    }
});

//Criar rota DELETE
router.delete("/product-categories/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;
        
        const productCategoryRepository = AppDataSource.getRepository(ProductCategory);

        const productCategory = await productCategoryRepository.findOneBy({id: parseInt(id)});

        if(!productCategory){
            res.status(404).json({
                message: "Categoria de produto não encontrada"});
            return;
        }
        //Remover os dados no banco de dados
        await productCategoryRepository.remove(productCategory);

        res.status(200).json({
            message: "Categoria de produto removida com sucesso"
        });
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao remover categoria de produto" 
        });
        return;
    }
});
//Exportar instruçoes da rota 
export default router 