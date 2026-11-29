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
import { validateSchema } from "../Middlewares/validarM.js";
import { verificarAuth } from "../Middlewares/authM.js";

const router = Router();

router.get("/cotizaciones", verificarAuth, getCotizaciones);
router.get("/cotizaciones/:id", verificarAuth, getCotizacionPorId);
router.post("/cotizaciones", verificarAuth, validateSchema(cotizacionSchema), crearCotizacion);
router.put("/cotizaciones/:id", verificarAuth, validateSchema(updateCotizacionSchema), actualizarCotizacion);
router.delete("/cotizaciones/:id", verificarAuth, eliminarCotizacion);

export default router;