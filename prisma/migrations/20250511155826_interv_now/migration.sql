-- CreateEnum
CREATE TYPE "specialitéTech" AS ENUM ('Reseaux_et_telecommunications', 'Support_et_assistance_informatique', 'Systemes_et_serveurs', 'Securite_informatique');

-- CreateEnum
CREATE TYPE "serviceResponsable" AS ENUM ('Ressources_Humaines', 'Juridique_et_Conformite', 'Comptabilite', 'Support_et_Maintenance_IT', 'Securite_Informatique');

-- CreateEnum
CREATE TYPE "fonctionPersonnel" AS ENUM ('Assistant_Administratif', 'Comptable', 'Controleur_de_Gestion', 'Developpeur', 'Responsable_de_Production', 'Charge_de_Clientele', 'Responsable_Qualite');

-- CreateEnum
CREATE TYPE "typeEquipement" AS ENUM ('Ordinateur_de_bureau', 'Ordinateur_portable', 'Ecran_Moniteur', 'Imprimante', 'Souris_et_Clavier', 'Photocopieur', 'Casque_audio_et_microphone', 'Webcam', 'Telephone_fixe', 'Routeur_WiFi', 'Switch_reseau', 'Cable_ethernet', 'Video_projecteur', 'Onduleur');

-- CreateEnum
CREATE TYPE "modèleEquipement" AS ENUM ('HP', 'Dell', 'Lenovo', 'Acer', 'Asus', 'Epson', 'Canon', 'Fujitsu', 'Apple');

-- CreateEnum
CREATE TYPE "typeBureaux" AS ENUM ('Seul', 'Binome');

-- CreateEnum
CREATE TYPE "region" AS ENUM ('Kef', 'Tabarka', 'Jendouba', 'Siliana', 'Beja', 'Medjez_El_Bab');

-- CreateEnum
CREATE TYPE "etatRéclamation" AS ENUM ('En_cours', 'Resolu', 'En_attente', 'Rejeter');

-- CreateEnum
CREATE TYPE "typeReclamation" AS ENUM ('Materiel_informatique', 'Logiciels_et_applications', 'Reseau_et_connectivite', 'Securite_informatique', 'Problemes_de_serveurs_ou_de_stockage', 'Infrastructure_et_batiment', 'Fournitures_de_bureau', 'Problemes_electriques_non_lies_a_IT', 'Problemes_de_maintenance_generale');

-- CreateEnum
CREATE TYPE "etatIntervention" AS ENUM ('En_cours', 'Resolu', 'En_attente', 'Rejeter');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mot_de_passe" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "idE" TEXT NOT NULL,
    "idB" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Technicien" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "specialite" "specialitéTech" NOT NULL,

    CONSTRAINT "Technicien_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Responsable" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "service" "serviceResponsable" NOT NULL,

    CONSTRAINT "Responsable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Personnel" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fonction" "fonctionPersonnel" NOT NULL,

    CONSTRAINT "Personnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Directeur" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Directeur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Etablissement" (
    "idE" TEXT NOT NULL,
    "Nom" TEXT NOT NULL,
    "Adresse" TEXT NOT NULL,
    "Email" TEXT NOT NULL,
    "Image" TEXT,
    "Region" "region" NOT NULL,
    "Description" TEXT NOT NULL,

    CONSTRAINT "Etablissement_pkey" PRIMARY KEY ("idE")
);

-- CreateTable
CREATE TABLE "Bureau" (
    "idB" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "type" "typeBureaux" NOT NULL,
    "idE" TEXT NOT NULL,

    CONSTRAINT "Bureau_pkey" PRIMARY KEY ("idB")
);

-- CreateTable
CREATE TABLE "Equipement" (
    "idEq" TEXT NOT NULL,
    "numero_serie" INTEGER NOT NULL,
    "modele" "modèleEquipement" NOT NULL,
    "type" "typeEquipement" NOT NULL,
    "idB" TEXT NOT NULL,
    "idP" TEXT NOT NULL,

    CONSTRAINT "Equipement_pkey" PRIMARY KEY ("idEq")
);

