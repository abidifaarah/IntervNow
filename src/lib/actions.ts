"use server";
import { directeurSchema, equipementSchema, interventionSchema, personnelSchema, rapportSchema, reclamationSchema, responsableSchema, technicienSchema } from '@/lib/formValidationSchemas';
import { bureauSchema, etablissementSchema, EtablissementSchema } from "./formValidationSchemas";
import prisma from "./prisma";
import { z } from "zod";
import { etatIntervention, Prisma } from "@prisma/client";
import { clerkClient, currentUser } from '@clerk/nextjs/server';
import { sendCredentialsEmail } from './email';
import {Knock} from "@knocklabs/node";
import cloudinary from '@/lib/cloudinary';

const knock = new Knock({
  apiKey: process.env.KNOCK_API_SECRET!,
  // Add other options if needed
});
type State = {
  success: boolean;
  error: string | null;
};



// src/lib/actions.ts

export const createEtablissement = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const imageFile = formData.get('Image') as File | null;
    
    // Create a copy without the Image field for initial validation
    const formDataWithoutImage = new FormData();
    formData.forEach((value, key) => {
      if (key !== 'Image') formDataWithoutImage.append(key, value);
    });

    // Initial validation without the image
    const rawData = Object.fromEntries(formDataWithoutImage.entries());
    const initialValidation = etablissementSchema.omit({ Image: true }).parse(rawData);

    let imageUrl = null;
    
    // Handle image upload if present
    if (imageFile && imageFile.size > 0) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'etablissements' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });
      
      imageUrl = result.secure_url;
    }

    // Final validation with the image URL
    const finalData = {
      ...initialValidation,
      Image: imageUrl
    };
    const data = etablissementSchema.parse(finalData);

    await prisma.etablissement.create({
      data: {
        Nom: data.Nom,
        Adresse: data.Adresse,
        Email: data.Email,
        Region: data.Region,
        Description: data.Description,
        Image: data.Image, // This will be string | null
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error(err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : "Échec de la création de l'établissement" 
    };
  }
};

export const updateEtablissement = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const imageFile = formData.get('Image') as File | null;
    
    // Create a copy without the Image field for initial validation
    const formDataWithoutImage = new FormData();
    formData.forEach((value, key) => {
      if (key !== 'Image') formDataWithoutImage.append(key, value);
    });
    const rawData = Object.fromEntries(formData.entries());
    const initialValidation = etablissementSchema.omit({ Image: true }).parse(rawData);

    let imageUrl = null;

    if (imageFile && imageFile.size > 0) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'etablissements' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });
      
      imageUrl = result.secure_url;
    }

    // Final validation with the image URL
    const finalData = {
      ...initialValidation,
      Image: imageUrl
    };
    const data = etablissementSchema.parse(finalData);

    
    // Handle new image upload if present
   

    await prisma.etablissement.update({
      where: { idE: data.idE },
      data: {
        Nom: data.Nom,
        Adresse: data.Adresse,
        Email: data.Email,
        Region: data.Region as ("Kef" | "Tabarka" | "Jendouba" | "Siliana" | "Beja" | "Medjez_El_Bab"),
        Description: data.Description,
        Image: data.Image, // Update the image URL
      },
    });

    //revalidatePath("/dashboard/list/etablissements");
    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de mise à jour :", err);
    
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') {
        return { success: false, error: "Établissement non trouvé" };
      }
    }
    
    return {
      success: false,
      error: err instanceof Error ? err.message : "Échec de la mise à jour"
    };
  }
};

export const deleteEtablissement = async (
  prevState: any,
  formData: FormData
) => {
  const id = formData.get("id");
  
  if (!id || typeof id !== "string") {
    return { success: false, error: "ID manquant ou invalide" };
  }

  try {
    await prisma.etablissement.delete({
      where: { 
        idE: id // Using string directly
      },
    });

    //revalidatePath("/dashboard/list/etablissements");
    return { success: true, error: null };
  } catch (err) {
    console.error(" Erreur de suppression :", err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : "Échec de la suppression de l'établissement" 
    };
  }
};


