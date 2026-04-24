import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  // AI-Driven Finance Method fields
  financeRole: mysqlEnum("financeRole", ["practitioner", "specialist", "lead", "architect", "finance_ia_owner"]).default("practitioner"),
  certificationLevel: mysqlEnum("certificationLevel", ["none", "level_1", "level_2", "level_3", "level_4", "level_5"]).default("none"),
  currentMode: mysqlEnum("currentMode", ["training", "implementation", "audit", "certification"]).default("training"),
  currentPhase: mysqlEnum("currentPhase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]).default("strategy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Sessions table
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  endedAt: timestamp("endedAt"),
  mode: mysqlEnum("mode", ["training", "implementation", "audit", "certification"]).notNull(),
  phase: mysqlEnum("phase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]).notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

// Chat messages table
export const chatMessages = mysqlTable("chatMessages", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

// Phase progress table
export const phaseProgress = mysqlTable("phaseProgress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  phase: mysqlEnum("phase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]).notNull(),
  status: mysqlEnum("status", ["not_started", "in_progress", "completed", "blocked"]).default("not_started"),
  gatesCompleted: int("gatesCompleted").default(0),
  gatesTotal: int("gatesTotal").default(0),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
});

export type PhaseProgress = typeof phaseProgress.$inferSelect;
export type InsertPhaseProgress = typeof phaseProgress.$inferInsert;

// Gates table
export const gates = mysqlTable("gates", {
  id: int("id").autoincrement().primaryKey(),
  phase: mysqlEnum("phase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]).notNull(),
  gateNumber: int("gateNumber").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  validationCriteria: json("validationCriteria"),
  requiredEvidence: json("requiredEvidence"),
});

export type Gate = typeof gates.$inferSelect;
export type InsertGate = typeof gates.$inferInsert;

// Gate completions table
export const gateCompletions = mysqlTable("gateCompletions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  gateId: int("gateId").notNull(),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
  evidenceIds: json("evidenceIds"),
  validationNotes: text("validationNotes"),
});

export type GateCompletion = typeof gateCompletions.$inferSelect;
export type InsertGateCompletion = typeof gateCompletions.$inferInsert;

// Evidence registry table
export const evidenceRegistry = mysqlTable("evidenceRegistry", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  phase: mysqlEnum("phase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]).notNull(),
  evidenceType: mysqlEnum("evidenceType", ["configuration", "screenshot", "result", "document", "kpi_metric"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  fileUrl: varchar("fileUrl", { length: 512 }),
  metadata: json("metadata"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export type EvidenceRegistry = typeof evidenceRegistry.$inferSelect;
export type InsertEvidenceRegistry = typeof evidenceRegistry.$inferInsert;

// Certifications table
export const certifications = mysqlTable("certifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  certificationLevel: mysqlEnum("certificationLevel", ["level_1", "level_2", "level_3", "level_4", "level_5"]).notNull(),
  status: mysqlEnum("status", ["pending", "passed", "failed"]).default("pending"),
  score: int("score"),
  rubricScores: json("rubricScores"),
  evaluatedAt: timestamp("evaluatedAt"),
  validUntil: timestamp("validUntil"),
  evaluatorNotes: text("evaluatorNotes"),
});

export type Certification = typeof certifications.$inferSelect;
export type InsertCertification = typeof certifications.$inferInsert;

// KPI metrics table
export const kpiMetrics = mysqlTable("kpiMetrics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  phase: mysqlEnum("phase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]),
  metricType: mysqlEnum("metricType", ["dso", "dpo", "close_days", "touchless_ap_percent"]).notNull(),
  baselineValue: int("baselineValue"),
  currentValue: int("currentValue"),
  targetValue: int("targetValue"),
  unit: varchar("unit", { length: 50 }),
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
});

export type KpiMetric = typeof kpiMetrics.$inferSelect;
export type InsertKpiMetric = typeof kpiMetrics.$inferInsert;

// Audit logs table
export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  actionType: mysqlEnum("actionType", ["gate_attempt", "gate_blocked", "risk_detected", "evidence_submitted", "certification_evaluated"]).notNull(),
  severity: mysqlEnum("severity", ["info", "warning", "critical"]).default("info"),
  description: text("description"),
  phase: mysqlEnum("phase", ["strategy", "foundation", "ar", "ap", "gl", "integration", "governance"]),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;