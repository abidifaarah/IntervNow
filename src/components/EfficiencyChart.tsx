"use client";

import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  Radar, 
  ResponsiveContainer, 
  Legend,
  Tooltip,
  Cell
} from "recharts";
import { useState, useEffect, useMemo } from "react";
import { RefreshCw, Users, Clock, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";

type TechnicianData = {
  technician: string;
  interventions: number;
  resolutionRate: number;
  avgResolutionTime: number;
};

type EfficiencyChartProps = {
  initialData?: TechnicianData[];
  refreshInterval?: number;
};

const EfficiencyChart = ({ 
  initialData, 
  refreshInterval = 300000 // 5 minutes default
}: EfficiencyChartProps) => {
  const [data, setData] = useState<TechnicianData[]>(initialData || []);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setError(null);
      if (!loading) setIsRefreshing(true);
      
      const response = await fetch('/api/stats/efficiency');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      setData(result.efficiencyData || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching efficiency data:", error);
      setError(error instanceof Error ? error.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (initialData) return;
    fetchData();
  }, [initialData]);

  // Auto-refresh functionality
  useEffect(() => {
    if (refreshInterval <= 0) return;
    
    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const handleManualRefresh = () => {
    if (!isRefreshing && !loading) {
      fetchData();
    }
  };

  // Enhanced chart data with normalized values for better visualization
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const maxResolutionTime = Math.max(...data.map(t => t.avgResolutionTime));
    
    return data.map(tech => ({
      subject: tech.technician,
      'Taux de Résolution': Math.round(tech.resolutionRate),
      'Temps Moyen (h)': parseFloat(tech.avgResolutionTime.toFixed(1)),
      // Inverted time score for radar (lower time = higher score)
      'Efficacité Temps': maxResolutionTime > 0 
        ? Math.round(((maxResolutionTime - tech.avgResolutionTime) / maxResolutionTime) * 100)
        : 0,
      interventions: tech.interventions,
      originalTime: tech.avgResolutionTime
    }));
  }, [data]);

  // Statistics summary
  const stats = useMemo(() => {
    if (!data || data.length === 0) return null;

    const totalInterventions = data.reduce((sum, tech) => sum + tech.interventions, 0);
    const avgResolutionRate = data.reduce((sum, tech) => sum + tech.resolutionRate, 0) / data.length;
    const avgTime = data.reduce((sum, tech) => sum + tech.avgResolutionTime, 0) / data.length;
    const bestPerformer = data.reduce((best, current) => 
      current.resolutionRate > best.resolutionRate ? current : best
    );

    return {
      totalInterventions,
      avgResolutionRate: Math.round(avgResolutionRate),
      avgTime: avgTime.toFixed(1),
      bestPerformer: bestPerformer.technician,
      technicianCount: data.length
    };
  }, [data]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const techData = chartData.find(item => item.subject === label);
      
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{label}</p>
          <div className="space-y-1 text-sm">
            <p className="text-blue-600">
              Taux de résolution: {payload[0]?.value}%
            </p>
            
            <p className="text-gray-600">
              Interventions: {techData?.interventions}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-6 h-full">
        <div className="h-[350px] flex flex-col items-center justify-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mb-2" />
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg p-6 h-full">
        <div className="h-[350px] flex flex-col items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
          <p className="text-red-600 text-center mb-4">Erreur lors du chargement</p>
          <p className="text-gray-500 text-sm text-center mb-4">{error}</p>
          <button
            onClick={handleManualRefresh}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 h-full">
        <div className="h-[350px] flex flex-col items-center justify-center">
          <Users className="w-8 h-8 text-gray-400 mb-2" />
          <p className="text-gray-600">Aucune donnée disponible</p>
          <p className="text-gray-500 text-sm mt-1">Les données apparaîtront une fois les interventions créées</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            Performance des Techniciens
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Dernière mise à jour: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
          title="Actualiser les données"
        >
          <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats Summary */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-600 font-medium">Techniciens</span>
            </div>
            <p className="text-xl font-bold text-blue-700">{stats.technicianCount}</p>
          </div>
          
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-600 font-medium">Taux Moyen</span>
            </div>
            <p className="text-xl font-bold text-green-700">{stats.avgResolutionRate}%</p>
          </div>
          
        
          
          <div className="bg-purple-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-purple-600 font-medium">Meilleur</span>
            </div>
            <p className="text-lg font-bold text-purple-700 truncate">{stats.bestPerformer}</p>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
            <PolarGrid gridType="polygon" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fontSize: 11, fill: '#374151' }}
              className="text-xs"
            />
            <PolarRadiusAxis 
              angle={90} 
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: '#6B7280' }}
            />
            
            <Radar
              name="Taux de Résolution (%)"
              dataKey="Taux de Résolution"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.3}
              strokeWidth={2}
              dot={{ r: 4, fill: '#3B82F6' }}
            />
            
  
            
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ 
                paddingTop: '20px',
                fontSize: '12px'
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend explanation */}
      <div className="mt-4 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
        <p><strong>Taux de Résolution:</strong> Pourcentage d'interventions résolues avec succès</p>
      </div>
    </div>
  );
};

export default EfficiencyChart;