export const createBureau = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
  

    const user = await currentUser();
    if (!user) {
      throw new Error("Utilisateur non authentifié");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE: true,
        responsable: {
          select: {
            id: true
          }
        }
      }
    });
   
    if (!userWithEtab) {
      throw new Error("Utilisateur non authentifié");
    }

    if (!userWithEtab.idE) {
      throw new Error("L'utilisateur n'est pas affecté à un établissement");
    }
    const rawData = Object.fromEntries(formData.entries());
    
    // Validate data
    console.log("Données du formulaire reçues:", rawData);
    if (!rawData.numero) {
      throw new Error("Le champ 'numéro' est manquant dans le formulaire");
    }

    const numero = Number(rawData.numero);
    if (isNaN(numero)) {
      throw new Error("Le numéro doit être un nombre valide");
    }
    
    const data = bureauSchema.parse({
      ...rawData,
      etablissement : userWithEtab.idE
    });
    await prisma.bureau.create({
      data: {
        numero: data.numero,
        type: data.type as "Seul" | "Binome",
        etablissement: {
          connect: { idE: data.etablissement} // Connect using single ID
        }
      },
    });

    //revalidatePath("/dashboard/list/bureaux");
    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de creation:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la création d'un bureau" 
    };
  }
};


// lib/actions.ts
export const updateBureau = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const user = await currentUser();
    if (!user) {
      throw new Error("Utilisateur non authentifié");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE: true,
        responsable: {
          select: {
            id: true
          }
        }
      }
    });
   
    if (!userWithEtab) {
      throw new Error("Utilisateur non authentifié");
    }

    if (!userWithEtab.idE) {
      throw new Error("L'utilisateur n'est pas affecté à un établissement");
    }
    const rawData = Object.fromEntries(formData.entries());
    
    // Validate data
    if (!rawData.numero) {
      throw new Error("Le champ 'numéro' est manquant dans le formulaire");
    }

    const numero = Number(rawData.numero);
    if (isNaN(numero)) {
      throw new Error("Le numéro doit être un nombre valide");
    }
    
    const data = bureauSchema.parse({
      ...rawData,
      etablissement : userWithEtab.idE,
      numero: Number(rawData.numero),
    });

    await prisma.bureau.update({
      where: { idB: data.idB }, // Required for update
      data: {
        numero: data.numero,
        type: data.type as "Seul" | "Binome",
        etablissement: { connect: { idE: data.etablissement } },
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de mise à jour:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la mise à jour du bureau" 
    };
  }
};

export const deleteBureau = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const idB = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!idB) {
      throw new Error("ID du bureau manquant");
    }

    await prisma.bureau.delete({
      where: { idB } // Now correctly passing a string
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de suppression:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la suppression du bureau" 
    };
  }
};

export const createDirecteur = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const rawData = Object.fromEntries(formData.entries());
    const data = directeurSchema.parse({
      ...rawData,
    });

    const selectedBureau = await prisma.bureau.findUnique({
      where: { idB: data.bureau },
      include: { users: true }
    });

    if (!selectedBureau) {
      throw new Error("Le bureau sélectionné n'a pas été trouvé");
    }

    // Check bureau capacity
    const currentUserCount = selectedBureau.users.length;
    const maxCapacity = selectedBureau.type === "Seul" ? 1 : 2;
    
    if (currentUserCount >= maxCapacity) {
      throw new Error(`Ce bureau de type ${selectedBureau.type} est déjà à pleine capacité`);
    }

   

     // 1. First create the user in Clerk
     const clerkUser = await(await clerkClient()).users.createUser({
      firstName: data.nom.split(' ')[0] || data.nom, // Fallback to full name
      emailAddress: [data.email],
      password: data.mot_de_passe,
      publicMetadata: {
        role: "directeur",
      },
    });

    // 2. Create the user in your database
    await prisma.user.create({
      data: {
        id: clerkUser.id, // Use Clerk's user ID
        nom: data.nom,
        email: data.email,
        role: "Directeur",
        mot_de_passe: data.mot_de_passe, // Not storing password in DB
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } }
      }
    });

    // 3. Create the Directeur record
    await prisma.directeur.create({
      data: {
        userId: clerkUser.id
      }
    });

    await sendCredentialsEmail({
      email: data.email,
      password: data.mot_de_passe,
      name: data.nom,
      role: "Directeur"
    });
  
    //revalidatePath("/dashboard/directeurs");
    return { success: true, error: null };
  }  catch (error: any) {
    console.error("Erreur de creation : ", error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: " erreur de validation"      };
    }
    return {
      success: false,
      error: error.message || "Échec de la création de directeur",
    };
  }
};


