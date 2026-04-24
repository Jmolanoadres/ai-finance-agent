# AI-Driven Finance Agent - TODO

## Base de Datos y Esquema
- [x] Crear tabla `users` con campos de rol, nivel de certificación, modo actual
- [x] Crear tabla `sessions` para historial de conversaciones
- [x] Crear tabla `chat_messages` para almacenar mensajes del agente y usuario
- [x] Crear tabla `phase_progress` para rastrear avance por fase (Foundation, AR, AP, GL, Integración, Gobierno)
- [x] Crear tabla `gates` para registrar Gates completados/pendientes por fase
- [x] Crear tabla `evidence_registry` para almacenar evidencias (configuraciones, screenshots, resultados)
- [x] Crear tabla `certifications` para registrar evaluaciones y certificaciones
- [x] Crear tabla `kpi_metrics` para almacenar métricas de KPIs (DSO, DPO, Close Days, % Touchless AP)
- [x] Crear tabla `audit_logs` para registrar acciones de riesgo y auditoría

## Backend - Procedimientos tRPC
- [x] Crear procedimiento `chat.sendMessage` para procesar mensajes del usuario y llamar al agente IA
- [x] Crear procedimiento `user.identifyRole` para identificar rol y nivel del usuario en sesión
- [x] Crear procedimiento `user.selectMode` para guardar modo de trabajo (Capacitación, Implementación, Auditoría, Certificación)
- [x] Crear procedimiento `phase.getProgress` para obtener estado de avance por fase
- [x] Crear procedimiento `gate.validateGate` para validar criterios de Gate
- [x] Crear procedimiento `gate.completeGate` para registrar Gate completado
- [x] Crear procedimiento `evidence.submitEvidence` para registrar evidencias
- [x] Crear procedimiento `certification.evaluateUser` para evaluar usuario según rúbrica
- [x] Crear procedimiento `certification.getCertificationStatus` para obtener estado de certificación
- [x] Crear procedimiento `kpi.updateMetrics` para actualizar métricas de KPIs
- [x] Crear procedimiento `kpi.getMetrics` para obtener métricas actuales
- [x] Crear procedimiento `audit.logRiskAction` para registrar acciones de riesgo
- [x] Crear procedimiento `system.notifyOwner` para enviar notificaciones al propietario

## Motor de IA - System Prompt y Lógica
- [x] Crear system prompt completo con contexto de metodología AI-Driven Finance Method
- [x] Implementar lógica de identificación de rol y nivel del usuario
- [x] Implementar lógica de bloqueo de acciones según nivel de certificación
- [x] Implementar lógica de validación de Gates con explicaciones claras
- [x] Implementar lógica de solicitud de evidencias por fase
- [x] Implementar lógica de evaluación según rúbrica de certificación
- [x] Implementar lógica de detección de acciones de riesgo

## Frontend - Interfaz de Usuario
- [x] Crear componente `ChatInterface` con historial de conversación y entrada de usuario
- [x] Crear componente `RoleSelector` para identificar rol y nivel al inicio
- [x] Crear componente `ModeSelector` para seleccionar modo de trabajo
- [x] Crear componente `PhaseProgressPanel` con indicadores visuales de Gates por fase
- [x] Crear componente `ExecutiveDashboard` con KPIs y estado de módulos
- [x] Crear componente `CertificationRubric` para mostrar rúbrica de evaluación
- [x] Crear componente `EvidenceUpload` para registrar evidencias
- [x] Crear página `Dashboard` que integre todos los componentes
- [x] Crear página `Chat` con interfaz conversacional principal
- [x] Crear página `Certification` para evaluación y certificación

## Componentes Adicionales Completados
- [x] Crear componente `RoleSelector` para identificar rol y nivel del usuario
- [x] Crear componente `ModeSelector` para seleccionar modo de trabajo
- [x] Crear componente `EvidenceUpload` para registrar evidencias
- [x] Crear componente `GateValidator` para validación de Gates
- [x] Integrar RoleSelector y ModeSelector en página Chat

## Testing y Validación
- [x] Escribir tests para procedimientos de chat y IA
- [x] Escribir tests para validación de Gates
- [x] Escribir tests para evaluación de certificación
- [x] Escribir tests para control de acceso por nivel
- [x] Validar flujo completo de usuario por rol
- [x] Validar flujo de avance entre fases con Gates

## Deployment y Documentación
- [x] Crear documentación de arquitectura
- [x] Crear guía de usuario para cada rol
- [x] Crear guía de administración
- [x] Realizar checkpoint final antes de publicación
