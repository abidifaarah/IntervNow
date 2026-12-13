import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '7');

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

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    // Fetch interventions
    const interventions = await prisma.intervention.findMany({
      where: {
        idE: user.idE,
        dateInt: { gte: startDate, lte: endDate }
      }
    });

    // Fetch reclamations
    const reclamations = await prisma.reclamation.findMany({
      where: {
        equipement: { bureau: { idE: user.idE } },
        DateR: { gte: startDate, lte: endDate }
      }
    });

    // Process data by day
    const daysData = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(endDate.getDate() - (days - 1 - i));
      
      const dayInterventions = interventions.filter(
        int => new Date(int.dateInt).toDateString() === date.toDateString()
      );
      
      const dayReclamations = reclamations.filter(
        rec => new Date(rec.DateR).toDateString() === date.toDateString()
      );

      return {
        date: date.toISOString().split('T')[0],
        dayName: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'][date.getDay()],
        interventions: dayInterventions.length,
        reclamations: dayReclamations.length,
        resolved: dayInterventions.filter(int => int.etat === "Resolu").length
      };
    });

    // Calculate resolution rate
    const totalInterventions = interventions.length;
    const resolvedInterventions = interventions.filter(int => int.etat === "Resolu").length;
    const resolutionRate = totalInterventions > 0 
      ? Math.round((resolvedInterventions / totalInterventions) * 100) 
      : 0;

    return NextResponse.json({
      days: daysData,
      resolutionRate,
      totalInterventions,
      totalReclamations: reclamations.length
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch activity data" },
      { status: 500 }
    );
  }
}