import prisma from "@/lib/prisma"
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";

const EventList = async ({ dateParam }: { dateParam: string | undefined }) => {
  const date = dateParam ? new Date(dateParam) : new Date();
  const { role, currentUserId } = await getUserInfo();
  
  console.log(`Current role: ${role}, userId: ${currentUserId}`); // Debug role

  let whereClause: any = {
    dateInt: {
      gte: new Date(date.setHours(0, 0, 0, 0)),
      lte: new Date(date.setHours(23, 59, 59, 999))
    }
  };

  // Role-based filtering
  if (role === "technicien") {
    whereClause.technicien = {
      userId: currentUserId
    };
    console.log("Filtering for technicien:", whereClause); // Debug filter
  } else if (role === "responsable") {
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: { idE: true }
    });
    
    console.log("Responsable data:", responsable); // Debug responsable
    
    if (responsable?.idE) {
      whereClause.idE = responsable.idE;
    } else {
      console.warn("No establishment ID found for responsable");
    }
  }

  const interventions = await prisma.intervention.findMany({
    where: whereClause,
    include: {
      technicien: {
        include: {
          user: {
            include: {
              etablissement: true,
              bureau: true,
            }
          }
        }
      }
    }
  });

  console.log("Fetched interventions:", interventions.length); // Debug all interventions

  const events = interventions.map((intervention) => ({
    id: intervention.idInterv,
    title: intervention.Titre,
    description: intervention.description,
    time: intervention.dateInt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    location: intervention.technicien?.user?.bureau?.numero || "Unknown",
    technician: intervention.technicien?.user?.nom || "Unknown technician",
    technicianId: intervention.technicien?.userId // Added for debugging
  }));

  return (
    <div className="flex flex-col gap-4">
      {events.length > 0 ? (
        events.map((event) => (
          <div
            className="p-5 rounded-md border-2 border-gray-100 border-t-4 odd:border-t-lamaSky even:border-t-lamaPurple"
            key={event.id}
          >
            <div className="flex items-center justify-between">
              <h1 className="font-semibold text-gray-600">{event.title}</h1>
              <span className="text-gray-300 text-xs">{event.time}</span>
            </div>
            <p className="mt-2 text-gray-400 text-sm">{event.description}</p>
            <div className="mt-2 flex justify-between text-xs text-gray-500">
              <span>{event.technician} </span>
              <span>Bureau {event.location}</span>
            </div>
          </div>
        ))
      ) : (
        <div className="p-5 text-center text-gray-500">
          No interventions found for this date
        </div>
      )}
    </div>
  );
};

export default EventList;