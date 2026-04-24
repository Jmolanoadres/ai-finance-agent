import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, sessions, chatMessages, phaseProgress, gates, gateCompletions, evidenceRegistry, certifications, kpiMetrics, auditLogs } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// AI-Driven Finance Method helpers

export async function createSession(userId: number, mode: string, phase: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(sessions).values({
    userId,
    mode: mode as any,
    phase: phase as any,
  });
}

export async function addChatMessage(sessionId: number, role: string, content: string, metadata?: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(chatMessages).values({
    sessionId,
    role: role as any,
    content,
    metadata,
  });
}

export async function getSessionMessages(sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId));
}

export async function getPhaseProgress(userId: number, phase: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(phaseProgress)
    .where(and(eq(phaseProgress.userId, userId), eq(phaseProgress.phase, phase as any)))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function updatePhaseProgress(userId: number, phase: string, status: string, gatesCompleted: number, gatesTotal: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getPhaseProgress(userId, phase);
  
  if (existing) {
    return await db.update(phaseProgress)
      .set({
        status: status as any,
        gatesCompleted,
        gatesTotal,
      })
      .where(eq(phaseProgress.id, existing.id));
  } else {
    return await db.insert(phaseProgress).values({
      userId,
      phase: phase as any,
      status: status as any,
      gatesCompleted,
      gatesTotal,
      startedAt: new Date(),
    });
  }
}

export async function getGatesByPhase(phase: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(gates).where(eq(gates.phase, phase as any));
}

export async function completeGate(userId: number, gateId: number, evidenceIds: number[], validationNotes: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(gateCompletions).values({
    userId,
    gateId,
    evidenceIds: evidenceIds as any,
    validationNotes,
  });
}

export async function getGateCompletions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(gateCompletions).where(eq(gateCompletions.userId, userId));
}

export async function submitEvidence(userId: number, phase: string, evidenceType: string, title: string, description: string, fileUrl?: string, metadata?: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(evidenceRegistry).values({
    userId,
    phase: phase as any,
    evidenceType: evidenceType as any,
    title,
    description,
    fileUrl,
    metadata,
  });
}

export async function getEvidenceByPhase(userId: number, phase: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(evidenceRegistry)
    .where(and(eq(evidenceRegistry.userId, userId), eq(evidenceRegistry.phase, phase as any)));
}

export async function createCertification(userId: number, certificationLevel: string, rubricScores: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const score = calculateCertificationScore(rubricScores);
  const status = score >= 80 ? 'passed' : 'failed';
  const validUntil = new Date();
  validUntil.setMonth(validUntil.getMonth() + 18);
  
  return await db.insert(certifications).values({
    userId,
    certificationLevel: certificationLevel as any,
    status: status as any,
    score,
    rubricScores,
    evaluatedAt: new Date(),
    validUntil,
  });
}

export async function getCertification(userId: number, certificationLevel: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(certifications)
    .where(and(eq(certifications.userId, userId), eq(certifications.certificationLevel, certificationLevel as any)))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function updateKpiMetric(userId: number, phase: string | null, metricType: string, baselineValue: number, currentValue: number, targetValue: number, unit: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(kpiMetrics).values({
    userId,
    phase: phase as any,
    metricType: metricType as any,
    baselineValue,
    currentValue,
    targetValue,
    unit,
  });
}

export async function getKpiMetrics(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(kpiMetrics).where(eq(kpiMetrics.userId, userId));
}

export async function logAuditAction(userId: number, actionType: string, severity: string, description: string, phase?: string, metadata?: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(auditLogs).values({
    userId,
    actionType: actionType as any,
    severity: severity as any,
    description,
    phase: phase as any,
    metadata,
  });
}

// Helper function to calculate certification score
function calculateCertificationScore(rubricScores: any): number {
  const weights = {
    functional_oracle: 0.25,
    applied_ia: 0.25,
    governance_control: 0.20,
    architecture: 0.15,
    business_communication: 0.15,
  };
  
  let totalScore = 0;
  for (const [key, weight] of Object.entries(weights)) {
    const score = rubricScores[key] || 0;
    totalScore += score * (weight as number);
  }
  
  return Math.round(totalScore);
}
