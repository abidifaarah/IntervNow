import { z } from "zod";

export const bureauSchema = z.object({
  idB: z.string().optional(),
  etablissement: z.string().min(1, "L'établissement est requis").optional(), // Changé de tableau à string
  numero: z.coerce.number().min(1, "Le numéro est requis et doit être positif"),
  type: z.enum(["Seul", "Binome"], { message: "Le type est requis" }),
});
export type BureauSchema = z.infer<typeof bureauSchema>;

export const etablissementSchema = z.object({
  idE: z.string().optional(),
  Nom: z.string().min(3, { message: "Le nom doit contenir au moins 3 caractères" }),
  Adresse: z.string().min(3, { message: "L'adresse est requise" }),
  Image: z.union([
    z.string().url().nullable(), // Pour les URLs existantes
    z.instanceof(File, { message: "Veuillez uploader une image" })
      .refine(file => file.size <= 4 * 1024 * 1024, "La taille du fichier doit être inférieure à 4MB")
      .refine(file => file.type.startsWith('image/'), "Seuls les fichiers images sont autorisés")
  ]).optional().transform(val => val === undefined ? null : val),
  Email: z.string().email({ message: "Adresse email invalide" }),
  Region: z.enum(
    ["Kef", "Tabarka", "Jendouba", "Siliana", "Beja", "Medjez_El_Bab"],
    { message: "La région est requise" }
  ),
  Description: z.string().min(3, { message: "La description est requise" }),
});

export type EtablissementSchema = z.infer<typeof etablissementSchema>;

export const directeurSchema = z.object({
  id: z.string().optional(),
  etablissement: z.string().min(1, "L'établissement est requis"), // Changé de tableau à string
  bureau: z.string().min(1, "Le bureau est requis"), // Changé de tableau à string
  mot_de_passe: z
    .string()
    .min(6, { message: "Le mot de passe doit contenir au moins 6 caractères" }),
  nom: z.string().min(3, { message: "Le nom est requis" }),
  email: z.string().email({ message: "Adresse email invalide" }),

});
export type DirecteurSchema = z.infer<typeof directeurSchema>;

export const responsableSchema = z.object({
  id: z.string().optional(),
  etablissement: z.string().min(1, "L'établissement est requis"), // Changé de tableau à string
  bureau: z.string().min(1, "Le bureau est requis"), // Changé de tableau à string
  mot_de_passe: z
    .string()
    .min(6, { message: "Le mot de passe doit contenir au moins 6 caractères" }),
  nom: z.string().min(3, { message: "Le nom est requis" }),
  email: z.string().email({ message: "Adresse email invalide" }),
 
  service: z.enum(
    [
      "Ressources_Humaines",
      "Juridique_et_Conformite",
      "Comptabilite",
      "Support_et_Maintenance_IT",
      "Securite_Informatique",
    ],
    { message: "Le service est requis" }
  ),
});
export type ResponsableSchema = z.infer<typeof responsableSchema>;

export const personnelSchema = z.object({
  id: z.string().optional(),
  etablissement: z.string().min(1, "L'établissement est requis"), // Changé de tableau à string
  bureau: z.string().min(1, "Le bureau est requis"), // Changé de tableau à string
  mot_de_passe: z
    .string()
    .min(6, { message: "Le mot de passe doit contenir au moins 6 caractères" }),
  nom: z.string().min(3, { message: "Le nom est requis" }),
  email: z.string().email({ message: "Adresse email invalide" }),
 
  fonction: z.enum(
    [
      "Assistant_Administratif",
      "Comptable",
      "Controleur_de_Gestion",
      "Developpeur",
      "Responsable_de_Production",
      "Charge_de_Clientele",
      "Responsable_Qualite",
    ],
    { message: "La fonction est requise" }
  ),
});
export type PersonnelSchema = z.infer<typeof personnelSchema>;

export const technicienSchema = z.object({
  id: z.string().optional(),
  etablissement: z.string().min(1, "L'établissement est requis"), // Changé de tableau à string
  bureau: z.string().min(1, "Le bureau est requis"), // Changé de tableau à string
  mot_de_passe: z
    .string()
    .min(6, { message: "Le mot de passe doit contenir au moins 6 caractères" }),
  nom: z.string().min(3, { message: "Le nom est requis" }),
  email: z.string().email({ message: "Adresse email invalide" }),
  
  specialite: z.enum(
    [
      "Reseaux_et_telecommunications",
      "Support_et_assistance_informatique",
      "Systemes_et_serveurs",
      "Securite_informatique",
    ],
    { message: "La spécialité est requise" }
  ),
});
export type TechnicienSchema = z.infer<typeof technicienSchema>;

export const reclamationSchema = z.object({
  idRec: z.string(),
  Titre: z.string().min(1, "Le titre est requis"), // Changé de tableau à string
  description: z.string().min(1, "La description est requis"), // Changé de tableau à string
  Type: z.enum([
    "Materiel_informatique",
    "Logiciels_et_applications",
    "Reseau_et_connectivite",
    "Securite_informatique",
    "Problemes_de_serveurs_ou_de_stockage",
    "Infrastructure_et_batiment",
    "Fournitures_de_bureau",
    "Problemes_electriques_non_lies_a_IT",
    "Problemes_de_maintenance_generale",
  ]),
  etat: z.enum(["En_cours", "Resolu", "En_attente"]),
  equipement: z.string().min(1, "L'équipement est requis"),
  personnel: z.string().optional(),
  etablissement : z.string().optional(),
});
export type ReclamationSchema = z.infer<typeof reclamationSchema>;

export const equipementSchema = z.object({
  idEq: z.string().optional(),
  bureau: z.string().optional(), 
  personnel: z.string().optional(), // Changé de tableau à string
  numero_serie: z.coerce.number().min(1, "Le numéro est requis et doit être positif"),
  modele: z.enum(
    [
      "HP",
      "Dell",
      "Lenovo",
      "Acer",
      "Asus",
      "Epson",
      "Canon",
      "Fujitsu",
      "Apple",
    ],
    { message: "Le modèle est requis" }
  ),
  type: z.enum(
    [
      "Ordinateur_de_bureau",
      "Ordinateur_portable",
      "Ecran_Moniteur",
      "Imprimante",
      "Souris_et_Clavier",
      "Photocopieur",
      "Casque_audio_et_microphone",
      "Webcam",
      "Telephone_fixe",
      "Routeur_WiFi",
      "Switch_reseau",
      "Cable_ethernet",
      "Video_projecteur",
    ],
    { message: "Le type est requis" }
  ),
});
export type EquipementSchema = z.infer<typeof equipementSchema>;

export const rapportSchema = z.object({
  idRap: z.string().optional(),
  intervention: z.string(),
  technicien: z.string(),
  etablissement: z.string(),
  date: z.coerce.date(),
  Titre: z.string().min(5, "Le titre doit contenir au moins 5 caractères"),
  fileUrl: z.string().min(1, "Le fichier est requis"),
  fileName: z.string().min(1, "Le nom du fichier est requis"),
});
export type RapportSchema = z.infer<typeof rapportSchema>;

export const interventionSchema = z.object({
  idInterv: z.string().optional(),
  Titre: z.string().min(1, "Le titre est requis"), // Changé de tableau à string
  description: z.string().min(1, "La description est requis"), // Changé de tableau à string
  etat: z.enum(["En_cours", "Resolu", "En_attente"]),
  dateInt: z.coerce.date(),
  reclamation: z.string().min(1, "La réclamation est requis"),
  technicien: z.string(),
  etablissement : z.string().optional(),
});
export type InterventionSchema = z.infer<typeof interventionSchema>;