export const updateDirecteur = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
  const rawData = Object.fromEntries(formData.entries());
    const data = directeurSchema.parse({
      ...rawData,
    });

    const user = await prisma.user.update({
      where: { id : data.id }, // Required for update
      data: {
        nom: data.nom,
          email: data.email,
          role: "Directeur",
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } },
          mot_de_passe: data.mot_de_passe,
      },
    });

    await prisma.directeur.update({
      where: { userId : data.id },
      data: {
        // Add any directeur-specific fields here
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de mise à jour", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la mise à jour du directeur" 
    };
  }
};

export const deleteDirecteur = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const id = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!id) {
      throw new Error("ID du directeur manquant");
    }

    await prisma.$transaction(async (tx) => {
      // 1. First delete the Responsable record
      await tx.directeur.deleteMany({
        where: { userId: id }
      });

      // 2. Then delete the User record
      await tx.user.delete({
        where: { id }
      });

      // Optional: Add Clerk user deletion if needed
      await (await clerkClient()).users.deleteUser(id);
    });


    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de suppression:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la suppression du directeur" 
    };
  }
};



export const createResponsable = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const rawData = Object.fromEntries(formData.entries());
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE: true,
        directeur: {
          select: {
            id: true
          }
        }
      }
    });
   
    if (!userWithEtab) {
      throw new Error("User record not found");
    }

    if (!userWithEtab.idE) {
      throw new Error("User is not assigned to an establishment");
    }
    
    const data = responsableSchema.parse({
      ...rawData,
      etablissement : userWithEtab.idE
    });

    const selectedBureau = await prisma.bureau.findUnique({
      where: { idB: data.bureau },
      include: { users: true }
    });

    if (!selectedBureau) {
      throw new Error("Le bureau sélectionné n'a pas été trouvé");
    }

    // Check bureau capacity
    const currentUserCount = selectedBureau.users.length;
    const maxCapacity = selectedBureau.type === "Seul" ? 1 : 2;
    
    if (currentUserCount >= maxCapacity) {
      throw new Error(`Ce bureau de type ${selectedBureau.type} est déjà à pleine capacité`);
    }


 // 1. First create the user in Clerk
 const clerkUser = await(await clerkClient()).users.createUser({
  firstName: data.nom.split(' ')[0] || data.nom, // Fallback to full name
  emailAddress: [data.email],
  password: data.mot_de_passe,
  publicMetadata: {
    role: "responsable",
  },
});
   

   // 2. Create the user in your database
   await prisma.user.create({
    data: {
      id: clerkUser.id, // Use Clerk's user ID
      nom: data.nom,
      email: data.email,
      role: "Responsable",
      mot_de_passe: data.mot_de_passe, // Not storing password in DB
      etablissement: { connect: { idE: data.etablissement } },
      bureau: { connect: { idB: data.bureau } }
    }
  });

      await prisma.responsable.create({
        data: {
           userId : clerkUser.id,
           service : data.service,
        },
      });

      await sendCredentialsEmail({
        email: data.email,
        password: data.mot_de_passe,
        name: data.nom,
        role: "Responsable"
      });

    //revalidatePath("/dashboard/responsables");
    return { success: true, error: null };
  }  catch (error: any) {
    console.error("Erreur de creation :", error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: " erreur de validation"      };
    }
    return {
      success: false,
      error: error.message || "Échec de la création de responsable",
    };
  }
};


export const updateResponsable = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
  const rawData = Object.fromEntries(formData.entries());
    const data = responsableSchema.parse({
      ...rawData,
      telephone: Number(rawData.telephone),
    });

    const user = await prisma.user.update({
      where: { id : data.id }, // Required for update
      data: {
        nom: data.nom,
          email: data.email,
          role: "Responsable",
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } },
          mot_de_passe: data.mot_de_passe,
      },
    });

    await prisma.responsable.update({
      where: { userId : data.id },
      data: {
        service : data.service,
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de mise à jour:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la mise à jour du responsable" 
    };
  }
};

export const deleteResponsable = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const id = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!id) {
      throw new Error("ID manquant");
    }

    await prisma.$transaction(async (tx) => {
      // 1. First delete the Responsable record
      await tx.responsable.deleteMany({
        where: { userId: id }
      });

      // 2. Then delete the User record
      await tx.user.delete({
        where: { id }
      });

      await (await clerkClient()).users.deleteUser(id);

    });



    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de suppression:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la suppression du responsable" 
    };
  }
};




