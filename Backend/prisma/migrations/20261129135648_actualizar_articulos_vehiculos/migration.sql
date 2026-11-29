/*
  Warnings:

  - Added the required column `imagen` to the `articulos` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `enUso` on the `articulos` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `imagen` to the `vehiculos` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "articulos" ADD COLUMN     "imagen" VARCHAR(2048) NOT NULL,
DROP COLUMN "enUso",
ADD COLUMN     "enUso" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "vehiculos" ADD COLUMN     "imagen" VARCHAR(2048) NOT NULL;
