/*
  Warnings:

  - Added the required column `imagen` to the `locales` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "locales" ADD COLUMN     "imagen" VARCHAR(2048) NOT NULL;
