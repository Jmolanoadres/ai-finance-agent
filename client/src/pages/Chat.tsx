import React, { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChatInterface } from '@/components/ChatInterface';
import { PhaseProgressPanel } from '@/components/PhaseProgressPanel';
import { RoleSelector } from '@/components/RoleSelector';
import { ModeSelector } from '@/components/ModeSelector';
import { trpc } from '@/lib/trpc';
import { Loader2, Menu, X } from 'lucide-react';

export default function Chat() {
  const { user, loading } = useAuth();
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [step, setStep] = useState<'role' | 'mode' | 'chat'>('role');

  const createSessionMutation = trpc.session.create.useMutation();

  useEffect(() => {
    if (!user) return;
  }, [user]);

  const handleRoleSelected = () => {
    setStep('mode');
  };

  const handleModeSelected = async (mode: string, phase: string) => {
    try {
      const result = await createSessionMutation.mutateAsync({
        mode: mode as any,
        phase: phase as any,
      });
      setSessionId(result[0]?.insertId || 1);
      setStep('chat');
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-blue-600" size={40} />
          <p className="text-gray-600">Inicializando agente IA...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Card className="p-8 text-center">
          <p className="text-gray-600 mb-4">Debes estar autenticado para usar el agente</p>
          <Button onClick={() => window.location.href = '/login'}>
            Iniciar Sesión
          </Button>
        </Card>
      </div>
    );
  }

  // Step 1: Role Selection
  if (step === 'role') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <div className="max-w-2xl mx-auto">
          <RoleSelector onRoleSelected={handleRoleSelected} />
        </div>
      </div>
    );
  }

  // Step 2: Mode Selection
  if (step === 'mode') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
        <div className="max-w-2xl mx-auto">
          <ModeSelector onModeSelected={handleModeSelected} />
        </div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Card className="p-8 text-center">
          <p className="text-gray-600 mb-4">Error al crear sesión</p>
          <Button onClick={() => window.location.reload()}>
            Reintentar
          </Button>
        </Card>
      </div>
    );
  }

  // Step 3: Chat Interface
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar Toggle Button (Mobile) */}
      <button
        onClick={() => setShowSidebar(!showSidebar)}
        className="fixed top-4 left-4 z-50 md:hidden bg-white p-2 rounded-lg shadow-lg"
      >
        {showSidebar ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div
        className={`${
          showSidebar ? 'translate-x-0' : '-translate-x-full'
        } fixed md:relative md:translate-x-0 left-0 top-0 w-full md:w-80 h-screen bg-white border-r border-gray-200 overflow-y-auto transition-transform duration-300 z-40 md:z-0`}
      >
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Progreso del Proyecto</h2>
          <PhaseProgressPanel currentPhase={user.currentPhase || 'strategy'} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Agente AI-Driven Finance Method
              </h1>
              <p className="text-gray-600 mt-1">
                Bienvenido, {user.name || 'Usuario'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Rol:</span> {user.financeRole || 'N/A'}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Nivel:</span> {user.certificationLevel || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-hidden p-6">
          <ChatInterface
            sessionId={sessionId}
            userRole={user.financeRole || 'practitioner'}
            certificationLevel={user.certificationLevel || 'none'}
            currentMode={user.currentMode || 'training'}
            currentPhase={user.currentPhase || 'strategy'}
          />
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-30"
          onClick={() => setShowSidebar(false)}
        />
      )}
    </div>
  );
}
