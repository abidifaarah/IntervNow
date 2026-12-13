// app/api/statistics/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from '@clerk/nextjs/server';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '2'; // Default 2 months
    const periodMonths = parseInt(period);

    // Get user's establishment
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { idE: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - periodMonths);

    // Get reclamations statistics
    const reclamations = await prisma.reclamation.findMany({
      where: {
        DateR: {
          gte: startDate,
          lte: endDate
        },
        equipement: {
          bureau: {
            idE: user.idE
          }
        }
      },
      select: {
        DateR: true,
        Type: true,
        etat: true
      }
    });

    // Get interventions statistics
    const interventions = await prisma.intervention.findMany({
      where: {
        dateInt: {
          gte: startDate,
          lte: endDate
        },
        idE: user.idE
      },
      select: {
        dateInt: true,
        etat: true
      }
    });

    // Process data for charts
    const monthlyData = processMonthlyData(reclamations, interventions, startDate, endDate);
    const reclamationsByType = processReclamationsByType(reclamations);
    const reclamationsByStatus = processReclamationsByStatus(reclamations);
    const interventionsByStatus = processInterventionsByStatus(interventions);

    // Calculate totals and trends
    const currentPeriodTotals = {
      reclamations: reclamations.length,
      interventions: interventions.length
    };

    // Get previous period for comparison
    const prevStartDate = new Date(startDate);
    prevStartDate.setMonth(prevStartDate.getMonth() - periodMonths);
    
    const prevReclamations = await prisma.reclamation.findMany({
      where: {
        DateR: {
          gte: prevStartDate,
          lt: startDate
        },
        equipement: {
          bureau: {
            idE: user.idE
          }
        }
      }
    });

    const prevInterventions = await prisma.intervention.findMany({
      where: {
        dateInt: {
          gte: prevStartDate,
          lt: startDate
        },
        idE: user.idE
      }
    });

    const previousPeriodTotals = {
      reclamations: prevReclamations.length,
      interventions: prevInterventions.length
    };

    // Calculate percentage changes
    const trends = {
      reclamations: calculatePercentageChange(
        previousPeriodTotals.reclamations,
        currentPeriodTotals.reclamations
      ),
      interventions: calculatePercentageChange(
        previousPeriodTotals.interventions,
        currentPeriodTotals.interventions
      )
    };

    const statistics = {
      period: `${periodMonths} months`,
      dateRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString()
      },
      totals: currentPeriodTotals,
      trends,
      charts: {
        monthly: monthlyData,
        reclamationsByType,
        reclamationsByStatus,
        interventionsByStatus
      }
    };

    return NextResponse.json(statistics);

  } catch (error) {
    console.error('Statistics API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function processMonthlyData(reclamations: any[], interventions: any[], startDate: Date, endDate: Date) {
  const months = [];
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0);
    
    const monthReclamations = reclamations.filter(r => 
      r.DateR >= monthStart && r.DateR <= monthEnd
    ).length;
    
    const monthInterventions = interventions.filter(i => 
      i.dateInt >= monthStart && i.dateInt <= monthEnd
    ).length;
    
    months.push({
      month: current.toLocaleString('default', { month: 'short', year: 'numeric' }),
      reclamations: monthReclamations,
      interventions: monthInterventions
    });
    
    current.setMonth(current.getMonth() + 1);
  }
  
  return months;
}

function processReclamationsByType(reclamations: any[]) {
  const typeCount = reclamations.reduce((acc, rec) => {
    acc[rec.Type] = (acc[rec.Type] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(typeCount).map(([type, count]) => ({
    type,
    count
  }));
}

function processReclamationsByStatus(reclamations: any[]) {
  const statusCount = reclamations.reduce((acc, rec) => {
    acc[rec.etat] = (acc[rec.etat] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(statusCount).map(([status, count]) => ({
    status,
    count
  }));
}

function processInterventionsByStatus(interventions: any[]) {
  const statusCount = interventions.reduce((acc, int) => {
    acc[int.etat] = (acc[int.etat] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(statusCount).map(([status, count]) => ({
    status,
    count
  }));
}

function calculatePercentageChange(previous: number, current: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}