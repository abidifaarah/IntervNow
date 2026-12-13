import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding minimal database...');

  // 1. Create the Root Etablissement (Required for everything else)
  const etab = await prisma.etablissement.create({
    data: {
      Nom: 'Etablissement Principal',
      Adresse: 'Avenue Habib Bourguiba, Tunis',
      Email: 'contact@etab.com',
      Region: 'Kef',
      Description: 'Siège principal',
    },
  });

  // 2. Create 1 Bureau (Seul)
  const bureau = await prisma.bureau.create({
    data: {
      numero: 101,
      type: 'Binome',
      idE: etab.idE,
    },
  });
  const bureau2 = await prisma.bureau.create({
    data: {
      numero: 102,
      type: 'Binome',
      idE: etab.idE,
    },
  });

  // 3. Create the Admin User
  const admin = await prisma.user.create({
    data: {
      nom: 'Admin Principal',
      email: 'admin2@intervnow.com',
      mot_de_passe: 'password123',
      role: 'admin',
      idE: etab.idE,
      idB: bureau.idB,
    },
  });

  // 4. Create the Directeur User
  const dirUser = await prisma.user.create({
    data: {
      nom: 'Directeur Principal',
      email: 'directeur3@intervnow.com',
      mot_de_passe: 'password123',
      role: 'directeur',
      idE: etab.idE,
      idB: bureau.idB,
    },
  });

  // 5. Link the Directeur to the Directeur model
  const directeur = await prisma.directeur.create({
    data: {
      userId: dirUser.id,
    },
  });

  console.log('✅ Minimal seed successful!');
  console.log('-------------------------------------------');
  console.log('👑 ADMIN LOGIN: admin@intervnow.com');
  console.log('👔 DIRECTEUR LOGIN: directeur@intervnow.com');
  console.log('🔑 PASSWORD: password123 (if prompted)');
  console.log('-------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });