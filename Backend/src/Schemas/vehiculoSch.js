import { z } from 'zod';

export const vehiculoSchema = z.object({
    id: z.number().int().positive().optional(),
    marca: z.string().min(2, 'La marca debe tener al menos 2 caracteres').max(100),
    modelo: z.string().min(2, 'El modelo debe tener al menos 2 caracteres').max(100),
    patente: z.string().min(2, 'La patente debe tener al menos 2 caracteres').max(100),
    disponible: z.boolean().optional().default(true),
    precio: z.number().int().nonnegative().optional().default(0),
    imagen: z.httpUrl().max(2048),
});

export const updateVehiculoSchema = vehiculoSchema;