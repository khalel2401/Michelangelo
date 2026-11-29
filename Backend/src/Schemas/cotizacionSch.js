import { z } from "zod";

export const cotizacionSchema = z.object({
  localId: z.number().int().positive().optional(),
  cantidadPersonas: z.number().int().positive(),
  fecha: z.string().datetime(),
  valorTotal: z.number(),
  abono: z.number(),
  estado: z.enum(["pendiente", "pagada", "lista"]).optional().default("pendiente"),
});

export const updateCotizacionSchema = cotizacionSchema.partial();