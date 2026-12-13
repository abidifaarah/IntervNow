import EventCalendarContainer from "@/components/EventCalendarContainer"
import { ClipboardList, Clock, TrendingUp } from "lucide-react"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

interface RapportWithIntervention {
  idRap: string
  Titre: string
  date: Date
  fileName: string
  intervention: {
    Titre: string
    etat: string
  }
}

interface InterventionWithReclamation {
  idInterv: string
  Titre: string
  dateInt: Date
  reclamation: {
    Titre: string
  }
  etat: string
}

async function getTechnicienId(userId: string) {
  return await prisma.technicien.findUnique({
    where: { userId },
    select: { id: true }
  })
}

async function getRecentReports(technicienId: string) {
  return await prisma.rapport.findMany({
    where: { idTechnicien: technicienId },
    orderBy: { date: 'desc' },
    take: 3,
    include: {
      intervention: {
        select: { 
          Titre: true,
          etat: true
        }
      }
    }
  })
}

async function getRecentInterventions(technicienId: string) {
  return await prisma.intervention.findMany({
    where: { idTechnicien: technicienId },
    orderBy: { dateInt: 'desc' },
    take: 3,
    include: {
      reclamation: {
        select: { 
          Titre: true
        }
      }
    }
  })
}

async function getPerformance(technicienId: string) {
  const completedInterventions = await prisma.intervention.count({
    where: { 
      idTechnicien: technicienId,
      etat: 'Resolu' // Mettre à jour avec votre valeur enum réelle
    }
  })

  const totalInterventions = await prisma.intervention.count({
    where: { idTechnicien: technicienId }
  })

  return totalInterventions > 0 
    ? Math.round((completedInterventions / totalInterventions) * 100)
    : 0
}

const TechnicienPage = async ({
  searchParams
}: {
  searchParams: { [key: string]: string | undefined }
}) => {
  const { userId } = await auth()
  
  if (!userId) return <div className="p-4 text-red-500">Non authentifié</div>

  const technicien = await getTechnicienId(userId)
  if (!technicien) return <div className="p-4 text-red-500">Profil technicien introuvable</div>

  const [reports, interventions, performance] = await Promise.all([
    getRecentReports(technicien.id),
    getRecentInterventions(technicien.id),
    getPerformance(technicien.id)
  ])

  const formatDateTime = (date: Date) => 
    new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

  return (
    <div className="p-4 gap-4 flex flex-col md:flex-row">
      {/* Colonne de gauche - Statistiques et Activité récente */}
      <div className="md:w-1/3 flex flex-col gap-4">
        {/* Carte Performance */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-full">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Performance</h3>
              <p className="text-2xl font-bold">{performance}%</p>
            </div>
          </div>
        </div>

        {/* Rapports récents */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-gray-600" />
            <h2 className="font-semibold">Rapports récents</h2>
          </div>
          <div className="space-y-3">
            {reports.map((rapport) => (
              <div key={rapport.idRap} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                <div>
                  <p className="font-medium">{rapport.Titre}</p>
                  <p className="text-sm text-gray-500">
                    {rapport.intervention.Titre}
                  </p>
                  <span className="text-sm text-gray-500">
                    {formatDateTime(rapport.date)}
                  </span>
                </div>
                
              </div>
            ))}
          </div>
        </div>

        {/* Interventions récentes */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-gray-600" />
            <h2 className="font-semibold">Interventions récentes</h2>
          </div>
          <div className="space-y-3">
            {interventions.map((intervention) => (
              <div key={intervention.idInterv} className="p-2 hover:bg-gray-50 rounded">
                <p className="font-medium">{intervention.Titre}</p>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>{formatDateTime(intervention.dateInt)}</span>
                  <span>{intervention.reclamation.Titre}</span>
                </div>
                <div className="mt-1">
                <span className={`px-2 py-1 text-sm rounded-full ${
                  intervention.etat === 'Resolu' ? 'bg-green-100 text-green-800' : 
                 intervention.etat === 'En_cours' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {intervention.etat.replace('_', ' ')}
                </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Colonne de droite - Calendrier */}
      <div className="md:w-2/3">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <EventCalendarContainer 
            searchParams={searchParams}
          />
        </div>
      </div>
    </div>
  )
}

export default TechnicienPage