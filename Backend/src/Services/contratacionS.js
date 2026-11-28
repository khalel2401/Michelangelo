import prisma from "../Config/prisma.js";

export class PersonalYaAsignadoEseDiaError extends Error {
    constructor() {
        super("Este personal ya tiene una asignación para un evento en ese día.");
        this.name = "PersonalYaAsignadoEseDiaError";
    }
}

export const getContratacion = async () => {
    return await prisma.contratacion.findMany({
        include:{
            personal: true,
            evento: true
        }
    })
}

export const crearContratacion = async (contratacionData) => {
    try {
        return await prisma.$transaction(async (transaction) => {
            const evento = await transaction.evento.findUnique({
                where: { id: contratacionData.idEvento },
                select: { fecha: true },
            });

            if (evento) {
                const diaEvento = evento.fecha.toISOString().slice(0, 10);
                const inicioDia = new Date(`${diaEvento}T00:00:00.000Z`);
                const inicioDiaSiguiente = new Date(inicioDia.getTime() + 24 * 60 * 60 * 1000);
                const asignacionExistente = await transaction.contratacion.findFirst({
                    where: {
                        id_personal: contratacionData.idPersonal,
                        evento: {
                            fecha: {
                                gte: inicioDia,
                                lt: inicioDiaSiguiente,
                            },
                        },
                    },
                    select: { id: true },
                });

                if (asignacionExistente) {
                    throw new PersonalYaAsignadoEseDiaError();
                }
            }

            return transaction.contratacion.create({
                data: {
                    fecha: contratacionData.fechaContratacion,
                    salario: contratacionData.salario,
                    personal: {
                        connect: { id: contratacionData.idPersonal },
                    },
                    evento: {
                        connect: { id: contratacionData.idEvento },
                    },
                },
            });
        }, { isolationLevel: "Serializable" });
    } catch (error) {
        if (error.code === "P2034") {
            throw new PersonalYaAsignadoEseDiaError();
        }
        throw error;
    }
}

export const getContratacionById = async (id) => {
    return await prisma.contratacion.findUnique({
        where: { id: parseInt(id) },
        include: {
            personal: true,
            evento: true
        }
    });
}

export const updateContratacion = async (id, contratacionData) => {
  return await prisma.contratacion.update({
    where: { id: parseInt(id) },
    data: contratacionData,
  });
}

export const deleteContratacion = async (id) => {
  return await prisma.contratacion.delete({
    where: { id: parseInt(id) },
  });
}