"use client";
import React from 'react';
import { TrendingUp, TrendingDown, FileText, Settings, AlertCircle, RefreshCw } from 'lucide-react';
import { useStatisticsMetrics } from '@/app/hooks/useStatistics';
const StatisticsSummary = ({ period = '2', className = '' }) => {
  const { metrics, loading, error, hasData } = useStatisticsMetrics(period);

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="flex items-center justify-center space-x-2">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading statistics...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="flex items-center space-x-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <span>Failed to load statistics</span>
        </div>
      </div>
    );
  }

  if (!hasData) {
    return (
      <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>No statistics available</p>
        </div>
      </div>
    );
  }

  const MetricCard = ({ icon: Icon, title, value, trend, color, bgColor }) => (
    <div className={`${bgColor} rounded-lg p-4`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 ${color} bg-opacity-10 rounded-lg`}>
            <Icon className={`h-5 w-5 ${color}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end space-x-1">
            {trend >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={`text-sm font-semibold ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend >= 0 ? '+' : ''}{trend}%
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">vs previous</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Quick Statistics</h2>
        <span className="text-sm text-gray-500">
          Last {period} month{period !== '1' ? 's' : ''}
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          icon={FileText}
          title="Reclamations"
          value={metrics.totalReclamations}
          trend={metrics.reclamationsTrend}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        
        <MetricCard
          icon={Settings}
          title="Interventions"
          value={metrics.totalInterventions}
          trend={metrics.interventionsTrend}
          color="text-green-600"
          bgColor="bg-green-50"
        />
      </div>

      {/* Activity Indicators */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
            metrics.isReclamationsIncreasing 
              ? 'bg-red-100 text-red-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {metrics.isReclamationsIncreasing 
              ? `↑ ${metrics.reclamationsTrend}% Reclamations` 
              : `↓ ${Math.abs(metrics.reclamationsTrend)}% Reclamations`
            }
          </div>
        </div>
        
        <div className="text-center">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
            metrics.isInterventionsIncreasing 
              ? 'bg-blue-100 text-blue-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {metrics.isInterventionsIncreasing 
              ? `↑ ${metrics.interventionsTrend}% Interventions` 
              : `↓ ${Math.abs(metrics.interventionsTrend)}% Interventions`
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsSummary;