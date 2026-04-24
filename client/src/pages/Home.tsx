import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, MessageSquare, BarChart3, Award, Zap } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, logout } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="text-blue-600" size={28} />
            <h1 className="text-2xl font-bold text-gray-900">
              AI-Driven Finance Method
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-gray-600">
                  Bienvenido, <span className="font-semibold">{user.name}</span>
                </span>
                <Button
                  onClick={() => logout()}
                  variant="outline"
                  size="sm"
                >
                  Cerrar Sesión
                </Button>
              </>
            ) : (
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
              >
                Iniciar Sesión
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Implementación de Oracle Fusion Cloud Financials con IA Gobernada
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Plataforma especializada que guía paso a paso a través de la metodología propietaria
            "AI-Driven Finance Method" para implementar Oracle Fusion con inteligencia artificial
            explicable, auditable y gobernada.
          </p>

          {user ? (
            <div className="flex gap-4 justify-center">
              <Button
                onClick={() => navigate("/chat")}
                size="lg"
                className="bg-blue-600 hover:bg-blue-700"
              >
                <MessageSquare className="mr-2" size={20} />
                Ir al Agente IA
              </Button>
              <Button
                onClick={() => navigate("/dashboard")}
                size="lg"
                variant="outline"
              >
                <BarChart3 className="mr-2" size={20} />
                Ver Dashboard
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700"
            >
              Comenzar Ahora
            </Button>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <MessageSquare className="text-blue-600 mb-4" size={32} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Chat Conversacional
            </h3>
            <p className="text-gray-600 text-sm">
              Agente IA que actúa como instructor, consultor, auditor y evaluador
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <BarChart3 className="text-green-600 mb-4" size={32} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              KPIs Financieros
            </h3>
            <p className="text-gray-600 text-sm">
              Monitorea DSO, DPO, Close Days y % Touchless AP en tiempo real
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <Award className="text-purple-600 mb-4" size={32} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Certificación
            </h3>
            <p className="text-gray-600 text-sm">
              Evaluación según rúbrica de 5 dimensiones con umbral de 80%
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <Zap className="text-yellow-600 mb-4" size={32} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Gobernanza de IA
            </h3>
            <p className="text-gray-600 text-sm">
              IA explicable, auditable y gobernada desde el inicio
            </p>
          </Card>
        </div>

        {/* Methodology Section */}
        <Card className="p-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white mb-16">
          <h3 className="text-3xl font-bold mb-6">Metodología: 7 Fases Secuenciales</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { num: 1, name: "Estrategia", desc: "KPIs y Business Case" },
              { num: 2, name: "Foundation", desc: "Datos y Core" },
              { num: 3, name: "AR", desc: "Cobranza con IA" },
              { num: 4, name: "AP", desc: "Fraude y Optimización" },
              { num: 5, name: "GL", desc: "Anomalías y Cierre" },
              { num: 6, name: "Integración", desc: "Cash Position" },
              { num: 7, name: "Gobierno", desc: "Gobernanza de IA" },
            ].map((phase, idx) => (
              <div key={idx} className="bg-white bg-opacity-10 p-4 rounded-lg">
                <div className="text-3xl font-bold mb-2">{phase.num}</div>
                <h4 className="font-semibold mb-1">{phase.name}</h4>
                <p className="text-sm text-blue-100">{phase.desc}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Certification Levels */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Niveles de Certificación
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { level: "Practitioner", color: "bg-blue-50 border-blue-200" },
              { level: "Specialist", color: "bg-green-50 border-green-200" },
              { level: "Lead", color: "bg-yellow-50 border-yellow-200" },
              { level: "Architect", color: "bg-purple-50 border-purple-200" },
              { level: "Finance IA Owner", color: "bg-red-50 border-red-200" },
            ].map((cert, idx) => (
              <Card key={idx} className={`p-4 border-2 ${cert.color}`}>
                <div className="text-center">
                  <div className="text-2xl font-bold mb-2">Nivel {idx + 1}</div>
                  <p className="font-semibold text-gray-900">{cert.level}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        {!user && (
          <Card className="p-12 text-center bg-blue-50 border-blue-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              ¿Listo para comenzar?
            </h3>
            <p className="text-gray-600 mb-6">
              Inicia sesión para acceder al agente IA-Driven Finance Method
            </p>
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700"
            >
              Iniciar Sesión
            </Button>
          </Card>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p>
            © 2026 AI-Driven Finance Method. Plataforma especializada en Oracle Fusion Cloud Financials con IA.
          </p>
        </div>
      </footer>
    </div>
  );
}
