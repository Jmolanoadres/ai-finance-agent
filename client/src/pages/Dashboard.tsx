import React from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExecutiveDashboard } from '@/components/ExecutiveDashboard';
import { PhaseProgressPanel } from '@/components/PhaseProgressPanel';
import { Loader2 } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-blue-600" size={40} />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Card className="p-8 text-center">
          <p className="text-gray-600 mb-4">Debes estar autenticado</p>
          <Button onClick={() => navigate('/')}>
            Volver al Inicio
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Dashboard Ejecutivo
              </h1>
              <p className="text-gray-600 mt-2">
                Métricas financieras y progreso del proyecto
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Usuario:</span> {user.name}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Rol:</span> {user.financeRole || 'N/A'}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Nivel:</span> {user.certificationLevel || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <ExecutiveDashboard />
          </div>

          {/* Sidebar */}
          <div>
            <Card className="p-6 sticky top-8">
              <h3 className="text-lg font-semibold mb-4">Navegación Rápida</h3>
              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/chat')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Ir al Chat del Agente
                </Button>
                <Button
                  onClick={() => navigate('/certification')}
                  variant="outline"
                  className="w-full"
                >
                  Evaluación de Certificación
                </Button>
                <Button
                  onClick={() => navigate('/')}
                  variant="outline"
                  className="w-full"
                >
                  Volver al Inicio
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Progress Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Progreso por Fase</h2>
          <PhaseProgressPanel currentPhase={user.currentPhase || 'strategy'} />
        </div>
      </div>
    </div>
  );
}
