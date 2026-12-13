import prisma from "@/lib/prisma";
import { getUserInfo } from "@/lib/utils";
import BigCalendar from "./BigCalendar";

interface Technician {
  id: string;
  nom: string;
}

const BigCalendarContainer = async () => {
  const { role, currentUserId } = await getUserInfo();
  
  let whereClause: any = {};
  
  if (role === "technicien") {
    whereClause.technicien = {
      userId: currentUserId
    };
  } else if (role === "responsable") {
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: { idE: true }
    });
    if (responsable?.idE) {
      whereClause.idE = responsable.idE;
    }
  }

  const interventions = await prisma.intervention.findMany({
    where: whereClause,
    include: {
      technicien: {
        include: {
          user: {
            select: {
              id: true,
              nom: true
            }
          }
        }
      }
    },
    orderBy: {
      dateInt: 'asc'
    }
  });

  const technicians: Technician[] = role === "responsable" 
    ? await prisma.technicien.findMany({
        where: {
          user: {
            idE: whereClause.idE
          }
        },
        include: {
          user: {
            select: {
              id: true,
              nom: true
            }
          }
        }
      }).then(techs => techs.map(t => ({
        id: t.id,
        nom: t.user.nom
      })))
    : [];

  return (
    <div className="h-[80vh] bg-white p-4 rounded-lg shadow-sm">
      <BigCalendar 
        data={interventions} 
        technicians={technicians}
      />
    </div>
  );
};

export default BigCalendarContainer;