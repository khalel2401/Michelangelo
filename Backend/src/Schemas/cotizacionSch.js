import { z } from "zod";

export const cotizacionSchema = z.object({
  localId: z.number().int().positive().optional(),
  cantidadPersonas: z.number().int().positive(),
  valorTotal: z.number(),
  abono: z.number(),
  estado: z.enum(["pendiente", "pagada", "cancelada"]).optional().default("pendiente"),
});

export const updateCotizacionSchema = cotizacionSchema.partial();