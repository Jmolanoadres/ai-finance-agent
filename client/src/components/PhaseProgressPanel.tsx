import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Circle, Lock, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Phase {
  name: string;
  key: string;
  description: string;
}

const PHASES: Phase[] = [
  { name: 'Estrategia', key: 'strategy', description: 'Definir KPIs y Business Case' },
  { name: 'Foundation', key: 'foundation', description: 'Datos confiables y core configurado' },
  { name: 'AR', key: 'ar', description: 'Cobranza predictiva con IA' },
  { name: 'AP', key: 'ap', description: 'Detección de fraude y optimización' },
  { name: 'GL', key: 'gl', description: 'Anomalías y cierre continuo' },
  { name: 'Integración', key: 'integration', description: 'Cash Position integrada' },
  { name: 'Gobierno', key: 'governance', description: 'Gobernanza de IA auditada' },
];

interface PhaseProgressPanelProps {
  currentPhase: string;
}

export function PhaseProgressPanel({ currentPhase }: PhaseProgressPanelProps) {
  const [phaseProgress, setPhaseProgress] = useState<Record<string, any>>({});

  // Fetch progress for each phase
  const progressQueries = PHASES.map(phase =>
    trpc.phase.getProgress.useQuery({ phase: phase.key })
  );

  useEffect(() => {
    const progress: Record<string, any> = {};
    progressQueries.forEach((query, idx) => {
      if (query.data) {
        progress[PHASES[idx].key] = query.data;
      }
    });
    setPhaseProgress(progress);
  }, [progressQueries.map(q => q.data).join(',')]);

  const getPhaseStatus = (phase: string) => {
    const progress = phaseProgress[phase];
    if (!progress) return 'not_started';
    return progress.status;
  };

  const getGateProgress = (phase: string) => {
    const progress = phaseProgress[phase];
    if (!progress) return { completed: 0, total: 0 };
    return {
      completed: progress.gatesCompleted || 0,
      total: progress.gatesTotal || 0,
    };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'in_progress':
        return <Circle className="text-blue-600 animate-pulse" size={20} />;
      case 'blocked':
        return <AlertCircle className="text-red-600" size={20} />;
      default:
        return <Circle className="text-gray-400" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'in_progress':
        return 'bg-blue-50 border-blue-200';
      case 'blocked':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const currentPhaseIndex = PHASES.findIndex(p => p.key === currentPhase);
  const progressPercentage = ((currentPhaseIndex + 1) / PHASES.length) * 100;

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Progreso General del Proyecto</h3>
        <div className="space-y-2">
          <Progress value={progressPercentage} className="h-3" />
          <p className="text-sm text-gray-600">
            Fase {currentPhaseIndex + 1} de {PHASES.length}: {PHASES[currentPhaseIndex]?.name}
          </p>
        </div>
      </Card>

      {/* Phases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PHASES.map((phase, idx) => {
          const status = getPhaseStatus(phase.key);
          const gates = getGateProgress(phase.key);
          const isCurrentPhase = phase.key === currentPhase;

          return (
            <Card
              key={phase.key}
              className={`p-4 border-2 transition-all ${
                getStatusColor(status)
              } ${isCurrentPhase ? 'ring-2 ring-blue-500' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{phase.name}</h4>
                  <p className="text-xs text-gray-600 mt-1">{phase.description}</p>
                </div>
                <div className="ml-2">{getStatusIcon(status)}</div>
              </div>

              {/* Gates Progress */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-600">Gates</span>
                  <span className="text-xs font-bold text-gray-900">
                    {gates.completed}/{gates.total}
                  </span>
                </div>
                {gates.total > 0 ? (
                  <Progress
                    value={(gates.completed / gates.total) * 100}
                    className="h-2"
                  />
                ) : (
                  <p className="text-xs text-gray-500">Sin Gates definidos</p>
                )}
              </div>

              {/* Status Badge */}
              <div className="mt-3 pt-3 border-t border-gray-200">
                <span
                  className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                    status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : status === 'in_progress'
                      ? 'bg-blue-100 text-blue-800'
                      : status === 'blocked'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {status === 'completed'
                    ? 'Completada'
                    : status === 'in_progress'
                    ? 'En Progreso'
                    : status === 'blocked'
                    ? 'Bloqueada'
                    : 'No Iniciada'}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Phase Details */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Detalles de Fase Actual</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900">
              {PHASES[currentPhaseIndex]?.name}
            </h4>
            <p className="text-gray-600 mt-2">
              {PHASES[currentPhaseIndex]?.description}
            </p>
          </div>

          {phaseProgress[currentPhase] && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Estado:</span>{' '}
                {phaseProgress[currentPhase].status === 'completed'
                  ? 'Completada'
                  : phaseProgress[currentPhase].status === 'in_progress'
                  ? 'En progreso'
                  : phaseProgress[currentPhase].status === 'blocked'
                  ? 'Bloqueada'
                  : 'No iniciada'}
              </p>
              <p className="text-sm text-gray-700 mt-2">
                <span className="font-semibold">Gates completados:</span>{' '}
                {phaseProgress[currentPhase].gatesCompleted} de{' '}
                {phaseProgress[currentPhase].gatesTotal}
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
