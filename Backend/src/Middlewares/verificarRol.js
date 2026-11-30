import {extraerSesion} from  "../Utils/extraerSesion.js";

export const verificarRol = (...roles) => {
	return async (req, res, next) => {
		const usuario = await extraerSesion(req);

		if (!usuario) {
			return res.status(401).json({ message: "No autorizado" });
		}

		if (roles.length > 0 && !roles.includes(usuario.rol)) {
			return res.status(403).json({ message: "Acceso denegado" });
		}

		req.usuario = usuario; // Agrega el usuario al objeto de la solicitud
		next();
	};
};
