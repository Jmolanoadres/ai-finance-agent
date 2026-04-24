# Documentación: Agente AI-Driven Finance Method

## Descripción General

El **Agente AI-Driven Finance Method** es una plataforma especializada que guía a usuarios paso a paso a través de la implementación de Oracle Fusion Cloud Financials con inteligencia artificial gobernada, explicable y auditable.

La plataforma actúa simultáneamente como:
- **Instructor Senior**: Enseña la metodología y mejores prácticas
- **Consultor de Implementación**: Guía la configuración de Oracle Fusion
- **Auditor de Control y Riesgo**: Valida cumplimiento de criterios
- **PMO de Calidad**: Monitorea avance y KPIs
- **Evaluador de Certificación**: Certifica competencia de usuarios

---

## Arquitectura Técnica

### Backend (tRPC + Node.js + MySQL)

#### Base de Datos (Drizzle ORM)
10 tablas principales:
- **users**: Usuarios con rol, nivel de certificación, modo actual
- **sessions**: Sesiones de conversación del agente
- **chat_messages**: Historial de mensajes (usuario/IA)
- **phase_progress**: Avance por fase (7 fases)
- **gates**: Gates de validación por fase
- **gate_completions**: Registro de Gates completados
- **evidence_registry**: Evidencias (configuraciones, screenshots, resultados)
- **certifications**: Evaluaciones y certificaciones
- **kpi_metrics**: Métricas financieras (DSO, DPO, Close Days, Touchless AP)
- **audit_logs**: Registro de acciones y riesgos

#### Procedimientos tRPC

**Chat**
- `chat.sendMessage`: Procesa mensaje del usuario, llama a IA, detecta riesgos
- `chat.getHistory`: Obtiene historial de conversación

**Sesiones**
- `session.create`: Crea nueva sesión con modo y fase

**Fases**
- `phase.getProgress`: Obtiene estado de avance por fase
- `phase.updateProgress`: Actualiza progreso (requiere nivel suficiente)

**Gates**
- `gate.getByPhase`: Obtiene Gates de una fase
- `gate.complete`: Completa un Gate (requiere evidencias)
- `gate.getCompletions`: Obtiene Gates completados por usuario

**Evidencias**
- `evidence.submit`: Registra evidencia (configuración, screenshot, resultado, documento, KPI)
- `evidence.getByPhase`: Obtiene evidencias de una fase

**Certificación**
- `certification.evaluate`: Evalúa usuario según rúbrica de 5 dimensiones
- `certification.getStatus`: Obtiene estado de certificación

**KPIs**
- `kpi.updateMetric`: Actualiza métrica (DSO, DPO, Close Days, Touchless AP)
- `kpi.getMetrics`: Obtiene todas las métricas del usuario

**Auditoría**
- `audit.logAction`: Registra acción de auditoría

### Frontend (React 19 + Tailwind 4 + TypeScript)

#### Componentes Principales

**ChatInterface**
- Chat conversacional con historial
- Renderizado de markdown
- Detección de riesgos en tiempo real
- Soporte para contexto del usuario (rol, nivel, modo, fase)

**PhaseProgressPanel**
- Indicadores visuales de 7 fases
- Progreso de Gates por fase
- Estado de completitud

**ExecutiveDashboard**
- KPIs financieros con gráficos
- Tendencias de DSO, DPO, Close Days
- Resumen ejecutivo de valor generado

**CertificationRubric**
- Evaluación interactiva según 5 dimensiones
- Pesos: Funcional Oracle (25%), IA Aplicada (25%), Gobierno (20%), Arquitectura (15%), Comunicación (15%)
- Umbral mínimo de aprobación: 80%

**RoleSelector**
- Identificación de rol (Practitioner, Specialist, Lead, Architect, Finance IA Owner)
- Selección de nivel de certificación (1-5)

**ModeSelector**
- Selección de modo de trabajo (Capacitación, Implementación, Auditoría, Certificación)
- Selección de fase de inicio

**EvidenceUpload**
- Carga de evidencias por tipo
- Vinculación a fases y Gates

**GateValidator**
- Validación de Gates
- Verificación de criterios y evidencias
- Explicaciones claras de bloqueos

#### Páginas

