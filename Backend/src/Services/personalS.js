import prisma from "../Config/prisma.js";

export class TelefonoDuplicadoError extends Error {
  constructor() {
    super("Este número de teléfono ya está registrado.");
    this.name = "TelefonoDuplicadoError";
  }
}

const validarTelefonoDisponible = async (telefono, idPersonalExcluir) => {
  if (!telefono) return;

  const personalExistente = await prisma.personal.findFirst({
    where: {
      telefono,
      ...(idPersonalExcluir !== undefined ? { id: { not: idPersonalExcluir } } : {}),
    },
    select: { id: true },
  });

  if (personalExistente) {
    throw new TelefonoDuplicadoError();
  }
};

export const getAllPersonal = async () => {
  return await prisma.personal.findMany();
};

export const getPersonalById = async (id) => {
  return await prisma.personal.findUnique({
    where: { id: parseInt(id) },
  });
}

export const getPersonalByNombre = async (nombre) => {
  return await prisma.personal.findMany({
    where: { nombre },
  });
}

export const createPersonal = async (personalData) => {
  await validarTelefonoDisponible(personalData.telefono);
  return await prisma.personal.create({
    data: personalData,
  });
}

export const updatePersonal = async (id, personalData) => {
  const idPersonal = parseInt(id);
  await validarTelefonoDisponible(personalData.telefono, idPersonal);
  return await prisma.personal.update({
    where: { id: idPersonal },
    data: personalData,
  });
}

export const deletePersonal = async (id) => {
  return await prisma.personal.delete({
    where: { id: parseInt(id) },
  });
}