-- CreateTable
CREATE TABLE "Reclamation" (
    "idRec" TEXT NOT NULL,
    "Titre" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "Type" "typeReclamation" NOT NULL,
    "DateR" TIMESTAMP(3) NOT NULL,
    "etat" "etatRéclamation" NOT NULL,
    "idEq" TEXT NOT NULL,
    "idPersonnel" TEXT NOT NULL,

    CONSTRAINT "Reclamation_pkey" PRIMARY KEY ("idRec")
);

-- CreateTable
CREATE TABLE "Intervention" (
    "idInterv" TEXT NOT NULL,
    "Titre" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "etat" "etatIntervention" NOT NULL,
    "dateInt" TIMESTAMP(3) NOT NULL,
    "idTechnicien" TEXT NOT NULL,
    "idRec" TEXT NOT NULL,
    "idE" TEXT NOT NULL,

    CONSTRAINT "Intervention_pkey" PRIMARY KEY ("idInterv")
);

-- CreateTable
CREATE TABLE "Rapport" (
    "idRap" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "Titre" TEXT NOT NULL,
    "idInterv" TEXT NOT NULL,
    "idTechnicien" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "idE" TEXT NOT NULL,

    CONSTRAINT "Rapport_pkey" PRIMARY KEY ("idRap")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Technicien_userId_key" ON "Technicien"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Responsable_userId_key" ON "Responsable"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Personnel_userId_key" ON "Personnel"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Directeur_userId_key" ON "Directeur"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Equipement_numero_serie_key" ON "Equipement"("numero_serie");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_idE_fkey" FOREIGN KEY ("idE") REFERENCES "Etablissement"("idE") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_idB_fkey" FOREIGN KEY ("idB") REFERENCES "Bureau"("idB") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Technicien" ADD CONSTRAINT "Technicien_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Responsable" ADD CONSTRAINT "Responsable_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Personnel" ADD CONSTRAINT "Personnel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Directeur" ADD CONSTRAINT "Directeur_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bureau" ADD CONSTRAINT "Bureau_idE_fkey" FOREIGN KEY ("idE") REFERENCES "Etablissement"("idE") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipement" ADD CONSTRAINT "Equipement_idB_fkey" FOREIGN KEY ("idB") REFERENCES "Bureau"("idB") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipement" ADD CONSTRAINT "Equipement_idP_fkey" FOREIGN KEY ("idP") REFERENCES "Personnel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reclamation" ADD CONSTRAINT "Reclamation_idEq_fkey" FOREIGN KEY ("idEq") REFERENCES "Equipement"("idEq") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reclamation" ADD CONSTRAINT "Reclamation_idPersonnel_fkey" FOREIGN KEY ("idPersonnel") REFERENCES "Personnel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Intervention" ADD CONSTRAINT "Intervention_idE_fkey" FOREIGN KEY ("idE") REFERENCES "Etablissement"("idE") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Intervention" ADD CONSTRAINT "Intervention_idTechnicien_fkey" FOREIGN KEY ("idTechnicien") REFERENCES "Technicien"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Intervention" ADD CONSTRAINT "Intervention_idRec_fkey" FOREIGN KEY ("idRec") REFERENCES "Reclamation"("idRec") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rapport" ADD CONSTRAINT "Rapport_idInterv_fkey" FOREIGN KEY ("idInterv") REFERENCES "Intervention"("idInterv") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rapport" ADD CONSTRAINT "Rapport_idTechnicien_fkey" FOREIGN KEY ("idTechnicien") REFERENCES "Technicien"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rapport" ADD CONSTRAINT "Rapport_idE_fkey" FOREIGN KEY ("idE") REFERENCES "Etablissement"("idE") ON DELETE RESTRICT ON UPDATE CASCADE;
