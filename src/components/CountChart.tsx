"use client";
import { RadialBarChart, RadialBar, Legend, ResponsiveContainer } from "recharts";
import { Card, Title } from "@tremor/react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence  } from "framer-motion";

interface CountChartProps {
  initialData?: {
    roles: {
      techniciens: number;
      personnels: number;
      responsables: number;
    };
    offices: {
      seul: number;
      binome: number;
    };
    totalUsers: number;
  };
}

type DataItem = {
  name: string;
  value: number;
  actualValue: number;
  fill: string;
  icon: JSX.Element;
  colorClass: string;
};

const roleIcons = {
  Techniciens: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M12 6.75a5.25 5.25 0 016.775-5.025.75.75 0 01.313 1.248l-3.32 3.319c.063.475.276.934.641 1.299.365.365.824.578 1.3.64l3.318-3.319a.75.75 0 011.248.313 5.25 5.25 0 01-5.472 6.756c-1.018-.086-1.87.1-2.309.634L7.344 21.3A3.298 3.298 0 112.7 16.657l8.684-7.151c.533-.44.72-1.291.634-2.309A5.342 5.342 0 0112 6.75zM4.117 19.125a.75.75 0 01.75-.75h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75h-.008a.75.75 0 01-.75-.75v-.008z" clipRule="evenodd" />
    </svg>
  ),
  Personnel: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 016.709 7.498.75.75 0 01-.372.568A12.696 12.696 0 0112 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 01-.372-.568 6.787 6.787 0 011.019-4.38z" clipRule="evenodd" />
      <path d="M5.082 14.254a8.287 8.287 0 00-1.308 5.135 9.687 9.687 0 01-1.764-.44l-.115-.04a.563.563 0 01-.373-.487l-.01-.121a11.66 11.66 0 018.912-13.4.563.563 0 01.466.122l.232.159a.563.563 0 01.13.152.562.562 0 01-.126.736l-1.001.827a8.334 8.334 0 00-1.305 2.374z" />
    </svg>
  ),
  Responsables: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 016.709 7.498.75.75 0 01-.372.568A12.696 12.696 0 0112 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 01-.372-.568 6.787 6.787 0 011.019-4.38z" clipRule="evenodd" />
      <path d="M5.082 14.254a8.287 8.287 0 00-1.308 5.135 9.687 9.687 0 01-1.764-.44l-.115-.04a.563.563 0 01-.373-.487l-.01-.121a11.66 11.66 0 018.912-13.4.563.563 0 01.466.122l.232.159a.563.563 0 01.13.152.562.562 0 01-.126.736l-1.001.827a8.334 8.334 0 00-1.305 2.374z" />
    </svg>
  )
};

const officeIcons = {
  Seul: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003l-.001.119a.75.75 0 01-.363.63 13.067 13.067 0 01-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 01-.364-.63l-.001-.122zM17.25 19.128l-.001.144a2.25 2.25 0 01-.233.96 10.088 10.088 0 005.06-1.01.75.75 0 00.42-.643 4.875 4.875 0 00-6.957-4.611 8.586 8.586 0 011.71 5.157v.003z" />
    </svg>
  ),
  Binôme: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003l-.001.119a.75.75 0 01-.363.63 13.067 13.067 0 01-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 01-.364-.63l-.001-.122zM17.25 19.128l-.001.144a2.25 2.25 0 01-.233.96 10.088 10.088 0 005.06-1.01.75.75 0 00.42-.643 4.875 4.875 0 00-6.957-4.611 8.586 8.586 0 011.71 5.157v.003z" />
    </svg>
  )
};

