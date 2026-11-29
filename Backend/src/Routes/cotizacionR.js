import { Router } from "express";
import {
  getCotizaciones,
  getCotizacionPorId,
  crearCotizacion,
  actualizarCotizacion,
  eliminarCotizacion,
  pagoCotizacion,
} from "../Controllers/cotizacionC.js";
import {
  cotizacionSchema,
  updateCotizacionSchema,
} from "../Schemas/cotizacionSch.js";
import {
  pagoCotizacionBodySchema,
  pagoCotizacionParamsSchema,
} from "../Schemas/pagoSch.js";
import { validateSchema } from "../Middlewares/validarM.js";
import { verificarAuth } from "../Middlewares/authM.js";

const router = Router();

router.get("/cotizaciones", getCotizaciones);
router.get("/cotizaciones/:id", getCotizacionPorId);
router.post("/cotizaciones", validateSchema(cotizacionSchema), crearCotizacion);
router.put("/cotizaciones/:id", validateSchema(updateCotizacionSchema), actualizarCotizacion);
router.put(
  "/cotizaciones/pago/:id",
  verificarAuth,
  validateSchema(pagoCotizacionParamsSchema, "params"),
  validateSchema(pagoCotizacionBodySchema),
  pagoCotizacion
);
router.delete("/cotizaciones/:id", eliminarCotizacion);

export default router;