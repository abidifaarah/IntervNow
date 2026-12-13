import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const { userId } =  await auth();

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
        { error: "User not assigned to an establishment" },
        { status: 400 }
      );
    }

    // Calculate date range (current week)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const startOfWeek = new Date(now.setDate(diff));
    startOfWeek.setHours(0, 0, 0, 0);

    // Initialize week days data structure
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = days.map(day => ({
      name: day,
      interventions: 0,
      reclamations: 0
    }));

    // Fetch data in parallel
    const [interventions, reclamations] = await Promise.all([
      prisma.intervention.findMany({
        where: {
          idE: user.idE,
          dateInt: { gte: startOfWeek, lte: now }
        }
      }),
      prisma.reclamation.findMany({
        where: {
          equipement: { bureau: { idE: user.idE } },
          DateR: { gte: startOfWeek, lte: now }
        }
      })
    ]);

    // Count interventions by day
    interventions.forEach(intervention => {
      const date = new Date(intervention.dateInt);
      const dayIndex = date.getDay();
      const chartIndex = dayIndex === 0 ? 6 : dayIndex - 1;
      if (chartIndex >= 0 && chartIndex < 7) {
        data[chartIndex].interventions++;
      }
    });

    // Count reclamations by day
    reclamations.forEach(reclamation => {
      const date = new Date(reclamation.DateR);
      const dayIndex = date.getDay();
      const chartIndex = dayIndex === 0 ? 6 : dayIndex - 1;
      if (chartIndex >= 0 && chartIndex < 7) {
        data[chartIndex].reclamations++;
      }
    });

    // Return only weekdays (Mon-Fri)
    return NextResponse.json({ data: data.slice(0, 5) });
    
  } catch (error) {
    console.error("Error in chart data API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}