import { z } from "zod";

export const personalSchema = z.object({
    nombre: z.string().min(2, 'Ingresa al menos 2 caracteres para el nombre').max(20, 'El nombre no puede superar los 20 caracteres'),
    apellido: z.string().min(2, 'Ingresa al menos 2 caracteres para el apellido').max(20, 'El apellido no puede superar los 20 caracteres'),
    telefono: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Ingresa un teléfono válido con 2 a 15 dígitos (El prefijo "+" es opcional)'),
    calificacion: z.number().min(0, 'La calificación debe ser como mínimo 0').max(5, 'La calificación debe ser como máximo 5').optional(),
});

export const updatePersonalSchema = personalSchema.partial();