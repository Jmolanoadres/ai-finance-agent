# Arquitectura del Agente AI-Driven Finance Method

## 1. Visión General

El agente AI-Driven Finance Method es una plataforma web que guía a usuarios (CFO, Consultores, Líderes de Módulo, Arquitectos, Finance IA Owner) a través de un proceso estructurado de implementación de Oracle Fusion Cloud Financials con Inteligencia Artificial gobernada.

La plataforma actúa simultáneamente como:
- **Instructor Senior:** Capacita en conceptos de Oracle Fusion y IA financiera
- **Consultor de Implementación:** Guía paso a paso por fases (Foundation, AR, AP, GL, Integración, Gobierno)
- **Auditor de Control y Riesgo:** Valida Gates, detecta acciones de riesgo, solicita evidencias
- **PMO de Calidad:** Monitorea KPIs financieros (DSO, DPO, Close Days, % Touchless AP)
- **Evaluador de Certificación:** Evalúa competencia según rúbrica y emite certificaciones

## 2. Modelo de Datos

### Tablas Principales

**users**
- `id` (PK): Identificador único
- `openId`: Manus OAuth identifier
- `name`, `email`: Información del usuario
- `role`: Enum (practitioner, specialist, lead, architect, finance_ia_owner)
- `certification_level`: Enum (none, level_1, level_2, level_3, level_4, level_5)
- `current_mode`: Enum (training, implementation, audit, certification)
- `current_phase`: Enum (strategy, foundation, ar, ap, gl, integration, governance)
- `createdAt`, `updatedAt`, `lastSignedIn`: Timestamps

**sessions**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `started_at`, `ended_at`: Timestamps
- `mode`: Modo de trabajo de la sesión
- `phase`: Fase actual de la sesión

**chat_messages**
- `id` (PK): Identificador único
- `session_id` (FK): Referencia a sesión
- `role`: Enum (user, assistant)
- `content`: Texto del mensaje
- `metadata`: JSON con contexto (fase, gate, evidencia, etc.)
- `created_at`: Timestamp

**phase_progress**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `phase`: Enum (foundation, ar, ap, gl, integration, governance)
- `status`: Enum (not_started, in_progress, completed, blocked)
- `gates_completed`: Número de Gates completados
- `gates_total`: Número total de Gates en la fase
- `started_at`, `completed_at`: Timestamps

**gates**
- `id` (PK): Identificador único
- `phase`: Enum (foundation, ar, ap, gl, integration, governance)
- `gate_number`: Número secuencial del Gate
- `name`: Nombre del Gate
- `description`: Descripción de criterios de validación
- `validation_criteria`: JSON con criterios específicos
- `required_evidence`: Array de tipos de evidencia requerida

**gate_completions**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `gate_id` (FK): Referencia a Gate
- `completed_at`: Timestamp
- `evidence_ids`: Array de IDs de evidencias asociadas
- `validation_notes`: Notas de validación del agente

**evidence_registry**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `phase`: Enum (foundation, ar, ap, gl, integration, governance)
- `evidence_type`: Enum (configuration, screenshot, result, document, kpi_metric)
- `title`: Título de la evidencia
- `description`: Descripción detallada
- `file_url`: URL del archivo almacenado en S3
- `metadata`: JSON con información adicional
- `submitted_at`: Timestamp

**certifications**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `certification_level`: Enum (level_1, level_2, level_3, level_4, level_5)
- `status`: Enum (pending, passed, failed)
- `score`: Puntuación total (0-100)
- `rubric_scores`: JSON con puntuaciones por dimensión
  - `functional_oracle`: 25%
  - `applied_ia`: 25%
  - `governance_control`: 20%
  - `architecture`: 15%
  - `business_communication`: 15%
- `evaluated_at`: Timestamp
- `valid_until`: Timestamp (18-24 meses desde evaluación)
- `evaluator_notes`: Notas del evaluador

