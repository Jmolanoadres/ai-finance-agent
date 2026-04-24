import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';

interface RoleSelectorProps {
  onRoleSelected: (role: string, level: string) => void;
  isLoading?: boolean;
}

const ROLES = [
  {
    id: 'practitioner',
    name: 'Practitioner',
    description: 'Especialista funcional en módulos específicos (AR, AP, GL)',
    levels: ['level_1', 'level_2'],
  },
  {
    id: 'specialist',
    name: 'Specialist',
    description: 'Experto en configuración avanzada y customizaciones',
    levels: ['level_2', 'level_3'],
  },
  {
    id: 'lead',
    name: 'Lead',
    description: 'Líder de implementación de módulo o área funcional',
    levels: ['level_3', 'level_4'],
  },
  {
    id: 'architect',
    name: 'Architect',
    description: 'Diseñador de soluciones end-to-end',
    levels: ['level_4', 'level_5'],
  },
  {
    id: 'finance_ia_owner',
    name: 'Finance IA Owner',
    description: 'Propietario de la solución y gobernanza de IA',
    levels: ['level_5'],
  },
];

const CERTIFICATION_LEVELS = [
  { id: 'level_1', name: 'Nivel 1 - Fundamentos', description: 'Conocimiento básico de Oracle Fusion' },
  { id: 'level_2', name: 'Nivel 2 - Intermedio', description: 'Configuración estándar' },
  { id: 'level_3', name: 'Nivel 3 - Avanzado', description: 'Customizaciones complejas' },
  { id: 'level_4', name: 'Nivel 4 - Experto', description: 'Arquitectura y gobernanza' },
  { id: 'level_5', name: 'Nivel 5 - Maestría', description: 'Soluciones con IA gobernada' },
];

export function RoleSelector({ onRoleSelected, isLoading = false }: RoleSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');

  const availableLevels = selectedRole
    ? ROLES.find(r => r.id === selectedRole)?.levels || []
    : [];

  const handleSubmit = () => {
    if (selectedRole && selectedLevel) {
      onRoleSelected(selectedRole, selectedLevel);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Identificación de Rol y Nivel
        </h2>
        <p className="text-gray-600">
          Selecciona tu rol profesional y nivel de certificación para personalizar tu experiencia.
        </p>
      </Card>

      {/* Role Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Selecciona tu Rol</h3>
        <RadioGroup value={selectedRole} onValueChange={setSelectedRole}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ROLES.map(role => (
              <Card
                key={role.id}
                className={`p-4 cursor-pointer transition-all border-2 ${
                  selectedRole === role.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem value={role.id} id={role.id} className="mt-1" />
                  <Label htmlFor={role.id} className="flex-1 cursor-pointer">
                    <h4 className="font-semibold text-gray-900">{role.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                  </Label>
                </div>
              </Card>
            ))}
          </div>
        </RadioGroup>
      </div>

      {/* Level Selection */}
      {selectedRole && (
        <div className="space-y-4 animate-in fade-in">
          <h3 className="text-lg font-semibold text-gray-900">
            Selecciona tu Nivel de Certificación
          </h3>
          <RadioGroup value={selectedLevel} onValueChange={setSelectedLevel}>
            <div className="space-y-3">
              {CERTIFICATION_LEVELS.filter(level =>
                availableLevels.includes(level.id)
              ).map(level => (
                <Card
                  key={level.id}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    selectedLevel === level.id
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <RadioGroupItem value={level.id} id={level.id} className="mt-1" />
                    <Label htmlFor={level.id} className="flex-1 cursor-pointer">
                      <h4 className="font-semibold text-gray-900">{level.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{level.description}</p>
                    </Label>
                  </div>
                </Card>
              ))}
            </div>
          </RadioGroup>

          <Card className="p-4 bg-yellow-50 border-yellow-200 flex items-start gap-3">
            <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="font-semibold text-yellow-900">Nota Importante</p>
              <p className="text-sm text-yellow-800 mt-1">
                Tu rol y nivel de certificación determinarán qué funcionalidades y Gates podrás acceder.
                Selecciona honestamente tu nivel actual.
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex gap-3 pt-6">
        <Button
          onClick={handleSubmit}
          disabled={!selectedRole || !selectedLevel || isLoading}
          className="flex-1 bg-blue-600 hover:bg-blue-700"
        >
          {isLoading ? 'Procesando...' : 'Continuar'}
        </Button>
      </div>
    </div>
  );
}
