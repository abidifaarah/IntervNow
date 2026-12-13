import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse query parameters for filtering
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');
    const minInterventions = parseInt(searchParams.get('minInterventions') || '0'); // Changed default to 0
    const includeAll = searchParams.get('includeAll') === 'true'; // New parameter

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

    // Calculate date filter
    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - days);

    // First, get all technicians for this establishment
    const allTechnicians = await prisma.technicien.findMany({
      where: {
        user: {
          idE: user.idE
        }
      },
      include: {
        user: {
          select: {
            nom: true,
            id: true
          }
        }
      }
    });

    // Then fetch interventions with technician data
    const interventions = await prisma.intervention.findMany({
      where: { 
        idE: user.idE,
        ...(includeAll ? {} : {
          dateInt: {
            gte: dateFilter
          }
        })
      },
      include: { 
        technicien: { 
          include: { 
            user: {
              select: {
                nom: true,
                id: true
              }
            }
          } 
        },
        rapports: {
          orderBy: { date: 'asc' },
          select: {
            date: true
          }
        }
      }
    });

    // Initialize data for all technicians
    const techData = {};
    
    // First, initialize all technicians with zero stats
    allTechnicians.forEach(tech => {
      techData[tech.id] = {
        name: tech.user.nom,
        totalInterventions: 0, 
        resolvedInterventions: 0, 
        pendingInterventions: 0,
        inProgressInterventions: 0,
        rejectedInterventions: 0,
        timeSum: 0,
        validTimeEntries: 0
      };
    });

    // Process interventions and update stats
    interventions.forEach(intervention => {
      if (!intervention.technicien) return;
      
      // Filter by date if not including all
      if (!includeAll && new Date(intervention.dateInt) < dateFilter) {
        return;
      }
      
      const techId = intervention.technicien.id;
      
      // Skip if technician not in our establishment (safety check)
      if (!techData[techId]) return;
      
      const stats = techData[techId];
      stats.totalInterventions++;
      
      // Count by etat (status)
      switch (intervention.etat) {
        case "Resolu":
          stats.resolvedInterventions++;
          break;
        case "En_attente":
          stats.pendingInterventions++;
          break;
        case "En_cours":
          stats.inProgressInterventions++;
          break;
        case "Rejeter":
          stats.rejectedInterventions++;
          break;
      }
      
      // Calculate resolution time for resolved interventions with reports
      if (intervention.etat === "Resolu" && intervention.rapports.length > 0) {
        // Use the last report as completion time
        const lastReport = intervention.rapports[intervention.rapports.length - 1];
        const reportDate = new Date(lastReport.date);
        const interventionDate = new Date(intervention.dateInt);
        const hours = (reportDate.getTime() - interventionDate.getTime()) / (1000 * 60 * 60);
        
        // Only include reasonable time entries (0.1h to 720h / 30 days)
        if (hours >= 0.1 && hours <= 720) {
          stats.timeSum += hours;
          stats.validTimeEntries++;
        }
      }
    });

    // Generate efficiency data
    const efficiencyData = Object.entries(techData)
      .filter(([_, stats]) => stats.totalInterventions >= minInterventions)
      .map(([techId, stats]) => ({
        technicianId: techId,
        technician: stats.name,
        interventions: stats.totalInterventions,
        resolved: stats.resolvedInterventions,
        pending: stats.pendingInterventions,
        inProgress: stats.inProgressInterventions,
        rejected: stats.rejectedInterventions,
        resolutionRate: stats.totalInterventions > 0 ? (stats.resolvedInterventions / stats.totalInterventions) * 100 : 0,
        avgResolutionTime: stats.validTimeEntries > 0 ? stats.timeSum / stats.validTimeEntries : 0,
        efficiency: calculateEfficiencyScore(stats)
      }))
      .sort((a, b) => b.efficiency - a.efficiency);

    // Find the best performer
    const bestPerformer = efficiencyData.length > 0 ? efficiencyData[0] : null;

    // Calculate summary statistics
    const summary = {
      totalTechnicians: efficiencyData.length,
      totalTechniciansInEstablishment: allTechnicians.length, // Added this
      totalInterventions: efficiencyData.reduce((sum, tech) => sum + tech.interventions, 0),
      totalResolved: efficiencyData.reduce((sum, tech) => sum + tech.resolved, 0),
      averageResolutionRate: efficiencyData.length > 0 
        ? efficiencyData.reduce((sum, tech) => sum + tech.resolutionRate, 0) / efficiencyData.length 
        : 0,
      averageResolutionTime: efficiencyData.length > 0 
        ? efficiencyData.reduce((sum, tech) => sum + tech.avgResolutionTime, 0) / efficiencyData.length 
        : 0,
      bestPerformer: bestPerformer ? {
        name: bestPerformer.technician,
        resolutionRate: bestPerformer.resolutionRate,
        resolved: bestPerformer.resolved,
        total: bestPerformer.interventions
      } : null,
      periodDays: days,
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({ 
      efficiencyData,
      summary,
      filters: {
        days,
        minInterventions,
        includeAll
      },
      debug: {
        totalTechniciansFound: allTechnicians.length,
        totalInterventionsFound: interventions.length,
        technicianNames: allTechnicians.map(t => t.user.nom)
      }
    });

  } catch (error) {
    console.error("Error fetching efficiency data:", error);
    return NextResponse.json(
      { 
        error: "Failed to fetch efficiency data",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Helper function to calculate overall efficiency score
function calculateEfficiencyScore(stats) {
  const resolutionRate = stats.totalInterventions > 0 ? (stats.resolvedInterventions / stats.totalInterventions) * 100 : 0;
  const avgResolutionTime = stats.validTimeEntries > 0 ? stats.timeSum / stats.validTimeEntries : 24;
  
  // Weighted efficiency score (0-100)
  // 70% weight on resolution rate (most important)
  // 30% weight on resolution time (inverted - faster is better)
  
  const timeScore = Math.max(0, 100 - (avgResolutionTime / 24) * 100); // 24h baseline
  
  return (resolutionRate * 0.7) + (timeScore * 0.3);
}

// Optional: Add POST endpoint for real-time updates
export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { technicianId, action } = body;

    // Handle specific actions like refreshing single technician data
    // This could be useful for real-time updates
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}