// app/api/etablissements/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const etablissements = await prisma.etablissement.findMany({
      select: { idE: true, Nom: true , Image : true}
    });
    return NextResponse.json(etablissements);
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}