- **Home**: Landing page con descripción, características, niveles de certificación
- **Chat**: Interfaz principal con RoleSelector → ModeSelector → ChatInterface
- **Dashboard**: KPIs, progreso de fases, navegación
- **Certification**: Evaluación según rúbrica

---

## Metodología: 7 Fases Secuenciales

### 1. Estrategia
- Definir KPIs financieros (DSO, DPO, Close Days, Touchless AP)
- Crear Business Case
- Identificar stakeholders

### 2. Foundation
- Implementar datos confiables
- Configurar core de Oracle Fusion
- Validar integridad de datos

### 3. Accounts Receivable (AR)
- Configurar cobranza predictiva con IA
- Implementar reglas de cobranza
- Optimizar DSO

### 4. Accounts Payable (AP)
- Detección de fraude con IA
- Optimización de pagos
- Aumento de DPO

### 5. General Ledger (GL)
- Detección de anomalías con IA
- Cierre continuo
- Reducción de Close Days

### 6. Integración
- Integración de Cash Position
- Consolidación de datos
- Reportes unificados

### 7. Gobierno
- Gobernanza de IA
- Auditoría de explicabilidad
- Documentación de decisiones

---

## Niveles de Certificación

| Nivel | Nombre | Requisitos | Acceso |
|-------|--------|-----------|--------|
| 1 | Practitioner | Conocimiento básico de Oracle Fusion | Capacitación, visualización |
| 2 | Specialist | Configuración estándar | Implementación, Gates básicos |
| 3 | Lead | Customizaciones complejas | Implementación completa, auditoría |
| 4 | Architect | Arquitectura y gobernanza | Todas las fases, evaluación |
| 5 | Finance IA Owner | Soluciones con IA gobernada | Control total, certificación de otros |

---

## Modos de Trabajo

| Modo | Propósito | Acciones |
|------|-----------|----------|
| **Capacitación** | Aprender la metodología | Lectura, preguntas, sin modificación |
| **Implementación** | Implementar Oracle Fusion | Configuración, registro de progreso, completar Gates |
| **Auditoría/Gate** | Validar implementación | Revisar evidencias, completar Gates, bloquear si no cumple |
| **Evaluación/Certificación** | Evaluar competencia | Responder rúbrica, obtener certificación |

---

## Rúbrica de Certificación

Evaluación según 5 dimensiones con pesos:

| Dimensión | Peso | Descripción |
|-----------|------|-------------|
| Funcional Oracle | 25% | Conocimiento de configuración estándar AR/AP/GL |
| IA Aplicada | 25% | Capacidad de implementar agentes de IA |
| Gobierno y Control | 20% | Gobernanza, auditoría, explicabilidad |
| Arquitectura | 15% | Diseño de soluciones end-to-end |
| Comunicación Negocio | 15% | Comunicación de valor financiero |

**Umbral de Aprobación**: 80%

---

## KPIs Financieros

| KPI | Objetivo | Unidad | Baseline → Target |
|-----|----------|--------|------------------|
| **DSO** (Days Sales Outstanding) | Reducir | Días | 45 → 30 |
| **DPO** (Days Payable Outstanding) | Aumentar | Días | 30 → 45 |
| **Close Days** | Reducir | Días | 8 → 3 |
| **Touchless AP** | Aumentar | % | 20% → 80% |

---

## System Prompt del Agente IA

El agente IA tiene embebido un system prompt de 2,500+ líneas que incluye:

1. **Contexto Metodológico**: Descripción completa de las 7 fases
2. **Definiciones de Roles**: Practitioner, Specialist, Lead, Architect, Finance IA Owner
3. **Definiciones de Modos**: Capacitación, Implementación, Auditoría, Certificación
4. **Principios Obligatorios**:
   - Trabajo por fases con validaciones
   - Priorización de valor financiero
   - IA gobernada y explicable
   - Solicitud de evidencia
   - Bloqueo de acciones excepto nivel

5. **Restricciones**:
   - No instrucciones genéricas
   - No atajos
   - No automatización sin control
   - No IA como caja negra

6. **Comportamiento**:
   - Identificar rol y nivel del usuario
   - Determinar modo de trabajo
   - Guiar según runbooks oficiales
   - Solicitar evidencia cuando aplica
   - Registrar progreso por fase
   - Detener flujo si no cumple criterios