**kpi_metrics**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `phase`: Enum (foundation, ar, ap, gl, integration, governance)
- `metric_type`: Enum (dso, dpo, close_days, touchless_ap_percent)
- `baseline_value`: Valor inicial
- `current_value`: Valor actual
- `target_value`: Valor objetivo
- `unit`: Unidad de medida
- `recorded_at`: Timestamp

**audit_logs**
- `id` (PK): Identificador único
- `user_id` (FK): Referencia a usuario
- `action_type`: Enum (gate_attempt, gate_blocked, risk_detected, evidence_submitted, certification_evaluated)
- `severity`: Enum (info, warning, critical)
- `description`: Descripción de la acción
- `phase`: Fase asociada
- `metadata`: JSON con contexto adicional
- `created_at`: Timestamp

## 3. System Prompt del Agente IA

El system prompt embebido debe contener:

### Contexto de Metodología
- Definición completa de las 7 fases (Estrategia, Foundation, AR, AP, GL, Integración, Gobierno)
- Objetivos y resultados esperados por fase
- Gates de validación y criterios de aprobación
- KPIs financieros clave y cómo medirlos

### Niveles de Certificación
- Nivel 1 (Practitioner): Puede configurar AR/AP/GL estándar, ejecutar talleres, operar dashboards
- Nivel 2 (Specialist): Puede implementar módulos con IA, configurar agentes, ajustar reglas
- Nivel 3 (Lead): Puede liderar módulos en proyectos reales, aprobar configuraciones de IA
- Nivel 4 (Architect): Puede diseñar arquitectura end-to-end, definir uso de IA y APEX
- Nivel 5 (Finance IA Owner): Puede autorizar IA en producción, definir límites de automatización

### Modos de Trabajo
- **Capacitación:** Enseña conceptos, responde preguntas, proporciona ejemplos
- **Implementación:** Guía paso a paso, solicita evidencias, valida avance
- **Auditoría/Gate:** Valida criterios de Gate, bloquea avances no autorizados, explica restricciones
- **Evaluación/Certificación:** Evalúa competencia según rúbrica, emite certificaciones

### Restricciones por Nivel
- Bloquea instrucciones que excedan el nivel del usuario
- Explica claramente por qué una acción está bloqueada
- Sugiere caminos alternativos permitidos

### Lógica de Validación
- Valida Gates con criterios específicos
- Solicita evidencias requeridas
- Detecta acciones de riesgo (automatización sin gobierno, IA como "caja negra")
- Explica motivos de bloqueo de avance

## 4. Flujos de Negocio Principales

### Flujo 1: Inicio de Sesión e Identificación de Rol
1. Usuario se autentica con Manus OAuth
2. Sistema carga perfil del usuario (rol, nivel de certificación, fase actual)
3. Agente IA saluda y solicita confirmación de rol y modo de trabajo
4. Sistema registra sesión con modo y fase seleccionados

### Flujo 2: Navegación por Fases con Gates
1. Usuario en modo Implementación solicita avanzar a siguiente fase
2. Agente IA valida que todos los Gates de fase actual estén completados
3. Si hay Gates pendientes, agente explica qué falta y bloquea avance
4. Si todos los Gates están completados, agente autoriza avance
5. Sistema actualiza `phase_progress` y registra en `audit_logs`

### Flujo 3: Validación de Gates
1. Usuario declara que cumple criterios de un Gate
2. Agente IA solicita evidencias requeridas (configuraciones, screenshots, resultados)
3. Usuario carga evidencias a través de componente `EvidenceUpload`
4. Agente IA valida evidencias contra criterios del Gate
5. Si válidas, agente marca Gate como completado y notifica al propietario
6. Si inválidas, agente explica qué falta y solicita correcciones