export const createPersonnel = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const rawData = Object.fromEntries(formData.entries());
    
    
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE: true,
        directeur: {
          select: {
            id: true
          }
        }
      }
    });
   
    if (!userWithEtab) {
      throw new Error("User record not found");
    }

    if (!userWithEtab.idE) {
      throw new Error("User is not assigned to an establishment");
    }
    
    const data = personnelSchema.parse({
      ...rawData,
      etablissement : userWithEtab.idE
    });

    const selectedBureau = await prisma.bureau.findUnique({
      where: { idB: data.bureau },
      include: { users: true }
    });

    if (!selectedBureau) {
      throw new Error("Le bureau sélectionné n'a pas été trouvé");
    }

    // Check bureau capacity
    const currentUserCount = selectedBureau.users.length;
    const maxCapacity = selectedBureau.type === "Seul" ? 1 : 2;
    
    if (currentUserCount >= maxCapacity) {
      throw new Error(`Ce bureau de type ${selectedBureau.type} est déjà à pleine capacité`);
    }


    // 5. Check if email exists in your database
    const dbEmailCheck = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (dbEmailCheck) {
      throw new Error("Email already exists in database");
    }



    const clerkUser = await(await clerkClient()).users.createUser({
      firstName: data.nom.split(' ')[0] || data.nom, // Fallback to full name
      emailAddress: [data.email],
      password: data.mot_de_passe,
      publicMetadata: {
        role: "personnel",
      },
    });
    // 4. Create User and Directeur in database
    await prisma.user.create({
      data: {
        id: clerkUser.id, // Use Clerk's user ID
        nom: data.nom,
        email: data.email,
        role: "Personnel",
        mot_de_passe: data.mot_de_passe, // Not storing password in DB
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } }
      }
    });

      await prisma.personnel.create({
        data: {
           userId : clerkUser.id,
           fonction : data.fonction,
        },
      });

      await sendCredentialsEmail({
        email: data.email,
        password: data.mot_de_passe,
        name: data.nom,
        role: "Personnel"
      });

    //revalidatePath("/dashboard/responsables");
    return { success: true, error: null };
  }  catch (error: any) {
    console.error("Erreur de creation :", error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "erreur de validation"};
    }
    return {
      success: false,
      error: error.message || "Échec de la création de Personnel",
    };
  }
};

export const updatePersonnel = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
  const rawData = Object.fromEntries(formData.entries());
    const data = personnelSchema.parse({
      ...rawData,
      telephone: Number(rawData.telephone),
    });

    const user = await prisma.user.update({
      where: { id : data.id }, // Required for update
      data: {
        nom: data.nom,
          email: data.email,
          role: "Personnel",
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } },
          mot_de_passe: data.mot_de_passe,
      },
    });

    await prisma.personnel.update({
      where: { userId : data.id },
      data: {
        fonction : data.fonction,
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de mise à jour:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la mise à jour du personnel" 
    };
  }
};

export const deletePersonnel = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const id = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!id) {
      throw new Error("ID manquant");
    }

    await prisma.$transaction(async (tx) => {
      // 1. First delete the Responsable record
      await tx.personnel.deleteMany({
        where: { userId: id }
      });

      // 2. Then delete the User record
      await tx.user.delete({
        where: { id }
      });

      await (await clerkClient()).users.deleteUser(id);

    });



    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de suppression:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la suppression du Personnel" 
    };
  }
};