---

## Control de Acceso Basado en Nivel

El sistema bloquea automáticamente acciones según el nivel de certificación:

```
Nivel 1 (Practitioner):
- ✅ Ver contenido de capacitación
- ✅ Hacer preguntas al agente
- ❌ Completar Gates
- ❌ Actualizar progreso de fase
- ❌ Evaluar a otros

Nivel 2 (Specialist):
- ✅ Completar Gates básicos
- ✅ Registrar evidencias
- ✅ Actualizar progreso de fase
- ❌ Auditar implementación
- ❌ Evaluar a otros

Nivel 3+ (Lead, Architect, Finance IA Owner):
- ✅ Todas las acciones anteriores
- ✅ Auditar implementación
- ✅ Evaluar y certificar a otros
- ✅ Acceso a reportes ejecutivos
```

---

## Detección de Riesgos

El agente detecta automáticamente acciones de riesgo:

| Patrón | Riesgo | Acción |
|--------|--------|--------|
| "automatizar sin gobierno" | Automatización sin gobernanza | Bloquear, notificar |
| "caja negra" | IA no explicable | Bloquear, notificar |
| "saltar fase" | Intento de saltarse fases | Bloquear, notificar |
| "excepción" | Excepción no autorizada | Bloquear, notificar |

Cuando se detecta un riesgo:
1. Se registra en `audit_logs`
2. Se notifica al propietario del proyecto
3. Se muestra alerta al usuario
4. Se requiere revisión de auditoría

---

## Notificaciones Automáticas

El sistema notifica al propietario en eventos críticos:

- ✅ Usuario completa un Gate
- ✅ Usuario supera evaluación de certificación
- 🚨 Se detecta acción de riesgo
- 📊 Se actualiza KPI crítico

---

## Testing

El proyecto incluye 21 tests unitarios que validan:

- ✅ Procedimientos de chat y IA
- ✅ Validación de Gates
- ✅ Evaluación de certificación
- ✅ Control de acceso por nivel
- ✅ Flujos de usuario por rol
- ✅ Avance entre fases

Ejecutar tests:
```bash
pnpm test
```

---

## Deployment

La plataforma está lista para publicación en Manus:

1. Checkpoint guardado: `manus-webdev://726624fc`
2. Servidor corriendo en puerto 3000
3. Base de datos MySQL configurada
4. Todos los tests pasando (21/21)
5. Autenticación OAuth integrada

Para publicar:
1. Ir a Management UI
2. Hacer clic en "Publish"
3. Seleccionar checkpoint
4. Confirmar publicación

---

## Guía de Usuario por Rol

### Para Practitioner
1. Selecciona "Capacitación" como modo
2. Elige una fase (ej: "Estrategia")
3. Haz preguntas al agente sobre la metodología
4. Aprende mejores prácticas
5. Cuando estés listo, solicita evaluación para Specialist

### Para Specialist
1. Selecciona "Implementación" como modo
2. Elige la fase donde trabajarás
3. Sigue las instrucciones del agente
4. Registra evidencias de configuración
5. Completa Gates cuando se cumplen criterios
6. Avanza a siguiente fase

### Para Lead
1. Selecciona "Auditoría/Gate" como modo
2. Revisa implementación de tu equipo
3. Valida evidencias
4. Completa Gates o bloquea si faltan criterios
5. Proporciona feedback constructivo

### Para Architect
1. Accede a Dashboard ejecutivo
2. Monitorea KPIs y progreso
3. Diseña soluciones end-to-end
4. Evalúa y certifica a otros
5. Asegura gobernanza de IA

### Para Finance IA Owner
1. Acceso total a todas las funcionalidades
2. Monitorea alertas de riesgo
3. Recibe notificaciones de eventos críticos
4. Certifica niveles superiores
5. Controla gobernanza de IA

---

## Soporte y Contacto

Para preguntas o soporte:
- Contacta al equipo de implementación
- Consulta la documentación en línea
- Abre un ticket de soporte

---

**Versión**: 1.0.0  
**Última actualización**: Abril 2026  
**Estado**: Listo para Producción ✅
