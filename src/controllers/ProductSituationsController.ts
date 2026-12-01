//Importar Biblioteca Express
import express, {Request, Response} from "express";
import { ProductSituation } from "../entity/ProductSituations";
import { AppDataSource } from "../data-source";
import { PaginationService } from "../services/PaginationServices";
import * as yup from 'yup';
import { Not } from "typeorm";
//Criar aplicação express
const router = express.Router();


//Criar a Lista 
router.get("/product-situations", async(req: Request, res: Response)=>{
    try {
        //Obter o repositório da entidade ProductSituation
        const productSituationRepository = AppDataSource.getRepository(ProductSituation);

        //Receber o numero da pagina e definir pagina 1 como padrão
        const page = Number(req.query.page) || 1;
        
        //Definir o limite de registros por página 
        const limit = Number(req.query.limit) || 10;

        const result = await PaginationService.paginate(
            productSituationRepository, page, limit, {id: "DESC"});

        //Retornar a resposta com os dados e informações de paginação

        res.status(200).json(result);
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao listar situações de produtos" 
        });
        return;
    }
});

//Criar a visualização do item cadastrado em situação de produto
router.get("/product-situations/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;
        
        const productSituationRepository = AppDataSource.getRepository(ProductSituation);

        const productSituation = await productSituationRepository.findOneBy({id: parseInt(id)});

        if(!productSituation){
            res.status(404).json({
                message: "Situação de produto não encontrada"});
            return;
        }

        res.status(200).json(productSituation);
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao visualizar situação de produto" 
        });
        return;
    }
});

//Criar rota POST 
router.post("/product-situations", async (req: Request, res: Response)=>{

    try {
        var data = req.body;

        //Validar os dados utilizando o yup
        const schema = yup.object().shape({
            name: yup.string()
                .required("O nome da situação de produto é obrigatório")
                .min(3, "O nome da situação de produto deve ter no mínimo 3 caracteres")
        });

        //Verificar se os dados passaram pela validação
        await schema.validate(data, { abortEarly: false });

        const productSituationRepository = AppDataSource.getRepository(ProductSituation);

        //Recuperar o registro do banco de dados com o valor da coluna name
        const existingProductSituation = await productSituationRepository.findOne({
            where: { name: data.name }
        });

        if(existingProductSituation){
            res.status(400).json({
                message: "Já existe uma situação de produto com esse nome"
            });
            return;
        }

        const newProductSituation = productSituationRepository.create(data);

        await productSituationRepository.save(newProductSituation);

        res.status(201).json({
            message: "Situação de produto cadastrada com sucesso",
            productSituation: newProductSituation,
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
            message: "Erro ao cadastrar situação de produto" 
        });
    }
});

//Criar rota PUT
router.put("/product-situations/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;

        var data = req.body;

        //Validar os dados utilizando o yup
        const schema = yup.object().shape({
            name: yup.string()
                .required("O nome da situação de produto é obrigatório")
                .min(3, "O nome da situação de produto deve ter no mínimo 3 caracteres")
        });

        //Verificar se os dados passaram pela validação
        await schema.validate(data, { abortEarly: false });

        const productSituationRepository = AppDataSource.getRepository(ProductSituation);

        const productSituation = await productSituationRepository.findOneBy({id: parseInt(id)});

        if(!productSituation){
            res.status(404).json({
                message: "Situação de produto não encontrada"});
            return;
        }

        //Verificar se já existe outro registro com o mesmo nome, mas que nao seja o registro atual
        const existingProductSituation = await productSituationRepository.findOne({
            where: { 
                name: data.name,
                id: Not(parseInt(id)) // Exclui o próprio registro da busca
            }
        });

        if(existingProductSituation){
            res.status(400).json({
                message: "Já existe uma situação de produto com esse nome"
            });
            return;
        }

        //Atualiza os dados 
        productSituationRepository.merge(productSituation, data);
        //Salvar as alterações de dados
        const updatedProductSituation = await productSituationRepository.save(productSituation);

        res.status(200).json({
            message: "Situação de produto atualizada com sucesso",
            productSituation: updatedProductSituation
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
            message: "Erro ao atualizar situação de produto" 
        });
        return;
    }
});

//Criar rota DELETE
router.delete("/product-situations/:id", async(req: Request<{ id: string }>, res: Response)=>{
    try {
        
        const { id } = req.params;
        
        const productSituationRepository = AppDataSource.getRepository(ProductSituation);

        const productSituation = await productSituationRepository.findOneBy({id: parseInt(id)});

        if(!productSituation){
            res.status(404).json({
                message: "Situação de produto não encontrada"});
            return;
        }
        //Remover os dados no banco de dados
        await productSituationRepository.remove(productSituation);

        res.status(200).json({
            message: "Situação de produto removida com sucesso"
        });
        return;
    
    }catch (error) {
        res.status(500).json({ 
            message: "Erro ao remover situação de produto" 
        });
        return;
    }
});
//Exportar instruçoes da rota 
export default router 