export const createTechnicien = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const rawData = Object.fromEntries(formData.entries());
  
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE: true,
        directeur: {
          select: {
            id: true
          }
        }
      }
    });
   
    if (!userWithEtab) {
      throw new Error("User record not found");
    }

    if (!userWithEtab.idE) {
      throw new Error("User is not assigned to an establishment");
    }
    
    const data = technicienSchema.parse({
      ...rawData,
      etablissement : userWithEtab.idE
    });

    const selectedBureau = await prisma.bureau.findUnique({
      where: { idB: data.bureau },
      include: { users: true }
    });

    if (!selectedBureau) {
      throw new Error("Le bureau sélectionné n'a pas été trouvé");
    }

    // Check bureau capacity
    const currentUserCount = selectedBureau.users.length;
    const maxCapacity = selectedBureau.type === "Seul" ? 1 : 2;
    
    if (currentUserCount >= maxCapacity) {
      throw new Error(`Ce bureau de type ${selectedBureau.type} est déjà à pleine capacité`);
    }


     // 1. First create the user in Clerk
     const clerkUser = await(await clerkClient()).users.createUser({
      firstName: data.nom.split(' ')[0] || data.nom, // Fallback to full name
      emailAddress: [data.email],
      password: data.mot_de_passe,
      publicMetadata: {
        role: "technicien",
      },
    });

    // 2. Create the user in your database
    await prisma.user.create({
      data: {
        id: clerkUser.id, // Use Clerk's user ID
        nom: data.nom,
        email: data.email,
        role: "Technicien",
        mot_de_passe: data.mot_de_passe, // Not storing password in DB
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } }
      }
    });

      await prisma.technicien.create({
        data: {
           userId : clerkUser.id,
           specialite : data.specialite
        },
      });
     
      await sendCredentialsEmail({
        email: data.email,
        password: data.mot_de_passe,
        name: data.nom,
        role: "Technicien"
      });

    //revalidatePath("/dashboard/responsables");
    return { success: true, error: null };
  }  catch (error: any) {
    console.error("Erreur de creation :", error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error:  "erreur de validation"};
    }
    return {
      success: false,
      error: error.message || "Échec de la création de technicien",
    };
  }
};

export const updateTechnicien = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
  const rawData = Object.fromEntries(formData.entries());
    const data = technicienSchema.parse({
      ...rawData,
      telephone: Number(rawData.telephone),
    });

    const user = await prisma.user.update({
      where: { id : data.id }, // Required for update
      data: {
        nom: data.nom,
          email: data.email,
          role: "Technicien",
        etablissement: { connect: { idE: data.etablissement } },
        bureau: { connect: { idB: data.bureau } },
          mot_de_passe: data.mot_de_passe,
      },
    });

    await prisma.technicien.update({
      where: { userId : data.id },
      data: {
        specialite : data.specialite,
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de mise à jour:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la mise à jour du technicien" 
    };
  }
};

export const deleteTechnicien = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const id = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!id) {
      throw new Error("ID manquant");
    }

    await prisma.$transaction(async (tx) => {
      // 1. First delete the Responsable record
      await tx.technicien.deleteMany({
        where: { userId: id }
      });

      // 2. Then delete the User record
      await tx.user.delete({
        where: { id }
      });

      await (await clerkClient()).users.deleteUser(id);

    });



    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de suppression:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la suppression du technicien" 
    };
  }
};

export async function createReclamation( formData: FormData) {
  try {
    const rawData = Object.fromEntries(formData.entries());
    
    // Get current user from Clerk
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE : true,
        personnel: {
          select: {
            id: true
          }
        }
      }
    });

    if (!userWithEtab) {
      throw new Error("User record not found");
    }

    const data = reclamationSchema.parse({
      ...rawData, 
      //DateR: new Date(rawData.DateR as string),
      personnel: user.id,
    });

    const newReclamation = await prisma.reclamation.create({
      data: {
        Titre: data.Titre,
        description: data.description,
        Type: data.Type,
        DateR: new Date(),
        etat: data.etat,
        equipement: { connect: { idEq: data.equipement } },
        personnel: { connect: { userId: data.personnel } }, // Connect to current user
      },
    });

  const responsables = await prisma.responsable.findMany({
  select: {
    userId: true,
    id: true,
    user: {
      select: {
        idE: true
      }
    }
  }
});

// 3. Find ALL responsables with matching idE
const resEtabs = responsables.filter(resp => 
  resp.user.idE === userWithEtab.idE
);

if(resEtabs.length === 0) return;

console.log("responsables found:", resEtabs.length);

// Create recipients array with all responsable user IDs
const recipients = resEtabs.map(resp => ({ id: resp.userId }));

//revalidatePath("/dashboard/reclamations");
await knock.workflows.trigger('reclamation-created', {
  recipients: recipients, // Now includes all responsables from the establishment
  data: {
    reclamation_id: newReclamation.idRec,
    title: newReclamation.Titre,
    user_name: user.fullName
  }
});

    return { success: true, reclamationId: newReclamation.idRec,
      error: null };
  } catch (err) {
    console.error("Erreur de réclamation:", err);
    return { 
      success: false, 
      reclamationId: null,
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la réclamation du panne." 
    };
  }
};

