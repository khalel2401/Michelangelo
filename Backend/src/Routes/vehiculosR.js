import { Router } from "express";

import {
    getVehiculos,
    getVehiculoPorId,
    crearVehiculo,
    actualizarVehiculo,
    eliminarVehiculo
} from "../Controllers/vehiculoC.js";

import {
    vehiculoSchema,
    updateVehiculoSchema
} from "../Schemas/vehiculoSch.js";

import { validateSchema } from "../Middlewares/validarM.js";
import { verificarRol } from "../Middlewares/verificarRol.js";


const router = Router();

router.get("/vehiculos", getVehiculos);
router.post("/vehiculos", verificarRol("admin"), validateSchema(vehiculoSchema), crearVehiculo);
router.get("/vehiculos/:id", getVehiculoPorId);
router.put("/vehiculos/:id", verificarRol("admin"), validateSchema(updateVehiculoSchema), actualizarVehiculo);
router.delete("/vehiculos/:id", verificarRol("admin"), eliminarVehiculo);



export default router;