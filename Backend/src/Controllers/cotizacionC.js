import * as cotizacionService from "../Services/cotizacionS.js";
import * as vehiculoService from "../Services/vehiculoS.js";
import { validarYProcesarPago } from "./pagoC.js";

export const getCotizaciones = async (req, res) => {
  try {
    const { id, rol } = req.usuario;
    const cotizaciones =
      rol === "cliente"
        ? await cotizacionService.obtenerCotizacionesPorUsuario(id)
        : await cotizacionService.obtenerCotizaciones();

    res.status(200).json(cotizaciones);
  } catch (error) {
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

export const getCotizacionesPorUsuario = async (req, res) => {
  try {
    const { usuarioId } = req.params;
    const cotizaciones = await cotizacionService.obtenerCotizacionesPorUsuario(usuarioId);
    res.status(200).json(cotizaciones);
  } catch (error) {
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

export const getCotizacionPorId = async (req, res) => {
  try {
    const cotizacion = await cotizacionService.obtenerCotizacionPorId(req.params.id);
    if (!cotizacion) {
      return res.status(404).json({ mensaje: "Cotización no encontrada" });
    }
    res.status(200).json(cotizacion);
  } catch (error) {
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

export const crearCotizacion = async (req, res) => {
  try {
    if (req.body.vehiculoId !== undefined && req.body.vehiculoId !== null) {
      const vehiculo = await vehiculoService.getVehiculoById(req.body.vehiculoId);
      if (!vehiculo) {
        return res.status(400).json({ mensaje: "El vehículo seleccionado no existe." });
      }
      if (!vehiculo.disponible) {
        return res.status(409).json({ mensaje: "El vehículo seleccionado no está disponible." });
      }
    }

    const datosConUsuario = {
      ...req.body,
      usuarioId: req.usuario.id,
    };
    const nuevaCotizacion = await cotizacionService.crearCotizacion(datosConUsuario);
    res.status(201).json(nuevaCotizacion);
  } catch (error) {
    console.error("Error al crear cotización:", error);
    if (error.code === "P2003") {
      return res.status(400).json({
        mensaje: "El local, usuario o vehículo indicado no existe. Verifica e inténtalo nuevamente.",
      });
    }
    res.status(500).json({ mensaje: "Error al realizar la cotización" });
  }
};

export const actualizarCotizacion = async (req, res) => {
  const { id } = req.params;
  const { estado, observacion } = req.body;
  try {
    if (estado !== undefined && !["lista", "rechazado"].includes(estado)) {
      return res.status(403).json({
        mensaje: "El estado solo puede cambiar mediante el flujo de pago, aprobación o rechazo.",
      });
    }

    if ((estado !== undefined || observacion !== undefined) && req.usuario.rol !== "admin") {
      return res.status(403).json({
        mensaje: "Solo un administrador puede aprobar o rechazar una cotización.",
      });
    }

    if (estado === "rechazado" && !observacion?.trim()) {
      return res.status(400).json({
        mensaje: "Debes ingresar una observación para rechazar la cotización.",
      });
    }

    const existe = await cotizacionService.obtenerCotizacionPorId(id);
    if (!existe) {
      return res.status(404).json({ mensaje: "Cotización no encontrada" });
    }

    if (
      req.body.vehiculoId !== undefined &&
      req.body.vehiculoId !== null &&
      req.body.vehiculoId !== existe.vehiculoId
    ) {
      const vehiculo = await vehiculoService.getVehiculoById(req.body.vehiculoId);
      if (!vehiculo) {
        return res.status(400).json({ mensaje: "El vehículo seleccionado no existe." });
      }
      if (!vehiculo.disponible) {
        return res.status(409).json({ mensaje: "El vehículo seleccionado no está disponible." });
      }
    }

    if (estado === "lista" && !["pagada", "pagado"].includes(existe.estado)) {
      return res.status(409).json({
        mensaje: "Solo se pueden aprobar cotizaciones que ya estén pagadas.",
      });
    }

    if (estado === "rechazado" && !["pagada", "pagado"].includes(existe.estado)) {
      return res.status(409).json({
        mensaje: "Solo se pueden rechazar cotizaciones que ya estén pagadas.",
      });
    }

    const datosActualizacion = estado === "rechazado"
      ? { estado, observacion: observacion.trim(), abono: 0 }
      : req.body;
    const cotizacionActualizada = await cotizacionService.actualizarCotizacion(
      id,
      datosActualizacion
    );
    res.status(200).json(cotizacionActualizada);
  } catch (error) {
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

export const eliminarCotizacion = async (req, res) => {
  const { id } = req.params;
  try {
    const existe = await cotizacionService.obtenerCotizacionPorId(id);
    if (!existe) {
      return res.status(404).json({ mensaje: "Cotización no encontrada" });
    }
    await cotizacionService.eliminarCotizacion(id);
    res.status(200).json({ mensaje: "Cotización eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
};

export const pagoCotizacion = async (req, res) => {
  const { id } = req.params;
  try {
    const pago = await validarYProcesarPago({
      cotizacionId: id,
      tarjetaId: req.body.tarjetaId,
      usuarioId: req.usuario.id,
      monto: req.body.monto,
    });
    res.status(201).json(pago);
  } catch (error) {
    const mensajes = {
      TARJETA_INVALIDA: [400, "Tarjeta inválida o no pertenece al usuario"],
      COTIZACION_NO_ENCONTRADA: [404, "Cotización no encontrada"],
      COTIZACION_NO_PAGABLE: [409, "La cotización no se puede pagar"],
      MONTO_INVALIDO: [400, "Monto inválido"],
    };
    const [status, mensaje] = mensajes[error.message] ?? [500, "Error interno del servidor"];
    res.status(status).json({ mensaje });
  }
};