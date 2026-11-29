import {
  obtenerTarjetaUsuario,
  obtenerCotizacionPorId,
  procesarPagoCotizacion,
  listarPagosUsuario
} from "../Services/pagoS.js";

export const validarYProcesarPago = async ({
  cotizacionId,
  tarjetaId,
  usuarioId,
  monto,
}) => {
  const tarjeta = await obtenerTarjetaUsuario(tarjetaId, usuarioId);
  if (!tarjeta) {
    throw new Error("TARJETA_INVALIDA");
  }

  const cotizacion = await obtenerCotizacionPorId(cotizacionId);
  if (!cotizacion) {
    throw new Error("COTIZACION_NO_ENCONTRADA");
  }

  if (cotizacion.estado !== "pendiente") {
    throw new Error("COTIZACION_NO_PAGABLE");
  }

  const montoMaximo = Math.round(Number(cotizacion.valorTotal));
  if (
    !Number.isInteger(monto) ||
    monto <= 0 ||
    !Number.isFinite(montoMaximo) ||
    monto > montoMaximo
  ) {
    throw new Error("MONTO_INVALIDO");
  }

  const pago = await procesarPagoCotizacion({
    cotizacionId: cotizacion.id,
    tarjetaId: tarjeta.id,
    monto,
  });

  if (!pago) {
    throw new Error("COTIZACION_NO_PAGABLE");
  }

  return pago;
};

export const pagarCotizacion = async (req, res) => {
  try {
    const { cotizacionId, tarjetaId, monto } = req.body;

    const resultado = await validarYProcesarPago({
      cotizacionId,
      tarjetaId,
      usuarioId: req.usuario.id,
      monto,
    });

    return res.status(200).json({
      success: true,
      message: "Pago registrado exitosamente",
      data: resultado
    });

  } catch (error) {
    console.error("Error en pago:", error.message);

    const errores = {
      TARJETA_INVALIDA: [400, "La tarjeta no es válida o no pertenece al usuario"],
      COTIZACION_NO_ENCONTRADA: [404, "Cotización no encontrada"],
      COTIZACION_NO_PAGABLE: [409, "La cotización ya está pagada o no es pagable"],
      MONTO_INVALIDO: [400, "El monto del pago es inválido"]
    };

    const [status, message] =
      errores[error.message] ?? [500, "Error interno al procesar el pago"];

    return res.status(status).json({
      success: false,
      message
    });
  }
};

export const obtenerPagos = async (req, res) => {
  try {
    const pagos = await listarPagosUsuario(req.usuario.id);

    return res.status(200).json({
      success: true,
      data: pagos
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "No se pudo obtener el historial"
    });
  }
};