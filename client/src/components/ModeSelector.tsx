import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { BookOpen, Hammer, Shield, Award } from 'lucide-react';

interface ModeSelectorProps {
  onModeSelected: (mode: string, phase: string) => void;
  isLoading?: boolean;
}

const MODES = [
  {
    id: 'training',
    name: 'Capacitación',
    icon: BookOpen,
    description: 'Aprende la metodología y mejores prácticas de Oracle Fusion con IA',
    color: 'bg-blue-50 border-blue-200',
  },
  {
    id: 'implementation',
    name: 'Implementación',
    icon: Hammer,
    description: 'Implementa Oracle Fusion siguiendo la metodología AI-Driven Finance',
    color: 'bg-green-50 border-green-200',
  },
  {
    id: 'audit',
    name: 'Auditoría / Gate',
    icon: Shield,
    description: 'Valida y audita la implementación según criterios de control',
    color: 'bg-yellow-50 border-yellow-200',
  },
  {
    id: 'certification',
    name: 'Evaluación / Certificación',
    icon: Award,
    description: 'Evalúate según la rúbrica de certificación profesional',
    color: 'bg-purple-50 border-purple-200',
  },
];

const PHASES = [
  { id: 'strategy', name: 'Estrategia', description: 'Definir KPIs y Business Case' },
  { id: 'foundation', name: 'Foundation', description: 'Datos confiables y core configurado' },
  { id: 'ar', name: 'Accounts Receivable', description: 'Cobranza predictiva con IA' },
  { id: 'ap', name: 'Accounts Payable', description: 'Detección de fraude y optimización' },
  { id: 'gl', name: 'General Ledger', description: 'Anomalías y cierre continuo' },
  { id: 'integration', name: 'Integración', description: 'Cash Position integrada' },
  { id: 'governance', name: 'Gobierno', description: 'Gobernanza de IA auditada' },
];

export function ModeSelector({ onModeSelected, isLoading = false }: ModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<string>('');
  const [selectedPhase, setSelectedPhase] = useState<string>('');

  const handleSubmit = () => {
    if (selectedMode && selectedPhase) {
      onModeSelected(selectedMode, selectedPhase);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-indigo-50 border-indigo-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Selecciona tu Modo de Trabajo
        </h2>
        <p className="text-gray-600">
          Elige cómo deseas trabajar con el agente IA-Driven Finance Method
        </p>
      </Card>

      {/* Mode Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Modo de Trabajo</h3>
        <RadioGroup value={selectedMode} onValueChange={setSelectedMode}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MODES.map(mode => {
              const Icon = mode.icon;
              return (
                <Card
                  key={mode.id}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    selectedMode === mode.id ? `${mode.color} ring-2 ring-offset-2` : mode.color
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem value={mode.id} id={mode.id} className="mt-1" />
                    <Label htmlFor={mode.id} className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon size={20} className="text-gray-700" />
                        <h4 className="font-semibold text-gray-900">{mode.name}</h4>
                      </div>
                      <p className="text-sm text-gray-600">{mode.description}</p>
                    </Label>
                  </div>
                </Card>
              );
            })}
          </div>
        </RadioGroup>
      </div>

      {/* Phase Selection */}
      {selectedMode && (
        <div className="space-y-4 animate-in fade-in">
          <h3 className="text-lg font-semibold text-gray-900">
            Selecciona la Fase de Inicio
          </h3>
          <RadioGroup value={selectedPhase} onValueChange={setSelectedPhase}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PHASES.map(phase => (
                <Card
                  key={phase.id}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    selectedPhase === phase.id
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem value={phase.id} id={`phase-${phase.id}`} className="mt-1" />
                    <Label htmlFor={`phase-${phase.id}`} className="flex-1 cursor-pointer">
                      <h4 className="font-semibold text-gray-900">{phase.name}</h4>
                      <p className="text-xs text-gray-600 mt-1">{phase.description}</p>
                    </Label>
                  </div>
                </Card>
              ))}
            </div>
          </RadioGroup>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex gap-3 pt-6">
        <Button
          onClick={handleSubmit}
          disabled={!selectedMode || !selectedPhase || isLoading}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700"
        >
          {isLoading ? 'Procesando...' : 'Iniciar Sesión'}
        </Button>
      </div>
    </div>
  );
}