export const updateEtatReclamation = async (
  idRec: string, 
  newEtat: string
): Promise<State> => {
  try {
    const persRec = await prisma.reclamation.findUnique({
      where : {idRec},
      select: {
        idPersonnel : true,
      }
    })

    const personnel = await prisma.personnel.findUnique({
      where : {id : persRec?.idPersonnel}, 
      select : {
        id : true,
        userId : true,
      }
    })


    if (!personnel) return;

    const updated = await prisma.reclamation.update({
      where: { idRec },
      data: { etat: newEtat }
    });
    await knock.workflows.trigger('reclamation-etat', {
      recipients: [{
        id: personnel.userId,
      }],
      data: {
        etat : updated.etat,
      }
    });
    return { success: true, error: null };
  } catch (err) {
    console.error("Update error:", err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : "Failed to update status"
    };
  }
}


export const deleteReclamation = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const idRec = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!idRec) {
      throw new Error("ID manquant");
    }

    await prisma.reclamation.delete({
      where: { idRec } // Now correctly passing a string
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de suppression:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la suppression du réclamation." 
    };
  }
};


export const createEquipement = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Get user with personnel info
    const userWithPersonnel = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idB: true,
        personnel: {
          select: {
            id: true,
            userId : true,// This should be the Personnel.id (idP in Equipement relation)
          }
        }
      }
    });

    if (!userWithPersonnel) {
      throw new Error("User record not found");
    }

    if (!userWithPersonnel.personnel) {
      throw new Error("Personnel record not found for this user");
    }

    if (!userWithPersonnel.idB) {
      throw new Error("User is not assigned to a bureau");
    }

    const rawData = Object.fromEntries(formData.entries());

    const data = equipementSchema.parse({
      ...rawData,
      bureau: userWithPersonnel.idB,
      personnel: userWithPersonnel.personnel.id // Use personnel.id (idP)
    });

    await prisma.equipement.create({
      data: {
        numero_serie: data.numero_serie,
        type: data.type,
        modele: data.modele,
        bureau: { 
          connect: { idB: data.bureau } 
        },
        personnel: {
          connect: { id: data.personnel } // Connect using personnel.id
        }
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreu d'ajout :", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la creation de l'équipement" 
    };
  }
};

export const updateEquipement = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    const rawData = Object.fromEntries(formData.entries());

    const data = equipementSchema.parse({
      ...rawData,
     
    });

    await prisma.equipement.update({
      where: { idEq: data.idEq },
      data: {
        numero_serie: data.numero_serie,
        type: data.type,
        modele: data.modele
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreu de mise à jour:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la mise à jour de l'équipement" 
    };
  }
};


export const createRapport = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Get user with personnel info
    const userWithTechnicien = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE: true,
        technicien: {
          select: {
            id: true
          }
        }
      }
    });

    if (!userWithTechnicien) {
      throw new Error("User record not found");
    }

    if (!userWithTechnicien.technicien) {
      throw new Error("Technicien record not found for this user");
    }

    const rawData = Object.fromEntries(formData.entries());
    
    if (!rawData.fileUrl || rawData.fileUrl === 'téléchargement...') {
      throw new Error("Le téléchargement de fichiers est requis");
    }

    const data = rapportSchema.parse({
      ...rawData,
      date: new Date(rawData.date as string),
      etablissement: userWithTechnicien.idE,
      technicien: userWithTechnicien.technicien.id,
    });

    await prisma.rapport.create({
      data: {
        date: data.date,
        Titre: data.Titre,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        intervention: { 
          connect: { idInterv: data.intervention } 
        },
        technicien: {
          connect: { id: data.technicien }
        },
        etablissement: {
          connect: { idE: data.etablissement }
        }
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de creation:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la creation du rapport" 
    };
  }
};

export const updateRapport = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const rawData = Object.fromEntries(formData.entries());
    const idRap = rawData.idRap as string;

    if (!idRap) {
      throw new Error("Rapport ID is required");
    }

    const data = rapportSchema.parse({
      ...rawData,
      date: new Date(rawData.date as string),
      fileUrl: rawData.fileUrl || null,
      fileName: rawData.fileName || null,
      fileSize: rawData.fileSize ? parseInt(rawData.fileSize as string) : null,
    });

    await prisma.rapport.update({
      where: { idRap },
      data: {
        date: data.date,
        Titre: data.Titre,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        intervention: data.intervention ? { 
          connect: { idInterv: data.intervention } 
        } : undefined,
        etablissement: data.etablissement ? {
          connect: { idE: data.etablissement }
        } : undefined
      },
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Update rapport error:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Failed to update rapport" 
    };
  }
};

