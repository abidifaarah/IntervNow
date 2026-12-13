// app/api/etablissements/[id]/stats/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const stats = await prisma.etablissement.findUnique({
      where: { idE: id },
      include: {
        _count: {
          select: {
            users: true,
            bureaux: true,
            intervention: true,
            rapport: true,
          }
        },
        users: {
          select: {
            role: true
          }
        }
      }
    });

    if (!stats) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const roleCounts = stats.users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    const equipmentCount = await prisma.equipement.count({
      where: {
        bureau: {
          idE: id
        }
      }
    });

    const reclamationCount = await prisma.reclamation.count({
      where: {
        equipement: {
          bureau: {
            idE: id
          }
        }
      }
    });

    return NextResponse.json({
      totalUsers: stats._count.users,
      totalBureaux: stats._count.bureaux,
      totalInterventions: stats._count.intervention,
      totalRapports: stats._count.rapport,
      roleCounts,
      equipmentCount,
      reclamationCount
    });
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}