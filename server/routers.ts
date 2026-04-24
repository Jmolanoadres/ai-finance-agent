import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";
import { 
  createSession, 
  addChatMessage, 
  getSessionMessages,
  getPhaseProgress,
  updatePhaseProgress,
  getGatesByPhase,
  completeGate,
  getGateCompletions,
  submitEvidence,
  getEvidenceByPhase,
  createCertification,
  getCertification,
  updateKpiMetric,
  getKpiMetrics,
  logAuditAction
} from "./db";
import AGENT_SYSTEM_PROMPT from "./agentSystemPrompt";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  chat: router({
    sendMessage: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        userMessage: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = ctx.user;
        if (!user) throw new Error("Unauthorized");

        try {
          await addChatMessage(input.sessionId, "user", input.userMessage);

          const contextInfo = {
            role: user.financeRole || "practitioner",
            level: user.certificationLevel || "none",
            mode: user.currentMode || "training",
            phase: user.currentPhase || "strategy",
          };

          const messages = await getSessionMessages(input.sessionId);
          const conversationHistory = messages.map(msg => ({
            role: msg.role === "user" ? "user" as const : "assistant" as const,
            content: msg.content,
          }));

          const systemMessage = `${AGENT_SYSTEM_PROMPT}

## CONTEXTO DEL USUARIO ACTUAL
- **Rol:** ${contextInfo.role}
- **Nivel de Certificación:** ${contextInfo.level}
- **Modo de Trabajo:** ${contextInfo.mode}
- **Fase Actual:** ${contextInfo.phase}

Responde siempre considerando el nivel de certificación del usuario.`;

          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemMessage },
              ...conversationHistory,
              { role: "user", content: input.userMessage },
            ] as any,
          });

          const assistantMessage = typeof response.choices[0]?.message?.content === 'string' 
            ? response.choices[0].message.content 
            : "No response from AI";

          await addChatMessage(input.sessionId, "assistant", assistantMessage, { context: contextInfo });

          const riskDetected = detectRiskAction(input.userMessage, contextInfo);
          if (riskDetected) {
            await logAuditAction(user.id, "risk_detected", "critical", `Risk: ${riskDetected.description}`, contextInfo.phase);
            await notifyOwner({
              title: "🚨 Acción de Riesgo Detectada",
              content: `Usuario ${user.name} intentó: ${riskDetected.description}`,
            });
          }

          return { message: assistantMessage, riskDetected: !!riskDetected };
        } catch (error) {
          console.error("Error in chat:", error);
          throw error;
        }
      }),

    getHistory: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getSessionMessages(input.sessionId);
      }),
  }),

  session: router({
    create: protectedProcedure
      .input(z.object({
        mode: z.enum(["training", "implementation", "audit", "certification"]),
        phase: z.enum(["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        const result = await createSession(ctx.user.id, input.mode, input.phase);
        await logAuditAction(ctx.user.id, "gate_attempt", "info", `Session: ${input.mode}/${input.phase}`, input.phase);
        return result;
      }),
  }),

  phase: router({
    getProgress: protectedProcedure
      .input(z.object({ phase: z.string() }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getPhaseProgress(ctx.user.id, input.phase);
      }),

    updateProgress: protectedProcedure
      .input(z.object({
        phase: z.string(),
        status: z.enum(["not_started", "in_progress", "completed", "blocked"]),
        gatesCompleted: z.number(),
        gatesTotal: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        if (ctx.user.certificationLevel === "none" || ctx.user.certificationLevel === "level_1") {
          throw new Error("Insufficient certification level");
        }
        return await updatePhaseProgress(ctx.user.id, input.phase, input.status, input.gatesCompleted, input.gatesTotal);
      }),
  }),

  gate: router({
    getByPhase: protectedProcedure
      .input(z.object({ phase: z.string() }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getGatesByPhase(input.phase);
      }),

    complete: protectedProcedure
      .input(z.object({
        gateId: z.number(),
        evidenceIds: z.array(z.number()),
        validationNotes: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        if (ctx.user.certificationLevel === "none") throw new Error("Insufficient certification level");

        const result = await completeGate(ctx.user.id, input.gateId, input.evidenceIds, input.validationNotes);
        await logAuditAction(ctx.user.id, "gate_attempt", "info", `Gate ${input.gateId} completed`);
        await notifyOwner({
          title: "✅ Gate Completado",
          content: `${ctx.user.name} completó Gate ${input.gateId}`,
        });
        return result;
      }),

    getCompletions: protectedProcedure
      .query(async ({ ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getGateCompletions(ctx.user.id);
      }),
  }),

  evidence: router({
    submit: protectedProcedure
      .input(z.object({
        phase: z.string(),
        evidenceType: z.enum(["configuration", "screenshot", "result", "document", "kpi_metric"]),
        title: z.string(),
        description: z.string(),
        fileUrl: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await submitEvidence(ctx.user.id, input.phase, input.evidenceType, input.title, input.description, input.fileUrl);
      }),

    getByPhase: protectedProcedure
      .input(z.object({ phase: z.string() }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getEvidenceByPhase(ctx.user.id, input.phase);
      }),
  }),

  certification: router({
    evaluate: protectedProcedure
      .input(z.object({
        certificationLevel: z.string(),
        rubricScores: z.object({
          functional_oracle: z.number(),
          applied_ia: z.number(),
          governance_control: z.number(),
          architecture: z.number(),
          business_communication: z.number(),
        }),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        const result = await createCertification(ctx.user.id, input.certificationLevel, input.rubricScores);
        const cert = await getCertification(ctx.user.id, input.certificationLevel);
        if (cert?.status === "passed") {
          await notifyOwner({
            title: "🎓 Certificación Aprobada",
            content: `${ctx.user.name} aprobó ${input.certificationLevel} con ${cert.score}%`,
          });
        }
        return result;
      }),

    getStatus: protectedProcedure
      .input(z.object({ certificationLevel: z.string() }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getCertification(ctx.user.id, input.certificationLevel);
      }),
  }),

  kpi: router({
    updateMetric: protectedProcedure
      .input(z.object({
        phase: z.string().optional(),
        metricType: z.enum(["dso", "dpo", "close_days", "touchless_ap_percent"]),
        baselineValue: z.number(),
        currentValue: z.number(),
        targetValue: z.number(),
        unit: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await updateKpiMetric(ctx.user.id, input.phase || null, input.metricType, input.baselineValue, input.currentValue, input.targetValue, input.unit);
      }),

    getMetrics: protectedProcedure
      .query(async ({ ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await getKpiMetrics(ctx.user.id);
      }),
  }),

  audit: router({
    logAction: protectedProcedure
      .input(z.object({
        actionType: z.enum(["gate_attempt", "gate_blocked", "risk_detected", "evidence_submitted", "certification_evaluated"]),
        severity: z.enum(["info", "warning", "critical"]),
        description: z.string(),
        phase: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Unauthorized");
        return await logAuditAction(ctx.user.id, input.actionType, input.severity, input.description, input.phase);
      }),
  }),
});

export type AppRouter = typeof appRouter;

function detectRiskAction(message: string, context: any): { description: string } | null {
  const patterns = [
    { pattern: /automatizar|automation|without.*govern|sin.*gobierno/i, risk: "Automatización sin gobernanza" },
    { pattern: /caja negra|black box|no.*explicable/i, risk: "IA como caja negra" },
    { pattern: /saltar.*fase|skip.*phase|bypass/i, risk: "Intento de saltar fases" },
    { pattern: /excepción|exception|override/i, risk: "Excepción no autorizada" },
  ];

  for (const { pattern, risk } of patterns) {
    if (pattern.test(message)) return { description: risk };
  }
  return null;
}
