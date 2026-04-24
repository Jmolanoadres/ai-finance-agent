import React, { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CertificationRubric } from '@/components/CertificationRubric';
import { Loader2, CheckCircle } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Certification() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [evaluationResult, setEvaluationResult] = useState<any>(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-blue-600" size={40} />
          <p className="text-gray-600">Cargando página de certificación...</p>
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
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Evaluación de Certificación
              </h1>
              <p className="text-gray-600 mt-2">
                Evalúa tu competencia según la rúbrica de certificación
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Usuario:</span> {user.name}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Nivel Actual:</span> {user.certificationLevel || 'Ninguno'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {evaluationResult ? (
          // Success State
          <div className="space-y-6">
            <Card className={`p-8 text-center ${
              evaluationResult.status === 'passed'
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex justify-center mb-4">
                {evaluationResult.status === 'passed' ? (
                  <CheckCircle className="text-green-600" size={64} />
                ) : (
                  <div className="text-6xl">❌</div>
                )}
              </div>
              <h2 className={`text-3xl font-bold mb-2 ${
                evaluationResult.status === 'passed'
                  ? 'text-green-900'
                  : 'text-red-900'
              }`}>
                {evaluationResult.status === 'passed'
                  ? '¡Certificación Aprobada!'
                  : 'Certificación No Aprobada'}
              </h2>
              <p className={`text-lg mb-4 ${
                evaluationResult.status === 'passed'
                  ? 'text-green-800'
                  : 'text-red-800'
              }`}>
                Puntuación: {evaluationResult.score}%
              </p>
              {evaluationResult.status === 'passed' && (
                <p className="text-sm text-green-700">
                  Tu certificación es válida hasta {new Date(evaluationResult.validUntil).toLocaleDateString()}
                </p>
              )}
            </Card>

            {/* Rubric Scores */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Desglose de Puntuaciones</h3>
              <div className="space-y-3">
                {Object.entries(evaluationResult.rubricScores).map(([key, value]: [string, any]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="font-semibold text-gray-700">{formatDimensionName(key)}</span>
                    <span className="text-lg font-bold text-blue-600">{value}/100</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={() => navigate('/dashboard')}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Ver Dashboard
              </Button>
              <Button
                onClick={() => navigate('/chat')}
                variant="outline"
                className="flex-1"
              >
                Volver al Chat
              </Button>
              <Button
                onClick={() => {
                  setEvaluationResult(null);
                  window.location.reload();
                }}
                variant="outline"
                className="flex-1"
              >
                Nueva Evaluación
              </Button>
            </div>
          </div>
        ) : (
          // Evaluation Form
          <div className="space-y-6">
            <Card className="p-6 bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Instrucciones</h3>
              <p className="text-sm text-blue-800">
                Califica tu competencia en cada dimensión del 0 al 100. La puntuación mínima de aprobación es 80%.
                Considera honestamente tus habilidades en cada área.
              </p>
            </Card>

            <CertificationRubric
              certificationLevel={user.certificationLevel || 'level_1'}
              onEvaluationComplete={setEvaluationResult}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function formatDimensionName(key: string): string {
  const names: Record<string, string> = {
    functional_oracle: 'Funcional Oracle',
    applied_ia: 'IA Aplicada',
    governance_control: 'Gobierno y Control',
    architecture: 'Arquitectura',
    business_communication: 'Comunicación Negocio',
  };
  return names[key] || key;
}
