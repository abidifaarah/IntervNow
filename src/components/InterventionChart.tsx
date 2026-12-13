"use client";
import Image from "next/image";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";

type ChartData = {
  name: string;
  interventions: number;
  reclamations: number;
};

const InterventionChart = () => {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('/api/chart-data');
        
        if (!response.ok) {
          throw new Error(response.statusText);
        }

        const result = await response.json();
        
        if (result.error) {
          throw new Error(result.error);
        }

        setChartData(result.data || []);
      } catch (err) {
        console.error("Failed to load chart data:", err);
        setError(err instanceof Error ? err.message : "Failed to load chart data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-4 h-full flex items-center justify-center">
        <p>Loading chart data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg p-4 h-full flex items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4 h-full">
      <div className='flex justify-between items-center'>
        <h1 className='text-lg font-semibold'>Intervention & Reclamations</h1>
        <Image src="/moreDark.png" alt="" width={20} height={20} />
      </div>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart width={500} height={300} data={chartData} barSize={20}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ddd"/>
          <XAxis dataKey="name" axisLine={false} tickLine={false} />
          <YAxis axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{borderRadius:"10px", borderColor:"lightgray"}} />
          <Legend
            align="left"
            verticalAlign="top"
            wrapperStyle={{ paddingTop: "20px", paddingBottom:"40px" }}
          />
          <Bar
            dataKey="interventions"
            fill="#FAE27C"
            legendType="circle"
            radius={[10,10,0,0]}
            name="Interventions"
          />
          <Bar
            dataKey="reclamations"
            fill="#C3EBFA"
            legendType="circle"
            radius={[10,10,0,0]}
            name="Reclamations"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default InterventionChart;