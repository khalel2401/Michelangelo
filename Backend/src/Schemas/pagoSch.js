import { z } from "zod";

const idSchema = z.coerce.number().int().positive();

export const pagoSchema = z.object({
  cotizacionId: idSchema,
  tarjetaId: idSchema,
  monto: z.coerce.number().int().positive().optional(),
});

export const pagoCotizacionParamsSchema = z.object({
  id: idSchema,
});

export const pagoCotizacionBodySchema = z.object({
  tarjetaId: idSchema,
  monto: z.coerce.number().int().positive().optional(),
});
