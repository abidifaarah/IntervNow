import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's establishment
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { idE: true }
    });

    if (!user?.idE) {
      return NextResponse.json(
        { error: "User not assigned to establishment" },
        { status: 400 }
      );
    }

    // Fetch role distribution
    const users = await prisma.user.findMany({
      where: { idE: user.idE },
      select: { role: true }
    });

    const roleCounts = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Fetch office distribution
    const offices = await prisma.bureau.findMany({
      where: { idE: user.idE },
      select: { type: true }
    });

    const officeCounts = offices.reduce((acc, office) => {
      acc[office.type] = (acc[office.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      roles: {
        techniciens: roleCounts["Technicien"] || 0,
        personnels: roleCounts["Personnel"] || 0,
        responsables: roleCounts["Responsable"] || 0
      },
      offices: {
        seul: officeCounts["Seul"] || 0,
        binome: officeCounts["Binome"] || 0
      },
      totalUsers: users.length
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch role data" },
      { status: 500 }
    );
  }
}