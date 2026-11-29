import prisma from "../Config/prisma.js";

export const obtenerCotizaciones = async () => {
  return await prisma.cotizacion.findMany({
    include: {
      local: true,
      usuario: { select: { id: true, nombre: true, apellido: true, email: true } },
      cotizacionesServicios: {
        include: { servicio: true },
      },
      cotizacionesArticulos: {
        include: { articulo: true },
      },
      vehiculo: true,
      evento: true,
    },
  });
};

export const obtenerCotizacionesPorUsuario = async (usuarioId) => {
  return await prisma.cotizacion.findMany({
    where: { usuarioId: parseInt(usuarioId) },
    include: {
      local: true,
      usuario: { select: { id: true, nombre: true, apellido: true, email: true } },
      cotizacionesServicios: {
        include: { servicio: true },
      },
      cotizacionesArticulos: {
        include: { articulo: true },
      },
      vehiculo: true,
      evento: true,
    },
  });
};

export const obtenerCotizacionPorId = async (id) => {
  return await prisma.cotizacion.findUnique({
    where: { id: parseInt(id) },
    include: {
      local: true,
      usuario: { select: { id: true, nombre: true, apellido: true, email: true } },
      cotizacionesServicios: {
        include: { servicio: true },
      },
      cotizacionesArticulos: {
        include: { articulo: true },
      },
      vehiculo: true,
      evento: true,
    },
  });
};

export const crearCotizacion = async (cotizacionData) => {
  return await prisma.cotizacion.create({
    data: cotizacionData,
    include: {
      local: true,
      usuario: { select: { id: true, nombre: true, apellido: true, email: true } },
      cotizacionesServicios: { include: { servicio: true } },
      cotizacionesArticulos: { include: { articulo: true } },
      vehiculo: true,
    },
  });
};

export const actualizarCotizacion = async (id, cotizacionData) => {
  return await prisma.cotizacion.update({
    where: { id: parseInt(id) },
    data: cotizacionData,
    include: {
      local: true,
      usuario: { select: { id: true, nombre: true, apellido: true, email: true } },
      cotizacionesServicios: { include: { servicio: true } },
      cotizacionesArticulos: { include: { articulo: true } },
      vehiculo: true,
    },
  });
};

export const eliminarCotizacion = async (id) => {
  return await prisma.cotizacion.delete({
    where: { id: parseInt(id) },
  });
};