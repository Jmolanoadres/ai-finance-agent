import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingDown, TrendingUp, Target } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface KPIData {
  metricType: string;
  baselineValue: number;
  currentValue: number;
  targetValue: number;
  unit: string;
  trend: number;
}

export function ExecutiveDashboard() {
  const [kpiMetrics, setKpiMetrics] = useState<KPIData[]>([]);
  const kpiQuery = trpc.kpi.getMetrics.useQuery();

  useEffect(() => {
    if (kpiQuery.data) {
      const formatted = kpiQuery.data.map(metric => ({
        metricType: metric.metricType,
        baselineValue: metric.baselineValue || 0,
        currentValue: metric.currentValue || 0,
        targetValue: metric.targetValue || 0,
        unit: metric.unit || '',
        trend: metric.currentValue && metric.baselineValue 
          ? ((metric.currentValue - metric.baselineValue) / metric.baselineValue) * 100
          : 0,
      }));
      setKpiMetrics(formatted);
    }
  }, [kpiQuery.data]);

  const getMetricLabel = (type: string) => {
    const labels: Record<string, string> = {
      dso: 'DSO (Días)',
      dpo: 'DPO (Días)',
      close_days: 'Días de Cierre',
      touchless_ap_percent: 'AP Automatizado (%)',
    };
    return labels[type] || type;
  };

  const getMetricGoal = (type: string) => {
    const goals: Record<string, string> = {
      dso: 'Reducir',
      dpo: 'Aumentar',
      close_days: 'Reducir',
      touchless_ap_percent: 'Aumentar',
    };
    return goals[type] || '';
  };

  const getTrendIcon = (type: string, trend: number) => {
    const goal = getMetricGoal(type);
    const isPositive = (goal === 'Aumentar' && trend > 0) || (goal === 'Reducir' && trend < 0);
    
    return isPositive ? (
      <TrendingUp className="text-green-600" size={20} />
    ) : (
      <TrendingDown className="text-red-600" size={20} />
    );
  };

  // Sample data for charts
  const chartData = [
    { name: 'Mes 1', dso: 45, dpo: 30, close_days: 8 },
    { name: 'Mes 2', dso: 42, dpo: 32, close_days: 7 },
    { name: 'Mes 3', dso: 38, dpo: 35, close_days: 6 },
    { name: 'Mes 4', dso: 35, dpo: 38, close_days: 5 },
    { name: 'Mes 5', dso: 32, dpo: 40, close_days: 4 },
    { name: 'Mes 6', dso: 30, dpo: 42, close_days: 3 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiMetrics.length > 0 ? (
          kpiMetrics.map(metric => (
            <Card key={metric.metricType} className="p-4 border-l-4 border-l-blue-600">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-xs font-semibold text-gray-600 uppercase">
                    {getMetricLabel(metric.metricType)}
                  </h4>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {metric.currentValue.toFixed(1)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Objetivo: {metric.targetValue.toFixed(1)} {metric.unit}
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  {getTrendIcon(metric.metricType, metric.trend)}
                  <span className={`text-xs font-bold mt-1 ${metric.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {metric.trend > 0 ? '+' : ''}{metric.trend.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Baseline:</span>
                  <span className="font-semibold">{metric.baselineValue.toFixed(1)}</span>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-4 col-span-full">
            <p className="text-gray-500 text-center">No hay métricas de KPI registradas</p>
          </Card>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DSO, DPO Trend */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Tendencia: DSO vs DPO</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="dso" stroke="#ef4444" name="DSO (Reducir)" />
              <Line type="monotone" dataKey="dpo" stroke="#22c55e" name="DPO (Aumentar)" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Close Days Trend */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Tendencia: Días de Cierre</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="close_days" fill="#3b82f6" name="Días de Cierre" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Summary */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <h3 className="text-lg font-semibold mb-4">Resumen Ejecutivo</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600 font-semibold">Valor Generado (DSO)</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {kpiMetrics.find(m => m.metricType === 'dso')?.trend ? 
                `${Math.abs(kpiMetrics.find(m => m.metricType === 'dso')?.trend || 0).toFixed(1)}%` : 
                'N/A'}
            </p>
            <p className="text-xs text-gray-600 mt-1">Reducción de días de cobranza</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 font-semibold">Valor Generado (DPO)</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {kpiMetrics.find(m => m.metricType === 'dpo')?.trend ? 
                `${kpiMetrics.find(m => m.metricType === 'dpo')?.trend.toFixed(1)}%` : 
                'N/A'}
            </p>
            <p className="text-xs text-gray-600 mt-1">Aumento de días de pago</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 font-semibold">Eficiencia (Close Days)</p>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {kpiMetrics.find(m => m.metricType === 'close_days')?.trend ? 
                `${Math.abs(kpiMetrics.find(m => m.metricType === 'close_days')?.trend || 0).toFixed(1)}%` : 
                'N/A'}
            </p>
            <p className="text-xs text-gray-600 mt-1">Reducción de días de cierre</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
