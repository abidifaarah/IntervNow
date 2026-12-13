// app/api/stats/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';

function getStartDate(period: string): Date {
    const now = new Date();
    switch (period) {
      case 'year':
        return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()); // Last 12 months
      case '6months':
        return new Date(now.setMonth(now.getMonth() - 6));
      case '2months':
      default:
        return new Date(now.setMonth(now.getMonth() - 2));
    }
  }

  function groupByWeek(data: any[], dateField: string) {
    const grouped = data.reduce((acc, item) => {
      const date = new Date(item[dateField]);
      const year = date.getFullYear();
      const week = getWeekNumber(date);
      const key = `${year}-W${week.toString().padStart(2, '0')}`;
      
      if (!acc[key]) {
        acc[key] = {
          weekStart: getWeekStartDate(date),
          count: 0
        };
      }
      acc[key].count += item._count.idRec || item._count.idInterv || 0;
      return acc;
    }, {});
  
    return Object.entries(grouped).map(([key, value]: [string, any]) => ({
      week: key,
      weekStart: value.weekStart,
      count: value.count
    })).sort((a, b) => a.weekStart.getTime() - b.weekStart.getTime());
  }

  function groupByMonth(data: any[], dateField: string) {
    const grouped = data.reduce((acc, item) => {
      const date = new Date(item[dateField]);
      const key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!acc[key]) {
        acc[key] = {
          monthStart: new Date(date.getFullYear(), date.getMonth(), 1),
          count: 0
        };
      }
      acc[key].count += item._count.idRec || item._count.idInterv || 0;
      return acc;
    }, {});
  
    return Object.entries(grouped).map(([key, value]: [string, any]) => ({
      month: key,
      monthStart: value.monthStart,
      count: value.count
    })).sort((a, b) => a.monthStart.getTime() - b.monthStart.getTime());
  }

function getWeekNumber(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const week1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}

function getWeekStartDate(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

export async function GET(request: Request) {
    const user = await currentUser();
    if(!user) return;
    if (!user?.publicMetadata.role === 'directeur') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '2months';
    const idE = user.publicMetadata.idE;
  
    try {
      const startDate = getStartDate(period);
  
      // Get raw reclamations data
      const rawReclamations = await prisma.reclamation.groupBy({
        by: ['DateR'],
        where: {
          personnel: {
            user: { idE }
          },
          DateR: { gte: startDate }
        },
        _count: {
          idRec: true
        },
        orderBy: {
          DateR: 'asc'
        }
      });
  
      // Get raw interventions data
      const rawInterventions = await prisma.intervention.groupBy({
        by: ['dateInt'],
        where: {
          idE,
          dateInt: { gte: startDate }
        },
        _count: {
          idInterv: true
        },
        orderBy: {
          dateInt: 'asc'
        }
      });
  
      // Group data based on period
      let reclamations, interventions;
      
      if (period === '2months') {
        reclamations = groupByWeek(rawReclamations, 'DateR');
        interventions = groupByWeek(rawInterventions, 'dateInt');
      } else {
        reclamations = groupByMonth(rawReclamations, 'DateR');
        interventions = groupByMonth(rawInterventions, 'dateInt');
      }
  
      return NextResponse.json({
        reclamations,
        interventions,
        period
      });
    } catch (error) {
      return NextResponse.json(
        { error: 'Failed to fetch statistics' },
        { status: 500 }
      );
    }
  }