### Flujo 4: Evaluación de Certificación
1. Usuario solicita evaluación de certificación
2. Agente IA verifica que usuario haya completado todas las fases requeridas
3. Agente IA administra evaluación según rúbrica (5 dimensiones, 80% mínimo)
4. Sistema calcula puntuación y registra en tabla `certifications`
5. Si aprobado, agente emite certificación y notifica al propietario
6. Si no aprobado, agente proporciona retroalimentación y sugiere mejoras

### Flujo 5: Detección de Riesgo y Auditoría
1. Usuario intenta acción que viola principios de gobernanza (ej: IA sin control)
2. Agente IA detecta riesgo y bloquea acción
3. Sistema registra acción de riesgo en `audit_logs` con severidad crítica
4. Sistema notifica al propietario para revisión de auditoría
5. Agente IA explica restricción y sugiere alternativa gobernada

## 5. Arquitectura Técnica

### Stack
- **Frontend:** React 19 + Tailwind 4 + shadcn/ui
- **Backend:** Express 4 + tRPC 11
- **Base de Datos:** MySQL/TiDB
- **IA:** LLM integrado (invokeLLM helper)
- **Almacenamiento:** S3 (para evidencias)
- **Autenticación:** Manus OAuth

### Componentes Principales

**Backend**
- `server/routers.ts`: Procedimientos tRPC para chat, fases, gates, certificación
- `server/db.ts`: Helpers de consulta para todas las tablas
- `server/_core/llm.ts`: Integración con LLM (ya disponible)
- `server/_core/notification.ts`: Notificaciones al propietario (ya disponible)

**Frontend**
- `client/src/pages/Chat.tsx`: Interfaz de chat conversacional
- `client/src/pages/Dashboard.tsx`: Panel ejecutivo con KPIs y progreso
- `client/src/pages/Certification.tsx`: Evaluación y certificación
- `client/src/components/ChatInterface.tsx`: Componente reutilizable de chat
- `client/src/components/PhaseProgressPanel.tsx`: Indicadores de Gates por fase
- `client/src/components/ExecutiveDashboard.tsx`: KPIs y estado de módulos
- `client/src/components/CertificationRubric.tsx`: Rúbrica de evaluación
- `client/src/components/EvidenceUpload.tsx`: Carga de evidencias

## 6. Seguridad y Gobernanza

### Control de Acceso
- Todas las operaciones verifican nivel de certificación del usuario
- Procedimientos protegidos usan `protectedProcedure`
- Agente IA bloquea acciones que excedan nivel del usuario

### Auditoría
- Todas las acciones se registran en `audit_logs`
- Evidencias se almacenan de forma inmutable en S3
- Gates completados se registran con timestamp y evidencias asociadas
- Evaluaciones de certificación se registran con puntuaciones detalladas

### Notificaciones
- Gate completado → Notificación al propietario
- Certificación aprobada → Notificación al propietario
- Acción de riesgo detectada → Notificación crítica al propietario

## 7. Fases de Implementación

### Fase 1: Base de Datos y Backend
- Crear esquema Drizzle con todas las tablas
- Generar migraciones SQL
- Implementar procedimientos tRPC
- Escribir tests para procedimientos

### Fase 2: Motor de IA
- Crear system prompt completo
- Implementar lógica de identificación de rol
- Implementar lógica de validación de Gates
- Implementar lógica de evaluación de certificación

### Fase 3: Frontend - Chat
- Crear componente `ChatInterface` con historial
- Conectar con procedimiento `chat.sendMessage`
- Renderizar respuestas en markdown
- Implementar carga de evidencias

### Fase 4: Frontend - Dashboard
- Crear componentes de progreso por fase
- Crear dashboard ejecutivo con KPIs
- Crear página de certificación
- Integrar con procedimientos tRPC

### Fase 5: Testing y Validación
- Tests de flujos por rol
- Tests de validación de Gates
- Tests de evaluación de certificación
- Validación de control de acceso

### Fase 6: Deployment
- Crear checkpoint
- Publicar plataforma
- Documentación de usuario y administración
