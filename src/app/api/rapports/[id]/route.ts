import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { fileUrl, fileName } = await request.json();
    
    const updatedRapport = await prisma.rapport.update({
      where: { idRap: params.id },
      data: {
        fileUrl,
        fileName,
      },
    });

    return NextResponse.json(updatedRapport);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update rapport" },
      { status: 500 }
    );
  }
}