export const createIntervention = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const rawData = Object.fromEntries(formData.entries());
    
    
    // Get current user from Clerk
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id : user.id },
      select: { 
        id: true,
        idE: true,
        responsable: {
          select: {
            id: true
          }
        }
      }
    });

    if (!userWithEtab) {
      throw new Error("User record not found");
    }

    if (!userWithEtab.idE) {
      throw new Error("User is not assigned to an establishment");
    }

    const data = interventionSchema.parse({
      ...rawData, 
      dateInt: new Date(rawData.dateInt as string),
      etablissement : userWithEtab.idE
    });

    const newIntervention = await prisma.intervention.create({
      data: {
        Titre: data.Titre,
        description: data.description,
        dateInt: data.dateInt,
        etat: data.etat,
        reclamation: { connect: { idRec: data.reclamation } },
        technicien: { connect: { userId: data.technicien } }, // Connect to current user
        etablissement: { connect: { idE: data.etablissement } }
      },
    });

    
const tech = await prisma.technicien.findUnique({
  where : {id : data.technicien},
  select : {
    user : {
      select : {
        email : true,
      }
    }
  }
})

//revalidatePath("/dashboard/reclamations");
await knock.workflows.trigger('intervention-created', {
  recipients: [{
    id: data.technicien
  }],
  data: {
    intervention_id: newIntervention.idInterv, // Use correct ID field from your schema
    title: newIntervention.Titre,
    email : tech?.user.email,
  }
});


    //revalidatePath("/dashboard/reclamations");
    return { success: true, error: null };
  } catch (err) {
    console.error("Erreur de planification:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Échec de la planification de l'intervention" 
    };
  }
};

export const updateEtatIntervention = async (
  idInterv: string, 
  newEtat: string
): Promise<State> => {
  try {

    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }
    const userWithEtab = await prisma.user.findUnique({
      where: { id: user.id },
      select: { 
        id: true,
        idE : true,
        personnel: {
          select: {
            id: true
          }
        }
      }
    });

    if (!userWithEtab) {
      throw new Error("User record not found");
    }

    const updated = await prisma.intervention.update({
      where: { idInterv },
      data: { etat: newEtat }
    });

    const responsables = await prisma.responsable.findMany({
  select: {
    userId: true,
    id: true,
    user: {
      select: {
        idE: true
      }
    }
  }
});

// 3. Find ALL responsables with matching idE
const resEtabs = responsables.filter(resp => 
  resp.user.idE === userWithEtab.idE
);

if(resEtabs.length === 0) return;

console.log("responsables found:", resEtabs.length);

// Create recipients array with all responsable user IDs
const recipients = resEtabs.map(resp => ({ id: resp.userId }));
    
    await knock.workflows.trigger('intervention-etat', {
      recipients: recipients,
      data: {
        etat : updated.etat,
      }
    });

    return { success: true, error: null };

   
  } catch (err) {
    console.error("Erreur de mise à jour:", err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : "Échec de la mise à jour de l'état"
    };
  }
};

export const deleteIntervention = async (
  prevState: State,
  formData: FormData
): Promise<State> => {
  try {
    const idInterv = formData.get("id") as string; // Explicitly get the ID as string
    
    if (!idInterv) {
      throw new Error("Missing Intervention ID");
    }

    await prisma.intervention.delete({
      where: { idInterv } // Now correctly passing a string
    });

    return { success: true, error: null };
  } catch (err) {
    console.error("Delete reclamation error:", err);
    return { 
      success: false, 
      error: err instanceof z.ZodError 
        ? err.errors.map(e => e.message).join(", ")
        : err instanceof Error 
          ? err.message
          : "Failed to delete Intervention" 
    };
  }
};

export async function checkTechnicianAvailability(
  technicianId: string,
  date: string,
  excludeInterventionId?: string
) {
  try {
    const interventionCount = await prisma.intervention.count({
      where: {
        technicien: {
          userId: technicianId
        },
        dateInt: {
          equals: new Date(date),
        },
        NOT: {
          idInterv: excludeInterventionId
        }
      }
    });

    return {
      available: interventionCount < 3,
      count: interventionCount
    };
  } catch (error) {
    console.error("Erreur de vérification de la disponibilité des techniciens:", error);
    return {
      available: false,
      count: 0
    };
  }
}