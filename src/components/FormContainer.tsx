import prisma from "@/lib/prisma";
import FormModel from "./FormModel";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";

export type FormContainerProps = {
    table:
    | "User"
    | "Personnel"
    | "Technicien"
    | "Directeur"
    | "Etablissement"
    | "Bureau"
    | "Responsable"
    | "Equipement"
    | "Rapport"
    | "Reclamation"
    | "Intervention";
  type: "create" | "update" | "delete";
  data?: any;
  id?: string;
};

const FormContainer = async ({ table, type, data, id }: FormContainerProps) => {
  let relatedData ={};

  const { role, currentUserId } = await getUserInfo();
   const user = await currentUser();

   if (type !== "delete") {
    switch (table) {
      case "Bureau":
        const bureauEtablissement = await prisma.etablissement.findMany({
          select: { idE: true, Nom: true },
        });
        relatedData = { etablissements: bureauEtablissement };
        break;
        case "Directeur":
        const directeurEtablissement = await prisma.etablissement.findMany({
          select: { idE: true, Nom: true },
        });
        const directeurBureau = await prisma.bureau.findMany({
          select: { idB: true, numero: true , idE : true},
          });
        relatedData = { etablissements: directeurEtablissement , bureaux : directeurBureau };
        break;
        case "Responsable":
          if (!user) throw new Error("User not authenticated");
          
          const userEtab1 = await prisma.user.findUnique({
            where: { id: user.id },
            select: { 
              idE: true, // Get the user's établissement ID
              etablissement: {
                select: {
                  idE: true
                }
              }
            }
          });
          if (!userEtab1?.idE) {
            throw new Error("User is not assigned to an établissement");
          }

        const idERe = userEtab1.etablissement.idE;

        const responsableBureau = await prisma.bureau.findMany({
          where : {
            idE : idERe,
          }
        })

        relatedData = {  bureaux : responsableBureau , etablissement : idERe };
        break;
        break;
        case "Personnel":
          if (!user) throw new Error("User not authenticated");
          
          const userEtab2 = await prisma.user.findUnique({
            where: { id: user.id },
            select: { 
              idE: true, // Get the user's établissement ID
              etablissement: {
                select: {
                  idE: true
                }
              }
            }
          });
          if (!userEtab2?.idE) {
            throw new Error("User is not assigned to an établissement");
          }

        const idERe2 = userEtab2.etablissement.idE;

        const personnelBureau = await prisma.bureau.findMany({
          where : {
            idE : idERe2,
          }
        })

        relatedData = {  bureaux : personnelBureau , etablissement : idERe2 };
        break;
        case "Technicien":
          if (!user) throw new Error("User not authenticated");
          
          const userEtab = await prisma.user.findUnique({
            where: { id: user.id },
            select: { 
              idE: true, // Get the user's établissement ID
              etablissement: {
                select: {
                  idE: true
                }
              }
            }
          });
          if (!userEtab?.idE) {
            throw new Error("User is not assigned to an établissement");
          }

        const idER = userEtab.etablissement.idE;

        const technicienBureau = await prisma.bureau.findMany({
          where : {
            idE : idER,
          }
        })

        relatedData = {  bureaux : technicienBureau , etablissement : idER };
        break;

        case "Reclamation":
          if (!user) throw new Error("User not authenticated");
          
          // 1. Get user with personnel relation 
          const userWithPersonnel = await prisma.user.findUnique({
            where: { id: user.id },

            select: {
              idE : true, 
              personnel: true, }
          });
        
          if (!userWithPersonnel?.personnel) {
            throw new Error("No personnel record for this user");
          }
          
          // 2. Get equipment for this personnel
          const equipment = await prisma.equipement.findMany({
            where: { idP: userWithPersonnel.personnel.id },
            select: { 
              idEq: true, 
              type: true,
              idB: true, // Add this
              bureau: {
                select: {
                  idE: true,
                  numero: true, 
                  etablissement: {
                    select: {
                      Nom: true,
                    }
                  }
                }
              }
            }
          });
          //get responsable from the same etablissement for notification sending
          const transformedEquipment = equipment.map(equip => ({
            idEq: equip.idEq,
            type: equip.type,
            idB: equip.idB, // Add this
            numero: equip.bureau.numero,
            Nom: equip.bureau.etablissement.Nom
          }));

          const currentUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { 
              idE: true, // Get the user's établissement ID
              etablissement: {
                select: {
                  idE: true
                }
              }
            }
          });
          
          if (!currentUser?.idE) {
            throw new Error("Current user has no establishment assigned");
          }
          
          // 2. Get all responsables with their establishment IDs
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
          
          // 3. Find responsable with matching idE
          const resEtab = responsables.find(resp => 
            resp.user.idE === currentUser.idE
          );
          
          relatedData = {
            equipements: transformedEquipment,
            personnel: userWithPersonnel,
            responsable: resEtab || null // Fallback to null if none found
          };
          break;
          
          case "Rapport":
            if (!user) throw new Error("User not authenticated");
            
            // 1. Get the technician ID for the logged-in user
            const technician = await prisma.technicien.findUnique({
              where: { userId: user.id },
              select: { id: true }
            });
          
            if (!technician) {
              throw new Error("No technician record found for this user");
            }
            
            // 2. Fetch interventions assigned to this technician
            const rapportIntervention = await prisma.intervention.findMany({
              where: {
                idTechnicien: technician.id,
                etat : "Resolu" // Use the technician's ID (not userId)
              },
              select: { 
                idInterv: true, 
                Titre: true 
              },
              orderBy: {
                dateInt: 'desc' // Optional: sort by intervention date
              }
            });
          
            relatedData = { interventions: rapportIntervention };
            break;

        case "Intervention":
          
          if (!user) throw new Error("User not authenticated");
          
          const userWithEtab = await prisma.user.findUnique({
            where: { id: user.id },
            select: { 
              idE: true, // Get the user's établissement ID
              etablissement: {
                select: {
                  idE: true
                }
              }
            }
          });
          if (!userWithEtab?.idE) {
            throw new Error("User is not assigned to an établissement");
          }

        const idE = userWithEtab.etablissement.idE;
        const interventionReclamation = await prisma.reclamation.findMany({
          where: {
            equipement: {
              bureau: {
                idE: idE
              }
            },
            etat : "En_cours",

          },
          include: {
            equipement: {
              select: {
                idEq: true,
                type: true,
                bureau: {
                  select: {
                    idE: true,
                  }
                }
              }
            },
            interventions: {
              select: {
                idInterv: true
              }
            }
          }
        });
        const interventionTechnicien = await prisma.technicien.findMany({
          where:{
            user :{
              idE :  userWithEtab.idE
              
            }
          },
          select: { 
            id: true,
            specialite : true,
            user: {  // Include the related user data
              select: {
                id: true,
                nom: true, 
                 }
            } },
        });
        const formattedTechniciens = interventionTechnicien.map(tech => ({
          id: tech.id,  // Technicien ID
          userId: tech.user.id,  // User ID
          nom: tech.user.nom,
          specialite: tech.specialite,  // Technicien's speciality
        }));
        relatedData = { reclamations: interventionReclamation , techniciens : formattedTechniciens };
        break;
      default:
        relatedData = { }; // Ensure it's always defined
        break;
    }
  }
  console.log('Passing relatedData:', relatedData); // Debug what's being passed

  return (
    <div className="">
      <FormModel
        table={table}
        type={type}
        data={data}
        id={id}
        relatedData={relatedData as any}
      />
    </div>
  );
};

export default FormContainer;