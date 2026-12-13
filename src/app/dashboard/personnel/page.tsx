import ChatBot from "@/components/ChatBot";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

const PageEmploye = async () => {
  const user = await currentUser();
  
  // Récupération des données du personnel
  const personnel = await prisma.personnel.findUnique({
    where: { userId: user?.id },
    include: {
      equipements: true,
      reclamations: {
        orderBy: { DateR: "desc" },
        take: 1
      },
    }
  });

  // Calcul des totaux
  const nombreReclamations = await prisma.reclamation.count({
    where: { idPersonnel: personnel?.id }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* En-tête */}

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Carte Équipement */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <svg className="w-5 h-5 text-[#811720] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Mon Équipement
            </h2>
            <span className="text-xs bg-[#811720]/10 text-[#811720] px-2 py-1 rounded-full">
              {personnel?.equipements.length || 0} éléments
            </span>
          </div>
          
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            {personnel?.equipements.length ? (
              personnel.equipements.map((equipment) => (
                <div 
                  key={equipment.idEq} 
                  className="p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-[#811720]/30 transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{equipment.modele}</p>
                      <p className="text-sm text-gray-600 capitalize">{equipment.type.replace(/_/g, ' ').toLowerCase()}</p>
                    </div>
                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                      #{equipment.numero_serie}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="mt-2 text-sm text-gray-500">Aucun équipement attribué</p>
              </div>
            )}
          </div>
        </div>

        {/* Carte Dernière Réclamation */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center mb-6">
            <svg className="w-5 h-5 text-[#811720] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Dernière Réclamation
          </h2>
          
          {personnel?.reclamations[0] ? (
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-gray-900">{personnel.reclamations[0].Titre}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(personnel.reclamations[0].DateR).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  personnel.reclamations[0].etat === 'Resolu' 
                    ? 'bg-green-100 text-green-800'
                    : personnel.reclamations[0].etat === 'En_cours'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {personnel.reclamations[0].etat.replace(/_/g, ' ')}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 line-clamp-4">
                {personnel.reclamations[0].description}
              </p>
              
              <div className="pt-2">
                <button className="text-sm text-[#811720] hover:underline flex items-center">
                  Voir les détails
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="mt-2 text-sm text-gray-500">Aucune réclamation récente</p>
              <button className="mt-4 text-sm text-[#811720] font-medium hover:underline">
                Créer une nouvelle réclamation
              </button>
            </div>
          )}
        </div>

        {/* Carte Statistiques */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center mb-6">
            <svg className="w-5 h-5 text-[#811720] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Statistiques de Support
          </h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#811720]/5 p-4 rounded-lg border border-[#811720]/10">
              <p className="text-3xl font-bold text-[#811720]">{nombreReclamations}</p>
              <p className="text-sm text-gray-600 mt-1">Réclamations totales</p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <p className="text-3xl font-bold text-gray-900">
                {personnel?.equipements.length || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">Équipements attribués</p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Activité récente</p>
                  <p className="text-xs text-gray-400 mt-1">30 derniers jours</p>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  +{Math.floor(nombreReclamations/3)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section Chat Bot */}
          <ChatBot />
      </main>
    </div>
  );
};

export default PageEmploye;