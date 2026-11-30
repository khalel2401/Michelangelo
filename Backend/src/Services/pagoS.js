import prisma from "../Config/prisma.js";

export const obtenerTarjetaUsuario = async (tarjetaId, usuarioId) => {
  return prisma.tarjeta.findFirst({
    where: {
      id: tarjetaId,
      usuarioId,
    },
  });
};

export const obtenerCotizacionPorId = async (cotizacionId) => {
  return prisma.cotizacion.findUnique({
    where: { id: cotizacionId },
  });
};

export const procesarPagoCotizacion = async ({ cotizacionId, tarjetaId, monto }) => {
  return prisma.$transaction(
    async (tx) => {
      const cotizacionActual = await tx.cotizacion.findUnique({
        where: { id: cotizacionId },
      });

      if (!cotizacionActual) {
        return null;
      }

      const actualizacion = await tx.cotizacion.updateMany({
        where: {
          id: cotizacionId,
          estado: { in: ["pendiente", "rechazado"] },
        },
        data: {
          estado: "pagada",
          abono: monto,
        },
      });

      if (actualizacion.count !== 1) {
        return null;
      }

      const pagoCreado = await tx.pago.create({
        data: {
          tarjetaId,
          cotizacionId,
          monto,
        },
        select: {
          id: true,
          monto: true,
          createdAt: true,
          tarjeta: {
            select: {
              id: true,
              tipo: true,
              titular: true,
            },
          },
          cotizacion: {
            select: {
              id: true,
              estado: true,
              valorTotal: true,
              abono: true,
            },
          },
        },
      });

      // Evita duplicados por el @unique de cotizacionId en Evento
      const eventoExistente = await tx.evento.findUnique({
        where: { cotizacionId },
      });

      let eventoCreado = eventoExistente;
      if (!eventoExistente && monto >= cotizacionActual.valorTotal * 0.5) {
        eventoCreado = await tx.evento.create({
          data: {
            nombre: `Evento - Cotización #${cotizacionId}`,
            cotizacionId,
          },
        });
      }

      return {
        ...pagoCreado,
        evento: eventoCreado,
      };
    },
    {
      isolationLevel: "Serializable",
    }
  );
};

export const listarPagosUsuario = async (usuarioId) => {
  return prisma.pago.findMany({
    where: {tarjeta: {usuarioId,},},
    orderBy: {createdAt: "desc",},
    select: {
      id: true,
      monto: true,
      createdAt: true,
      tarjeta: {
        select: {
          id: true,
          tipo: true,
          titular: true,
        },
      },
      cotizacion: {
        select: {
          id: true,
          estado: true,
          valorTotal: true,
          abono: true,
        },
      },
    },
  });
};

export const listarPagosPorCotizacion = async (cotizacionId) => {
  return prisma.pago.findMany({
    where: { cotizacionId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      tarjetaId: true,
      cotizacionId: true,
      monto: true,
      createdAt: true,
      tarjeta: {
        select: {
          id: true,
          tipo: true,
          titular: true,
        },
      },
    },
  });
};