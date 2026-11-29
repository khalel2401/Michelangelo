import { Router } from "express";
import {
  pagarCotizacion,
  obtenerPagos
} from "../Controllers/pagoC.js";
import { pagoSchema } from "../Schemas/pagoSch.js";
import { validateSchema } from "../Middlewares/validarM.js";
import { verificarAuth } from "../Middlewares/authM.js";

const router = Router();

router.use("/pagos", verificarAuth);
router.post("/pagos", validateSchema(pagoSchema), pagarCotizacion);
router.get("/pagos", obtenerPagos);

export default router;