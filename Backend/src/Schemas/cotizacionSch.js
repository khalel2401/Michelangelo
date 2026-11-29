import { z } from "zod";

export const cotizacionSchema = z.object({
  localId: z.number().int().positive().optional(),
  vehiculoId: z.number().int().positive().nullable().optional(),
  cantidadPersonas: z.number().int().positive(),
  fecha: z.string().datetime(),
  valorTotal: z.number(),
  abono: z.number(),
  estado: z.enum(["pendiente", "pagada", "lista"]).optional().default("pendiente"),
});

export const updateCotizacionSchema = cotizacionSchema.partial().extend({
  estado: z.enum(["pendiente", "pagada", "lista", "rechazado"]).optional(),
  observacion: z.string().trim().min(1).max(500).optional(),
}).superRefine((cotizacion, context) => {
  if (cotizacion.estado === "rechazado" && !cotizacion.observacion) {
    context.addIssue({
      code: "custom",
      path: ["observacion"],
      message: "La observación es obligatoria al rechazar una cotización.",
    });
  }

  if (cotizacion.observacion !== undefined && cotizacion.estado !== "rechazado") {
    context.addIssue({
      code: "custom",
      path: ["observacion"],
      message: "La observación solo se puede enviar al rechazar una cotización.",
    });
  }
});