import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface EvidenceUploadProps {
  phase: string;
  onEvidenceSubmitted?: (evidenceId: number) => void;
}

const EVIDENCE_TYPES = [
  { id: 'configuration', name: 'Configuración', description: 'Configuración de Oracle Fusion' },
  { id: 'screenshot', name: 'Screenshot', description: 'Captura de pantalla de la solución' },
  { id: 'result', name: 'Resultado', description: 'Resultado de prueba o ejecución' },
  { id: 'document', name: 'Documento', description: 'Documento de especificación o análisis' },
  { id: 'kpi_metric', name: 'Métrica KPI', description: 'Métrica de KPI financiero' },
];

export function EvidenceUpload({ phase, onEvidenceSubmitted }: EvidenceUploadProps) {
  const [evidenceType, setEvidenceType] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [fileUrl, setFileUrl] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null);

  const submitMutation = trpc.evidence.submit.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceType || !title || !description) {
      setSubmitResult({ success: false, message: 'Por favor completa todos los campos requeridos' });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitMutation.mutateAsync({
        phase,
        evidenceType: evidenceType as any,
        title,
        description,
        fileUrl: fileUrl || undefined,
      });

      setSubmitResult({ success: true, message: 'Evidencia registrada exitosamente' });
      setTitle('');
      setDescription('');
      setFileUrl('');
      setEvidenceType('');

      if (onEvidenceSubmitted && result[0]?.insertId) {
        onEvidenceSubmitted(result[0].insertId);
      }

      setTimeout(() => setSubmitResult(null), 5000);
    } catch (error) {
      setSubmitResult({ success: false, message: 'Error al registrar evidencia' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Upload size={20} />
          Registrar Evidencia
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Evidence Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tipo de Evidencia *
            </label>
            <Select value={evidenceType} onValueChange={setEvidenceType}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona tipo de evidencia" />
              </SelectTrigger>
              <SelectContent>
                {EVIDENCE_TYPES.map(type => (
                  <SelectItem key={type.id} value={type.id}>
                    <div>
                      <p className="font-semibold">{type.name}</p>
                      <p className="text-xs text-gray-500">{type.description}</p>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Título *
            </label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ej: Configuración de AR - Reglas de Cobranza"
              disabled={isSubmitting}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Descripción *
            </label>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe la evidencia, qué valida y cómo contribuye al Gate..."
              rows={4}
              disabled={isSubmitting}
            />
          </div>

          {/* File URL */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              URL del Archivo (Opcional)
            </label>
            <Input
              type="url"
              value={fileUrl}
              onChange={e => setFileUrl(e.target.value)}
              placeholder="https://storage.example.com/evidence.pdf"
              disabled={isSubmitting}
            />
            <p className="text-xs text-gray-500 mt-1">
              Sube el archivo a un servicio de almacenamiento y pega la URL aquí
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting || !evidenceType || !title || !description}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={18} />
                  Registrando...
                </>
              ) : (
                <>
                  <Upload className="mr-2" size={18} />
                  Registrar Evidencia
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Result Message */}
        {submitResult && (
          <div
            className={`mt-4 p-4 rounded-lg flex items-start gap-3 ${
              submitResult.success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            {submitResult.success ? (
              <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
            ) : (
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            )}
            <div>
              <p
                className={`font-semibold ${
                  submitResult.success ? 'text-green-900' : 'text-red-900'
                }`}
              >
                {submitResult.message}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Instructions */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold text-blue-900 mb-2">Instrucciones</h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Selecciona el tipo de evidencia que corresponda</li>
          <li>Proporciona un título descriptivo</li>
          <li>Explica qué valida esta evidencia y cómo contribuye al Gate</li>
          <li>Adjunta la URL del archivo si es necesario</li>
          <li>La evidencia será revisada antes de validar el Gate</li>
        </ul>
      </Card>
    </div>
  );
}
