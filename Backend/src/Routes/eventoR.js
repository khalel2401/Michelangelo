import { Router } from "express";
import {
  getEventos,
  getEventoPorId,
  crearEvento,
  actualizarEvento,
  eliminarEvento,
} from "../Controllers/eventoC.js";
import {
  eventoSchema,
  updateEventoSchema,
} from "../Schemas/eventoSch.js";
import { validateSchema } from "../Middlewares/validarM.js";
import { verificarAuth } from "../Middlewares/authM.js";

const router = Router();

router.get("/eventos", verificarAuth, getEventos);
router.get("/eventos/:id", verificarAuth, getEventoPorId);
router.post("/eventos", verificarAuth, validateSchema(eventoSchema), crearEvento);
router.put("/eventos/:id", verificarAuth, validateSchema(updateEventoSchema), actualizarEvento);
router.delete("/eventos/:id", verificarAuth, eliminarEvento);

export default router;