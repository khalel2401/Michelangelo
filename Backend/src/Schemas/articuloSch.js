import { z } from 'zod';

export const articuloSchema = z.object({
    id: z.number().int().positive().optional(),//hacer migracion en el prisma.
    nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
    cantidad: z.number().int().positive('La cantidad debe ser mayor a 0'),
    enUso: z.number().int().nonnegative('La cantidad en uso no puede ser negativa'),
    precio: z.number().nonnegative('El precio no puede ser negativo'),
    imagen: z.httpUrl(),
}).refine(
  ({ enUso, cantidad }) => enUso <= cantidad,
  {
    error: 'La cantidad en uso no puede ser mayor que la cantidad total',
    path: ['enUso'],
  }
);

export const updateArticuloSchema = articuloSchema;