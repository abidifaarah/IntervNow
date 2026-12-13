"use client";
import { Card, Metric, Text, Flex, ProgressBar, Badge } from "@tremor/react";

type QuickStatsProps = {
  totalInterventions: number;
  totalReclamations: number;
  resolutionRate: number;
  totalUsers?: number;
  totalOffices?: number;
};

const QuickStats = ({
  totalInterventions,
  totalReclamations,
  resolutionRate,
  totalUsers,
  totalOffices
}: QuickStatsProps) => {
  // Calculate performance badge
  const getPerformanceBadge = (rate: number) => {
    if (rate >= 90) return "Excellent";
    if (rate >= 75) return "Bon";
    if (rate >= 50) return "Moyen";
    return "À améliorer";
  };

  const performanceColor = (rate: number) => {
    if (rate >= 90) return "emerald";
    if (rate >= 75) return "blue";
    if (rate >= 50) return "amber";
    return "rose";
  };

  return (
    <Card className="h-full">
      <Text className="mb-4">Aperçu Rapide</Text>
      
      {/* Interventions */}
      <div className="mb-6">
        <Flex justifyContent="between" alignItems="center">
          <Text>Interventions</Text>
          <Metric>{totalInterventions}</Metric>
        </Flex>
        <ProgressBar 
          value={totalInterventions} 
          color="amber" 
          className="mt-2"
        />
      </div>
      
      {/* Reclamations */}
      <div className="mb-6">
        <Flex justifyContent="between" alignItems="center">
          <Text>Réclamations</Text>
          <Metric>{totalReclamations}</Metric>
        </Flex>
        <ProgressBar 
          value={totalReclamations} 
          color="blue" 
          className="mt-2"
        />
      </div>
      
      {/* Resolution Rate */}
      <div className="mb-6">
        <Flex justifyContent="between" alignItems="center">
          <Text>Taux de Résolution</Text>
          <Flex className="gap-2" alignItems="center">
            <Metric>{resolutionRate}%</Metric>
            <Badge color={performanceColor(resolutionRate)} size="xs">
              {getPerformanceBadge(resolutionRate)}
            </Badge>
          </Flex>
        </Flex>
        <ProgressBar 
          value={resolutionRate} 
          color={performanceColor(resolutionRate)} 
          className="mt-2"
        />
      </div>
      
      {/* Users and Offices (if provided) */}
      {(totalUsers || totalOffices) && (
        <div className="grid grid-cols-2 gap-4 mt-8">
          {totalUsers && (
            <Card decoration="top" decorationColor="indigo">
              <Text>Utilisateurs</Text>
              <Metric>{totalUsers}</Metric>
            </Card>
          )}
          {totalOffices && (
            <Card decoration="top" decorationColor="violet">
              <Text>Bureaux</Text>
              <Metric>{totalOffices}</Metric>
            </Card>
          )}
        </div>
      )}
    </Card>
  );
};

export default QuickStats;