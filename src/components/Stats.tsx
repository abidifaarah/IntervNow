// components/DirecteurStats.tsx
'use client';

import { useEffect, useState } from 'react';
import { FiCalendar, FiAlertTriangle, FiTool, FiBarChart2 } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

type StatsData = {
  reclamations: { 
    week?: string;
    month?: string;
    weekStart?: Date;
    monthStart?: Date;
    count: number 
  }[];
  interventions: { 
    week?: string;
    month?: string;
    weekStart?: Date;
    monthStart?: Date;
    count: number 
  }[];
  period: string;
};

type TimePeriod = '2months' | '6months' | 'year';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-lg rounded-lg border border-gray-200">
        <p className="font-medium text-gray-800">{label}</p>
        <p className="text-sm text-[#d45a5a]">
          Réclamations: <span className="font-bold">{payload[0].value}</span>
        </p>
        <p className="text-sm text-[#4CAF50]">
          Interventions: <span className="font-bold">{payload[1].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export function DirecteurStats({ idE }: { idE: string }) {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<TimePeriod>('2months');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/stats?period=${period}&idE=${idE}`);
        if (!res.ok) throw new Error('Failed to fetch stats');
        const statsData = await res.json();
        setData(statsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [period, idE]);

  const chartData = data ? (() => {
    if (period === '2months') {
      const allWeeks = new Set([
        ...data.reclamations.map(r => r.week!),
        ...data.interventions.map(i => i.week!)
      ]);

      return Array.from(allWeeks).map(week => {
        const reclamation = data.reclamations.find(r => r.week === week);
        const intervention = data.interventions.find(i => i.week === week);
        const weekNum = parseInt(week.split('-W')[1]);
        return {
          period: `S${weekNum}`,
          fullPeriod: `Semaine ${weekNum}`,
          reclamations: reclamation?.count || 0,
          interventions: intervention?.count || 0,
        };
      });
    } else {
      const allMonths = new Set([
        ...data.reclamations.map(r => r.month!),
        ...data.interventions.map(i => i.month!)
      ]);

      return Array.from(allMonths).map(month => {
        const date = new Date(month);
        const reclamation = data.reclamations.find(r => r.month === month);
        const intervention = data.interventions.find(i => i.month === month);
        return {
          period: date.toLocaleDateString('fr-FR', { month: 'short' }),
          fullPeriod: date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          reclamations: reclamation?.count || 0,
          interventions: intervention?.count || 0,
        };
      });
    }
  })() : [];

  if (loading) return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#811720]"></div>
    </div>
  );

  if (error) return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
      <div className="text-red-500 flex flex-col items-center">
        <FiAlertTriangle className="w-8 h-8 mb-2" />
        <p>Erreur: {error}</p>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#811720]/5 to-white px-6 py-4 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#811720]/10 text-[#811720]">
              <FiBarChart2 size={20} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Statistiques d'activité</h2>
              <p className="text-sm text-gray-600">Réclamations et interventions</p>
            </div>
          </div>
          
          <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200 shadow-xs">
            <button
              onClick={() => setPeriod('2months')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${
                period === '2months' 
                  ? 'bg-[#d45a5a] text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              2 mois
            </button>
            <button
              onClick={() => setPeriod('6months')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${
                period === '6months' 
                  ? 'bg-[#d45a5a] text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              6 mois
            </button>
            <button
              onClick={() => setPeriod('year')}
              className={`px-3 py-1 text-sm rounded-md transition-all ${
                period === 'year' 
                  ? 'bg-[#d45a5a] text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Année
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 flex items-center gap-4 border border-blue-200/50">
          <div className="p-3 rounded-lg bg-blue-100/50 text-blue-600 border border-blue-200">
            <FiAlertTriangle size={20} />
          </div>
          <div>
            <p className="text-sm text-[#4b8baa]">Total réclamations</p>
            <p className="text-2xl font-bold text-blue-900">
              {data?.reclamations.reduce((acc, curr) => acc + curr.count, 0) || 0}
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 flex items-center gap-4 border border-green-200/50">
          <div className="p-3 rounded-lg bg-green-100/50 text-green-600 border border-green-200">
            <FiTool size={20} />
          </div>
          <div>
            <p className="text-sm text-green-800/80">Total interventions</p>
            <p className="text-2xl font-bold text-green-900">
              {data?.interventions.reduce((acc, curr) => acc + curr.count, 0) || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="px-6 pb-2">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis 
                dataKey="period" 
                tick={{ fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis 
                tick={{ fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip 
                content={<CustomTooltip />}
                cursor={{ fill: '#f3f4f6' }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                formatter={(value) => (
                  <span className="text-gray-600 text-sm">{value}</span>
                )}
              />
              <Bar 
                dataKey="reclamations" 
                name="Réclamations"
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`reclamation-cell-${index}`} 
                    fill="#d45a5a" 
                    fillOpacity={entry.reclamations > 0 ? 1 : 0.3}
                  />
                ))}
              </Bar>
              <Bar 
                dataKey="interventions" 
                name="Interventions"
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`intervention-cell-${index}`} 
                    fill="#4b8baa" 
                    fillOpacity={entry.interventions > 0 ? 1 : 0.3}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 text-center">
        <p className="text-xs text-gray-500">
          {period === '2months' 
            ? 'Affichage par semaine (S1 = première semaine de la période)' 
            : 'Affichage par mois'}
        </p>
      </div>
    </div>
  );
}