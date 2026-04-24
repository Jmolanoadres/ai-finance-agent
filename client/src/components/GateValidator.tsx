import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Gate {
  id: number;
  name: string;
  description: string | null;
  criteria?: string;
  requiredEvidenceTypes?: string[];
  phase: 'strategy' | 'foundation' | 'ar' | 'ap' | 'gl' | 'integration' | 'governance';
  isCompleted: boolean;
  validationCriteria?: unknown;
  requiredEvidence?: unknown;
  requiredLevel?: string;
}

interface GateValidatorProps {
  phase: string;
  userLevel: string;
  onGateCompleted?: (gateId: number) => void;
}

export function GateValidator({ phase, userLevel, onGateCompleted }: GateValidatorProps) {
  const [gates, setGates] = useState<Gate[]>([]);
  const [selectedGate, setSelectedGate] = useState<Gate | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);

  const gatesQuery = trpc.gate.getByPhase.useQuery({ phase });
  const completionQuery = trpc.gate.getCompletions.useQuery();
  const completeMutation = trpc.gate.complete.useMutation();

  useEffect(() => {
    if (gatesQuery.data) {
      const completedGateIds = completionQuery.data?.map(c => c.gateId) || [];
      const gatesWithStatus = gatesQuery.data.map(gate => ({
        ...gate,
        isCompleted: completedGateIds.includes(gate.id),
      }));
      setGates(gatesWithStatus);
    }
  }, [gatesQuery.data, completionQuery.data]);

  const canCompleteGate = (gate: Gate): boolean => {
    const levelHierarchy: Record<string, number> = {
      'none': 0,
      'level_1': 1,
      'level_2': 2,
      'level_3': 3,
      'level_4': 4,
      'level_5': 5,
    };

    const userLevelNum = levelHierarchy[userLevel] || 0;
    const requiredLevelNum = levelHierarchy[(gate.requiredLevel as string) || 'level_1'] || 0;

    return userLevelNum >= requiredLevelNum && !gate.isCompleted;
  };

  const handleValidateGate = async () => {
    if (!selectedGate) return;

    setIsValidating(true);
    try {
      // Simular validación de criterios
      const criteriasMet = validateCriteria(selectedGate);
      
      if (!criteriasMet.allMet) {
        setValidationResult({
          success: false,
          message: 'Gate bloqueado',
          reason: criteriasMet.missingItems.join(', '),
          details: `Faltan los siguientes criterios: ${criteriasMet.missingItems.join(', ')}`,
        });
        return;
      }

      // Completar Gate
      const result = await completeMutation.mutateAsync({
        gateId: selectedGate.id,
        evidenceIds: [],
        validationNotes: `Gate validado automáticamente por ${userLevel}`,
      });

      setValidationResult({
        success: true,
        message: 'Gate completado exitosamente',
        details: `El Gate "${selectedGate.name}" ha sido validado y completado.`,
      });

      if (onGateCompleted) {
        onGateCompleted(selectedGate.id);
      }

      // Actualizar estado del gate
      setGates(g => g.map(gate => 
        gate.id === selectedGate.id ? { ...gate, isCompleted: true } : gate
      ));
    } catch (error) {
      setValidationResult({
        success: false,
        message: 'Error al validar Gate',
        details: 'Ocurrió un error al procesar la validación',
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Validación de Gates - Fase: {phase}
        </h3>

        {/* Gates List */}
        <div className="space-y-3 mb-6">
          {gates.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No hay Gates definidos para esta fase</p>
          ) : (
            gates.map(gate => {
              const canComplete = canCompleteGate(gate);
              const isSelected = selectedGate?.id === gate.id;

              return (
                <Card
                  key={gate.id}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50'
                      : gate.isCompleted
                      ? 'border-green-200 bg-green-50'
                      : 'border-gray-200 hover:border-blue-300'
                  } ${!canComplete && !gate.isCompleted ? 'opacity-60' : ''}`}
                  onClick={() => canComplete && setSelectedGate(gate)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {gate.isCompleted ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : !canComplete ? (
                          <Lock className="text-gray-400" size={20} />
                        ) : (
                          <AlertCircle className="text-blue-600" size={20} />
                        )}
                        <h4 className="font-semibold text-gray-900">{gate.name}</h4>
                      </div>
                      <p className="text-sm text-gray-600">{gate.description}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(gate.requiredEvidenceTypes || []).map(type => (
                          <Badge key={type} variant="secondary" className="text-xs">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {gate.isCompleted && (
                      <Badge className="bg-green-600">Completado</Badge>
                    )}
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Selected Gate Details */}
        {selectedGate && (
          <div className="space-y-4 pt-6 border-t border-gray-200 animate-in fade-in">
            <h4 className="font-semibold text-gray-900">Detalles del Gate: {selectedGate.name}</h4>

            <Card className="p-4 bg-blue-50 border-blue-200">
              <h5 className="font-semibold text-blue-900 mb-2">Criterios de Validación</h5>
              <p className="text-sm text-blue-800">{selectedGate.criteria}</p>
            </Card>

            <Card className="p-4 bg-yellow-50 border-yellow-200">
              <h5 className="font-semibold text-yellow-900 mb-2">Evidencias Requeridas</h5>
              <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                {(selectedGate.requiredEvidenceTypes || []).map(type => (
                  <li key={type}>{type}</li>
                ))}
              </ul>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={handleValidateGate}
                disabled={isValidating || selectedGate.isCompleted}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={18} />
                    Validando...
                  </>
                ) : (
                  'Validar y Completar Gate'
                )}
              </Button>
              <Button
                onClick={() => setSelectedGate(null)}
                variant="outline"
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {/* Validation Result */}
        {validationResult && (
          <div
            className={`mt-6 p-4 rounded-lg border-2 ${
              validationResult.success
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {validationResult.success ? (
                <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={24} />
              ) : (
                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
              )}
              <div>
                <h5
                  className={`font-semibold ${
                    validationResult.success ? 'text-green-900' : 'text-red-900'
                  }`}
                >
                  {validationResult.message}
                </h5>
                <p
                  className={`text-sm mt-1 ${
                    validationResult.success ? 'text-green-800' : 'text-red-800'
                  }`}
                >
                  {validationResult.details}
                </p>
                {validationResult.reason && (
                  <p className="text-sm mt-2 font-semibold text-red-800">
                    Razón: {validationResult.reason}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function validateCriteria(gate: Gate): { allMet: boolean; missingItems: string[] } {
  // Simulación de validación de criterios
  // En producción, esto consultaría la base de datos para verificar evidencias
  const missingItems: string[] = [];

  // Ejemplo: verificar que haya al menos una evidencia de cada tipo requerido
  if ((gate.requiredEvidenceTypes || []).length > 0) {
    // Aquí iría la lógica real de validación
  }

  return {
    allMet: missingItems.length === 0,
    missingItems,
  };
}
