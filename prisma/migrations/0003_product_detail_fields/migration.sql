-- CreateEnum
CREATE TYPE "IndoorOutdoor" AS ENUM ('INDOOR', 'OUTDOOR', 'BOTH');

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "care_instructions" TEXT,
ADD COLUMN     "drainage_hole" BOOLEAN,
ADD COLUMN     "finish" TEXT,
ADD COLUMN     "height_cm" DECIMAL(65,30),
ADD COLUMN     "indoor_outdoor" "IndoorOutdoor",
ADD COLUMN     "material" TEXT,
ADD COLUMN     "opening_diameter_cm" DECIMAL(65,30),
ADD COLUMN     "width_cm" DECIMAL(65,30);

