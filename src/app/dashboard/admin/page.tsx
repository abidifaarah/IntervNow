'use client';

import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import EtablissementCard from '@/components/EtablissementCard';
import Image from 'next/image';

interface Etablissement {
  idE: string;
  Nom: string;
  Image: string;
}

interface Stats {
  totalUsers: number;
  totalBureaux: number;
  totalInterventions: number;
  totalRapports: number;
  roleCounts: Record<string, number>;
  equipmentCount: number;
  reclamationCount: number;
}

const AdminDashboard = () => {
  const [etablissements, setEtablissements] = useState<Etablissement[]>([]);
  const [selectedEtablissement, setSelectedEtablissement] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const fetchEtablissements = async () => {
      const response = await fetch('/api/etablissements');
      const data = await response.json();
      setEtablissements(data);
    };

    fetchEtablissements();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      if (!selectedEtablissement) return;
      
      const response = await fetch(`/api/etablissements/${selectedEtablissement}/stats`);
      const data = await response.json();
      setStats(data);
    };

    fetchStats();
  }, [selectedEtablissement]);

  const handleBackToEtablissements = () => {
    setSelectedEtablissement(null);
    setStats(null);
  };

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Administratif</h1>

      {!selectedEtablissement ? (
        <div>
          <h2 className="text-xl font-semibold mb-6 text-gray-700">Sélectionnez un établissement</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {etablissements.map(etab => (
              
             <EtablissementCard
             key={etab.idE}
             etab={etab}
             onClick={() => setSelectedEtablissement(etab.idE)}
           />
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={handleBackToEtablissements}
              className="flex items-center text-[#841423] hover:text-[#6a101a] transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Retour aux établissements
            </button>
            <h2 className="text-xl font-semibold text-gray-700">
              {etablissements.find(e => e.idE === selectedEtablissement)?.Nom}
            </h2>
            <div></div> {/* Empty div for spacing */}
          </div>

          {stats ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <StatCard 
                title="Utilisateurs Totaux" 
                value={stats.totalUsers} 
                trend={2.5}
              />
              <StatCard 
                title="Bureaux" 
                value={stats.totalBureaux} 
                link={`/dashboard/list/bureau?etab=${selectedEtablissement}`}
              />
              <StatCard 
                title="Équipements" 
                value={stats.equipmentCount} 
                trend={-1.2}
              />
              <StatCard 
                title="Réclamations" 
                value={stats.reclamationCount} 
                link={`/dashboard/list/reclamation?etab=${selectedEtablissement}`}
              />
              <StatCard 
                title="Interventions" 
                value={stats.totalInterventions} 
                trend={4.8}
              />
              <StatCard 
                title="Rapports" 
                value={stats.totalRapports} 
                link={`/dashboard/list/rapports?etab=${selectedEtablissement}`}
              />
              {Object.entries(stats.roleCounts).map(([role, count]) => (
                <StatCard
                  key={role}
                  title={role}
                  value={count}
                  link={`/dashboard/list/${role.toLowerCase()}?etab=${selectedEtablissement}`}
                />
              ))}
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#841423]"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;