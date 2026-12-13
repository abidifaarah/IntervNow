import EventCalendarContainer from "@/components/EventCalendarContainer";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { FiAlertTriangle, FiTool, FiUser, FiCheckCircle, FiTrendingUp, FiCalendar } from "react-icons/fi";

const PageResponsable = async ({
  searchParams
}: {
  searchParams: { [key: string]: string | undefined }
}) => {
  const user = await currentUser();
  
  if (!user?.id) {
    return <div className="p-4 text-red-500">Erreur : Utilisateur non authentifié</div>;
  }

  // Récupérer l'ID de l'établissement de l'utilisateur
  const userEtab = await prisma.user.findUnique({
    where: { id: user.id },
    select: { 
      idE: true,
      etablissement: {
        select: {
          idE: true
        }
      }
    }
  });

  if (!userEtab?.idE) {
    return <div className="p-4 text-red-500">Erreur : L'utilisateur n'est pas assigné à un établissement</div>;
  }

  const idE = userEtab.etablissement.idE;

  // 1. Récupérer le nombre de réclamations par statut
  const reclamationCounts = await prisma.reclamation.groupBy({
    by: ['etat'],
    where: {
      equipement: {
        bureau: {
          idE: idE
        }
      }
    },
    _count: {
      etat: true
    }
  });

  // 2. Récupérer le nombre d'interventions
  const interventionCounts = await prisma.intervention.groupBy({
    by: ['etat'],
    where: {
      reclamation: {
        equipement: {
          bureau: {
            idE: idE
          }
        }
      }
    },
    _count: {
      etat: true
    }
  });

  // 3. Récupérer la performance des techniciens
  const technicians = await prisma.technicien.findMany({
    where: {
      user: {
        idE: idE
      }
    },
    include: {
      interventions: {
        select: {
          etat: true
        }
      },
      user: {
        select: {
          nom: true,
          email: true
        }
      }
    }
  });

  // Calculer la performance des techniciens
  const technicianPerformance = technicians.map(tech => {
    const totalInterventions = tech.interventions.length;
    const resolvedInterventions = tech.interventions.filter(i => i.etat === 'Resolu').length;
    const performancePercentage = totalInterventions > 0 
      ? Math.round((resolvedInterventions / totalInterventions) * 100) 
      : 0;

    return {
      id: tech.id,
      name: tech.user.nom || 'Inconnu',
      email: tech.user.email,
      totalInterventions,
      resolvedInterventions,
      performancePercentage
    };
  });

  // Trier les techniciens par performance
  technicianPerformance.sort((a, b) => b.performancePercentage - a.performancePercentage);

  // Calculer les totaux
  const totalReclamations = reclamationCounts.reduce((sum, item) => sum + item._count.etat, 0);
  const totalInterventions = interventionCounts.reduce((sum, item) => sum + item._count.etat, 0);

  return (
    <div className='p-6 space-y-6 bg-gray-50 min-h-screen'>
      {/* Section Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Carte Réclamations */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Réclamations</h3>
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
              <FiAlertTriangle className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <div className="pt-5">
            <div className="text-3xl font-bold text-gray-900 mb-2">{totalReclamations}</div>
            <div className="space-y-3">
              {reclamationCounts.map((item) => (
                <div key={item.etat} className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600 capitalize">
                    {item.etat.toLowerCase().replace(/_/g, ' ')}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-900 text-sm font-medium">
                    {item._count.etat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Carte Interventions */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Interventions</h3>
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100">
              <FiTool className="h-5 w-5 text-purple-600" />
            </div>
          </div>
          <div className="pt-5">
            <div className="text-3xl font-bold text-gray-900 mb-2">{totalInterventions}</div>
            <div className="space-y-3">
              {interventionCounts.map((item) => (
                <div key={item.etat} className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600 capitalize">
                    {item.etat.toLowerCase().replace(/_/g, ' ')}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-900 text-sm font-medium">
                    {item._count.etat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Carte Meilleur Technicien */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Meilleur Technicien</h3>
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
              <FiUser className="h-5 w-5 text-green-600" />
            </div>
          </div>
          <div className="pt-5">
            {technicianPerformance.length > 0 ? (
              <>
                <div className="flex items-center space-x-4">
                  <div className="h-14 w-14 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-inner">
                    <span className="text-xl font-bold text-green-800">
                      {technicianPerformance[0].name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{technicianPerformance[0].name}</p>
                    <p className="text-sm text-gray-600">
                      Taux de réussite : {technicianPerformance[0].performancePercentage}%
                    </p>
                  </div>
                </div>
                <div className="mt-6">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Performance</span>
                    <span>{technicianPerformance[0].performancePercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-green-400 to-green-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                      style={{ width: `${technicianPerformance[0].performancePercentage}%` }}
                    ></div>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-gray-500 italic">Aucun technicien trouvé</p>
            )}
          </div>
        </div>
      </div>

      {/* Section Performance de l'Équipe */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FiTrendingUp className="text-gray-700" />
            <h3 className="text-lg font-semibold text-gray-800">Performance de l'Équipe</h3>
          </div>
          <p className="text-sm text-gray-500 mt-1">Classés par taux de résolution</p>
        </div>
        <div className="pt-5">
          <div className="space-y-4">
            {technicianPerformance.map((tech) => (
              <div key={tech.id} className="flex items-center group hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
                <div className="flex items-center space-x-4 min-w-[200px]">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-inner group-hover:shadow-sm transition-all">
                    <span className="text-sm font-bold text-gray-700">
                      {tech.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{tech.name}</p>
                    <p className="text-xs text-gray-500">
                      {tech.email}
                    </p>
                  </div>
                </div>
                <div className="flex-1 px-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{tech.resolvedInterventions} sur {tech.totalInterventions} résolues</span>
                    <span>{tech.performancePercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-2 rounded-full transition-all duration-700 ease-in-out ${
                        tech.performancePercentage > 75 ? 'bg-gradient-to-r from-green-400 to-green-500' :
                        tech.performancePercentage > 50 ? 'bg-gradient-to-r from-blue-400 to-blue-500' :
                        'bg-gradient-to-r from-purple-400 to-purple-500'
                      }`}
                      style={{ width: `${tech.performancePercentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section Calendrier */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-center gap-2 pb-4 border-b border-gray-100">
          <FiCalendar className="text-gray-700" />
          <h3 className="text-lg font-semibold text-gray-800">Calendrier des Interventions</h3>
        </div>
        <div className="pt-4">
          <EventCalendarContainer searchParams={searchParams} />
        </div>
      </div>
    </div>
  );
};

export default PageResponsable;