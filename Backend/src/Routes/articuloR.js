import { Router } from "express";
import {
    getArticulos,
    getArticuloPorId,
    crearArticulo,
    actualizarArticulo,
    eliminarArticulo
} from "../Controllers/articuloC.js";

import {
    articuloSchema,
    updateArticuloSchema
} from "../Schemas/articuloSch.js";

import { validateSchema } from "../Middlewares/validarM.js";
import { verificarRol } from "../Middlewares/verificarRol.js";


const router = Router();

router.get("/articulos", getArticulos);
router.post("/articulos", verificarRol("admin"), validateSchema(articuloSchema), crearArticulo);
router.get("/articulos/:id", getArticuloPorId);
router.put("/articulos/:id", verificarRol("admin"), validateSchema(updateArticuloSchema), actualizarArticulo);
router.delete("/articulos/:id", verificarRol("admin"), eliminarArticulo);



export default router;