const CountChart = ({ initialData }: CountChartProps) => {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [activeTab, setActiveTab] = useState<'roles' | 'bureaux'>('roles');
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);  useEffect(() => {
    if (initialData) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/stats/roles');
        if (!response.ok) throw new Error('Échec de la récupération');
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Erreur lors de la récupération des données:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [initialData]);

  if (loading) return (
    <div className="min-h-[500px] flex items-center justify-center bg-white rounded-xl p-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center space-y-6"
      >
        <div className="inline-flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="rounded-full h-14 w-14 border-[3px] border-t-blue-500 border-r-blue-500 border-b-transparent border-l-transparent"
          />
        </div>
        <motion.h3 
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          className="text-xl font-medium text-gray-800"
        >
           Chargement des statistiques...
        </motion.h3>
      </motion.div>
    </div>
  );

  if (!data) return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-[500px] flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl border border-gray-100"
    >
      <motion.div 
        animate={{ 
          scale: [1, 1.05, 1],
          rotate: [0, 2, -2, 0]
        }}
        transition={{ duration: 0.6 }}
        className="bg-blue-50 p-6 rounded-2xl mb-5 inline-flex"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </motion.div>
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Données non disponibles</h3>
      <p className="text-gray-500 max-w-md">
      Impossible de charger les statistiques pour le moment. Veuillez réessayer plus tard.      </p>
    </motion.div>
  );

  // Calculate percentages for radial chart
  const totalUsers = data.roles.responsables+ data.roles.personnels + data.roles.techniciens;
  const totalOffices = data.offices.seul + data.offices.binome;

  const roleData: DataItem[] = [
    { 
      name: "Techniciens", 
      value: Math.round((data.roles.techniciens / totalUsers) * 100),
      actualValue: data.roles.techniciens,
      fill: "#5b9e69",  // green-600 (kept original)
      colorClass: "bg-[#5b9e69]",
      icon: roleIcons.Techniciens
    },
    { 
      name: "Personnel", 
      value: Math.round((data.roles.personnels / totalUsers) * 100),
      actualValue: data.roles.personnels,
      fill: "#4b8baa",  // blue-500
      colorClass: "bg-blue-400",
      icon: roleIcons.Personnel
    },
    { 
      name: "Responsables", 
      value: Math.round((data.roles.responsables / totalUsers) * 100),
      actualValue: data.roles.responsables,
      fill: "#d45a5a",  // orange-600
      colorClass: "bg-[#d45a5a]",
      icon: roleIcons.Responsables
    }
];

  const officeData: DataItem[] = [
    { 
      name: "Seul", 
      value: Math.round((data.offices.seul / totalOffices) * 100),
      actualValue: data.offices.seul,
      fill: "#6366F1", // indigo-500
      colorClass: "bg-indigo-500",
      icon: officeIcons.Seul
    },
    { 
      name: "Binôme", 
      value: Math.round((data.offices.binome / totalOffices) * 100),
      actualValue: data.offices.binome,
      fill: "#8B5CF6", // violet-500
      colorClass: "bg-violet-500",
      icon: officeIcons.Binôme
    }
  ];

  return (
    <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    className="w-full"
  >
    <Card className="h-full p-8 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex flex-col h-full space-y-8">
        <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-start">
          <div className="space-y-2">
            <Title className="text-2xl font-bold text-gray-800">
            Composition de l'équipe
            </Title>
            <p className="text-gray-500">
              {activeTab === 'roles' 
                ? `${totalUsers} membres d'équipe` 
                : `${totalOffices} bureaux`
              }
            </p>
          </div>
          
          <div className="flex space-x-2 bg-gray-50 p-1 rounded-lg">
            {['roles', 'bureaux'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as 'roles' | 'bureaux')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === tab 
                    ? 'bg-white shadow-sm text-indigo-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col space-y-8"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="30%"
                  outerRadius="90%"
                  data={activeTab === 'roles' ? roleData : officeData}
                  startAngle={180}
                  endAngle={-180}
                  barSize={16}
                >
                  <RadialBar
                    minAngle={15}
                    label={{ 
                      position: 'insideStart', 
                      fill: '#fff',
                      fontSize: 12,
                      fontWeight: 600,
                      formatter: (value) => `${value}%`
                    }}
                    background={{ fill: '#F3F4F9' }}
                    dataKey="value"
                    cornerRadius={8}
                    onMouseEnter={(_, index) => setHoveredItem(`${activeTab}-${index}`)}
                    onMouseLeave={() => setHoveredItem(null)}
                  />
                  <Legend
                    iconSize={10}
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                    formatter={(value, entry: any, index) => {
                      const currentData = activeTab === 'roles' ? roleData : officeData;
                      return (
                        <span className={`text-xs font-medium px-3 py-1.5 rounded-full transition-all ${
                          hoveredItem === `${activeTab}-${index}` 
                            ? 'bg-indigo-600 text-white' 
                            : 'text-gray-600 bg-gray-100'
                        }`}>
                          {value}: {currentData[index].actualValue}
                        </span>
                      );
                    }}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            
            <div className={`grid gap-6 ${
              activeTab === 'roles' ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
            }`}>
              {(activeTab === 'roles' ? roleData : officeData).map((item, index) => (
                <motion.div 
                  key={item.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ 
                    y: -4,
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  className={`flex items-center p-5 bg-white rounded-xl border transition-all duration-200 ${
                    hoveredItem === `${activeTab}-${index}` 
                      ? 'border-indigo-200 shadow-md' 
                      : 'border-gray-100 shadow-sm'
                  }`}
                  onMouseEnter={() => setHoveredItem(`${activeTab}-${index}`)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <span className={`${item.colorClass} p-3 rounded-xl mr-4 text-white shadow-sm`}>
                    {item.icon}
                  </span>
                 
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Card>
  </motion.div>
);
};

export default CountChart;