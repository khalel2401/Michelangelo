import * as cotizacionService from "../Services/cotizacionS.js";
import { procesarPagoCotizacion } from "../Services/pagoS.js";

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
        mensaje: "El local o usuario indicado no existe. Verifica e inténtalo nuevamente.",
      });
    }
    res.status(500).json({ mensaje: "Error al realizar la cotización" });
  }
};

export const actualizarCotizacion = async (req, res) => {
  const { id } = req.params;
  try {
    const existe = await cotizacionService.obtenerCotizacionPorId(id);
    if (!existe) {
      return res.status(404).json({ mensaje: "Cotización no encontrada" });
    }
    const cotizacionActualizada = await cotizacionService.actualizarCotizacion(id, req.body);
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
    const pago = await procesarPagoCotizacion({
      cotizacionId: parseInt(id),
      tarjetaId: parseInt(req.body.tarjetaId),
      usuarioId: parseInt(req.body.usuarioId),
      monto: req.body.monto,
    });
    res.status(201).json(pago);
  } catch (error) {
    const mensajes = {
      TARJETA_INVALIDA: [400, "Tarjeta inválida"],
      COTIZACION_NO_ENCONTRADA: [404, "Cotización no encontrada"],
      COTIZACION_NO_PAGABLE: [409, "La cotización no se puede pagar"],
      MONTO_INVALIDO: [400, "Monto inválido"],
    };
    const [status, mensaje] = mensajes[error.message] ?? [500, "Error interno del servidor"];
    res.status(status).json({ mensaje });
  }
};