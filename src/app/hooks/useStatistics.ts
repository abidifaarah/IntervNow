"use client";
import { useState, useEffect, useCallback } from 'react';

export interface StatisticsData {
  period: string;
  dateRange: {
    start: string;
    end: string;
  };
  totals: {
    reclamations: number;
    interventions: number;
  };
  trends: {
    reclamations: number;
    interventions: number;
  };
  charts: {
    monthly: Array<{
      month: string;
      reclamations: number;
      interventions: number;
    }>;
    reclamationsByType: Array<{
      type: string;
      count: number;
    }>;
    reclamationsByStatus: Array<{
      status: string;
      count: number;
    }>;
    interventionsByStatus: Array<{
      status: string;
      count: number;
    }>;
  };
}

interface UseStatisticsReturn {
  data: StatisticsData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updatePeriod: (period: string) => void;
  selectedPeriod: string;
}

export const useStatistics = (initialPeriod: string = '2'): UseStatisticsReturn => {
  const [data, setData] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState(initialPeriod);

  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/statistics?period=${selectedPeriod}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  const updatePeriod = useCallback((newPeriod: string) => {
    setSelectedPeriod(newPeriod);
  }, []);

  const refetch = useCallback(() => {
    return fetchStatistics();
  }, [fetchStatistics]);

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  return {
    data,
    loading,
    error,
    refetch,
    updatePeriod,
    selectedPeriod
  };
};

// Helper hook for specific metrics
export const useStatisticsMetrics = (period: string = '2') => {
  const { data, loading, error } = useStatistics(period);

  const metrics = {
    totalReclamations: data?.totals.reclamations || 0,
    totalInterventions: data?.totals.interventions || 0,
    reclamationsTrend: data?.trends.reclamations || 0,
    interventionsTrend: data?.trends.interventions || 0,
    isReclamationsIncreasing: (data?.trends.reclamations || 0) > 0,
    isInterventionsIncreasing: (data?.trends.interventions || 0) > 0,
  };

  return {
    metrics,
    loading,
    error,
    hasData: !!data
  };
};