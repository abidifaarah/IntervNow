import { v4 as uuidv4 } from 'uuid';


import { etatIntervention, etatRéclamation, fonctionPersonnel, modèleEquipement, PrismaClient, region, serviceResponsable, specialitéTech, typeEquipement, typeReclamation } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {

  // Create 5 etablissements
  for (let i = 1 ; i <= 5; i++) {
    await prisma.etablissement.create({
      data: {
        idE: uuidv4(),
        Nom: `Etablissement ${i }`,
        Adresse: `Address ${i }`,
        Email: `etablissement${i }@example.com`,
        Region : ["Kef", "Tabarka", "Jendouba", "Siliana", "Beja","Medjez_El_Bab"][i - 1] as region,
        Description: `Description of Etablissement ${i }`,
      },
    });
  }
 
    const etab = await prisma.etablissement.findMany({
        select: { idE: true }, // Retrieve only the IDs
      });
    

  // Create 5 bureaux (linked to etablissements)
  for (let i = 1; i <= 10; i++) {
    const isEven = i % 2 === 0;
    await prisma.bureau.create({
      data: {
        idB: uuidv4(),
        numero: i,
        type: isEven? "Seul" : "Binome",
        idE: etab[i % etab.length].idE,
      },
    });
  }
  const bureau = await prisma.bureau.findMany({
    select: { idB: true }, // Retrieve only the IDs
  });
  // Create 20 users (linked to etablissements and bureaux)
  for (let i = 1; i <= 20; i++) {
    const role = i === 1 ? "Admin" :
                 i <= 5 ? "Technicien" : 
                 i <= 10 ? "Responsable" : 
                 i <= 15 ? "Personnel" : "Directeur";
   
    const user = await prisma.user.create({
      data: {
        id: uuidv4(),
        nom: `User ${i}`,
        email: `user${i}-@example.com`,
        mot_de_passe: `password${i}`,
        role: role,
        idE:  etab[i % etab.length].idE,
        idB:  bureau[i % bureau.length].idB,
      },
    });

  // Create 5 techniciens
  if (role === "Technicien") {
    await prisma.technicien.create({
      data: {
        id: uuidv4(),
        user: { connect: { id: user.id } },
        specialite: ["Reseaux_et_telecommunications", "Support_et_assistance_informatique", "Systemes_et_serveurs", "Securite_informatique"][i % 4] as specialitéTech,
    },
  });
} else if (role === "Personnel") {
    await prisma.personnel.create({
      data: {
        id: uuidv4(),
        user: { connect: { id: user.id } },
        fonction:["Assistant_Administratif", "Comptable", "Controleur_de_Gestion", "Developpeur", "Responsable_de_Production", "Charge_de_Clientele", "Responsable_Qualite"][i % 7] as fonctionPersonnel,
      },
    });
  } else if (role === "Responsable") {
    await prisma.responsable.create({
      data: {

        id: uuidv4(),
        user: { connect: { id: user.id } },
        service: ["Ressources_Humaines", "Juridique_et_Conformite", "Comptabilite", "Support_et_Maintenance_IT", "Securite_Informatique"][i % 5] as serviceResponsable,
      },
    });
  }else if (role === "Directeur") {
    await prisma.directeur.create({
      data: {
        id: uuidv4(),
        user: { connect: { id: user.id } },
          },
        });
      }
  }


  // Create  equipements
  for (let i = 1; i <= 30; i++) {
    const personnel = await prisma.personnel.findMany({
      select: { id: true }, // Retrieve only the IDs
    });
    await prisma.equipement.create({
      data: {
        idEq: uuidv4(),
        numero_serie: 1000 + i,
        modele: ["HP", "Dell", "Lenovo", "Acer", "Asus"][i % 5] as modèleEquipement,
        type: ["Ordinateur_de_bureau", "Ordinateur_portable", "Imprimante", "Photocopieur", "Routeur_WiFi"][i % 5] as typeEquipement,
        idB: bureau[i % bureau.length].idB,
        idP: personnel[i % personnel.length].id,
      },
    });
  }


  // Create reclamations
  for (let i = 1; i <= 15; i++) {
    const personnel = await prisma.personnel.findMany({
        select: { id: true
         }, // Retrieve only the IDs
      });
      const equipement = await prisma.equipement.findMany({
        select: { idEq: true }, // Retrieve only the IDs
      });
      await prisma.reclamation.create({
        data: {  
        idRec: uuidv4(),
        Titre: `Reclamation ${i   }`,
        description: `Description of Reclamation ${i   }`,
        Type: ["Materiel_informatique", "Logiciels_et_applications", "Reseau_et_connectivite"][i % 3] as typeReclamation,
        DateR: new Date(),
        etat: ["En_cours", "Resolu", "En_attente"][i % 3] as etatRéclamation,
        idEq: equipement[i % equipement.length].idEq,
        idPersonnel: personnel[i % personnel.length].id, // Assuming Personnel users start from id 11
      },
    });
  }

  const technicien = await prisma.technicien.findMany({
    select: { id: true }, // Retrieve only the IDs
  });
  // Create interventions
  for (let i = 1; i <= 10; i++) {
    const rec = await prisma.reclamation.findMany({
        select: { idRec: true }, // Retrieve only the IDs
      });
      const etab = await prisma.etablissement.findMany({
        select: { idE: true }, // Retrieve only the IDs
      });
    await prisma.intervention.create({
      data: {
        idInterv: uuidv4(),
        Titre: `Intervention ${i  }`,
        description: `Description of Intervention ${i  }`,
        etat: ["En_cours", "Resolu", "En_attente"][i % 3] as etatIntervention,
        dateInt: new Date(),
        idTechnicien: technicien[i % technicien.length].id,  // Assuming Technicien users start from id 1
        idRec:rec[i % rec.length].idRec,
        idE: etab[i % etab.length].idE,
      },
    });
  }


  // Create 5 rapports
  for (let i = 1; i <= 5; i++) {
    const Interv = await prisma.intervention.findMany({
        select: { idInterv: true }, // Retrieve only the IDs
      });
      const etab = await prisma.etablissement.findMany({
        select: { idE: true }, // Retrieve only the IDs
      });
    await prisma.rapport.create({
      data: {
        idRap: uuidv4(),
        Titre: `Rapport ${i   }`,
        date: new Date(),
        idInterv: Interv[i%Interv.length].idInterv,
        idTechnicien: technicien[i % technicien.length].id,
        idE: etab[i % etab.length].idE,
        fileUrl:  `https://example.com/reports/report-${i}.pdf` ,
        fileName:  `report-${i}.pdf`,
      },
    });
  }


  console.log('Seeding completed successfully!');
}

main()
.then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });