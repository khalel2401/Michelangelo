ALTER TABLE "cotizaciones" ADD COLUMN "vehiculoId" INTEGER;

ALTER TABLE "cotizaciones"
ADD CONSTRAINT "cotizaciones_vehiculoId_fkey"
FOREIGN KEY ("vehiculoId") REFERENCES "vehiculos"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
