import { Router } from "express";
import { 
  getUsuarios, 
  getUsuarioPorId, 
  getUsuarioPorNombre, 
  crearUsuario, 
  actualizarUsuario, 
  eliminarUsuario, 
  getUsuarioPorCorreo
} from "../Controllers/usuarioC.js";
import { verificarAuth } from "../Middlewares/authM.js";
import { verificarRol } from "../Middlewares/verificarRol.js";

import { 
  usuarioSchema, 
  updateUsuarioSchema, 
  loginSchema 
} from "../Schemas/usuarioSch.js";

import { validateSchema } from "../Middlewares/validarM.js";

const router = Router();

router.get("/usuarios", getUsuarios);
router.post("/usuarios", validateSchema(usuarioSchema), crearUsuario);
router.get("/usuarios/:id", getUsuarioPorId);
router.get("/usuarios/correo/:email", getUsuarioPorCorreo);
router.put("/usuarios/:id", verificarAuth, validateSchema(updateUsuarioSchema), actualizarUsuario);
router.delete("/usuarios/:id", verificarRol("admin"), eliminarUsuario);

export default router;