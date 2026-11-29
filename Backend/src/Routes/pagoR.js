import { Router } from "express";
import {
  pagarCotizacion,
  obtenerPagos,
  obtenerPagosPorCotizacion
} from "../Controllers/pagoC.js";
import {
  pagoSchema,
  pagosPorCotizacionParamsSchema
} from "../Schemas/pagoSch.js";
import { validateSchema } from "../Middlewares/validarM.js";
import { verificarAuth } from "../Middlewares/authM.js";

const router = Router();

router.use("/pagos", verificarAuth);
router.post("/pagos", validateSchema(pagoSchema), pagarCotizacion);
router.get(
  "/pagos/cotizacion/:cotizacionId",
  validateSchema(pagosPorCotizacionParamsSchema, "params"),
  obtenerPagosPorCotizacion
);
router.get("/pagos", obtenerPagos);

export default router;