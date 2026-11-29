/*
  Warnings:

  - You are about to drop the column `fecha` on the `eventos` table. All the data in the column will be lost.
  - Added the required column `fecha` to the `cotizaciones` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "cotizaciones" ADD COLUMN     "fecha" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "eventos" DROP COLUMN "fecha";
