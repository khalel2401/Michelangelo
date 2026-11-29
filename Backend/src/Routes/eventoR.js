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
router.use(verificarAuth);

router.get("/eventos", getEventos);
router.get("/eventos/:id", getEventoPorId);
router.post("/eventos", validateSchema(eventoSchema), crearEvento);
router.put("/eventos/:id", validateSchema(updateEventoSchema), actualizarEvento);
router.delete("/eventos/:id", eliminarEvento);

export default router;