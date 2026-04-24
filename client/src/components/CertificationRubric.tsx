import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface RubricDimension {
  id: string;
  name: string;
  weight: number;
  description: string;
  score: number;
}

interface CertificationRubricProps {
  certificationLevel: string;
  onEvaluationComplete?: (result: any) => void;
}

export function CertificationRubric({
  certificationLevel,
  onEvaluationComplete,
}: CertificationRubricProps) {
  const [dimensions, setDimensions] = useState<RubricDimension[]>([
    {
      id: 'functional_oracle',
      name: 'Funcional Oracle',
      weight: 0.25,
      description: 'Conocimiento de configuración estándar de AR/AP/GL',
      score: 0,
    },
    {
      id: 'applied_ia',
      name: 'IA Aplicada',
      weight: 0.25,
      description: 'Capacidad de implementar y configurar agentes de IA',
      score: 0,
    },
    {
      id: 'governance_control',
      name: 'Gobierno y Control',
      weight: 0.20,
      description: 'Comprensión de gobernanza, auditoría y explicabilidad',
      score: 0,
    },
    {
      id: 'architecture',
      name: 'Arquitectura',
      weight: 0.15,
      description: 'Diseño de soluciones end-to-end',
      score: 0,
    },
    {
      id: 'business_communication',
      name: 'Comunicación Negocio',
      weight: 0.15,
      description: 'Capacidad de comunicar valor financiero',
      score: 0,
    },
  ]);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const evaluateMutation = trpc.certification.evaluate.useMutation();

  const updateScore = (id: string, score: number) => {
    setDimensions(dims =>
      dims.map(dim => (dim.id === id ? { ...dim, score: Math.min(100, Math.max(0, score)) } : dim))
    );
  };

  const calculateTotalScore = () => {
    let total = 0;
    dimensions.forEach(dim => {
      total += (dim.score * dim.weight);
    });
    return Math.round(total);
  };

  const totalScore = calculateTotalScore();
  const isPassed = totalScore >= 80;

  const handleSubmitEvaluation = async () => {
    setIsEvaluating(true);
    try {
      const rubricScores = {
        functional_oracle: dimensions.find(d => d.id === 'functional_oracle')?.score || 0,
        applied_ia: dimensions.find(d => d.id === 'applied_ia')?.score || 0,
        governance_control: dimensions.find(d => d.id === 'governance_control')?.score || 0,
        architecture: dimensions.find(d => d.id === 'architecture')?.score || 0,
        business_communication: dimensions.find(d => d.id === 'business_communication')?.score || 0,
      };

      const result = await evaluateMutation.mutateAsync({
        certificationLevel,
        rubricScores,
      });

      if (onEvaluationComplete) {
        onEvaluationComplete(result);
      }
    } catch (error) {
      console.error('Error submitting evaluation:', error);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Rubric Title */}
      <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <h2 className="text-2xl font-bold text-gray-900">Evaluación de Certificación</h2>
        <p className="text-gray-600 mt-2">
          Nivel: <span className="font-semibold">{certificationLevel}</span>
        </p>
        <p className="text-sm text-gray-600 mt-1">
          Puntuación mínima de aprobación: <span className="font-bold">80%</span>
        </p>
      </Card>

      {/* Dimensions */}
      <div className="space-y-4">
        {dimensions.map(dimension => (
          <Card key={dimension.id} className="p-6 border-l-4 border-l-purple-600">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{dimension.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{dimension.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Peso: {(dimension.weight * 100).toFixed(0)}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-purple-600">{dimension.score}</p>
                <p className="text-xs text-gray-500">/100</p>
              </div>
            </div>

            {/* Score Input */}
            <div className="space-y-3">
              <input
                type="range"
                min="0"
                max="100"
                value={dimension.score}
                onChange={e => updateScore(dimension.id, parseInt(e.target.value))}
                disabled={isEvaluating}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex gap-2">
                {[0, 25, 50, 75, 100].map(val => (
                  <button
                    key={val}
                    onClick={() => updateScore(dimension.id, val)}
                    disabled={isEvaluating}
                    className={`flex-1 py-2 px-3 rounded text-xs font-semibold transition-colors ${
                      dimension.score === val
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Weighted Score */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                Puntuación ponderada: <span className="font-bold">{(dimension.score * dimension.weight).toFixed(1)}</span>
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Total Score Summary */}
      <Card className={`p-6 ${isPassed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Puntuación Total</h3>
            <p className="text-sm text-gray-600 mt-1">
              {isPassed ? '✅ Cumple requisito de aprobación (80%)' : '❌ No cumple requisito de aprobación (80%)'}
            </p>
          </div>
          <div className="text-right">
            <p className={`text-4xl font-bold ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
              {totalScore}%
            </p>
            <p className="text-xs text-gray-600 mt-1">Puntuación final</p>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="mt-6 pt-6 border-t border-gray-300 space-y-2">
          <h4 className="font-semibold text-sm text-gray-700">Desglose por Dimensión:</h4>
          {dimensions.map(dim => (
            <div key={dim.id} className="flex justify-between text-xs text-gray-600">
              <span>{dim.name} ({(dim.weight * 100).toFixed(0)}%):</span>
              <span className="font-semibold">{(dim.score * dim.weight).toFixed(1)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Submit Button */}
      <div className="flex gap-3">
        <Button
          onClick={handleSubmitEvaluation}
          disabled={isEvaluating || !isPassed}
          className={`flex-1 ${isPassed ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'}`}
        >
          {isEvaluating ? 'Evaluando...' : 'Enviar Evaluación'}
        </Button>
        <Button
          variant="outline"
          disabled={isEvaluating}
          className="flex-1"
        >
          Cancelar
        </Button>
      </div>

      {/* Warning */}
      {!isPassed && (
        <Card className="p-4 bg-yellow-50 border-yellow-200 flex items-start gap-3">
          <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-semibold text-yellow-900">Puntuación insuficiente</p>
            <p className="text-sm text-yellow-800 mt-1">
              Necesitas al menos 80% para aprobar. Revisa las dimensiones con puntuaciones bajas y mejora.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
