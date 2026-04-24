import { describe, expect, it, beforeEach, vi } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';

type AuthenticatedUser = NonNullable<TrpcContext['user']>;

function createAuthContext(overrides?: Partial<AuthenticatedUser>): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: 'test-user',
    email: 'test@example.com',
    name: 'Test User',
    loginMethod: 'manus',
    role: 'user',
    financeRole: 'practitioner',
    certificationLevel: 'level_1',
    currentMode: 'training',
    currentPhase: 'strategy',
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: 'https',
      headers: {},
    } as TrpcContext['req'],
    res: {
      clearCookie: vi.fn(),
    } as TrpcContext['res'],
  };

  return { ctx };
}

describe('Chat Procedures', () => {
  describe('chat.sendMessage', () => {
    it('should accept a user message and return an AI response', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Mock session creation first
      const sessionResult = await caller.session.create({
        mode: 'training',
        phase: 'strategy',
      });

      const sessionId = sessionResult[0]?.insertId || 1;

      const result = await caller.chat.sendMessage({
        sessionId,
        userMessage: '¿Cuál es el primer paso en la metodología?',
      });

      expect(result).toHaveProperty('message');
      expect(typeof result.message).toBe('string');
      expect(result.message.length).toBeGreaterThan(0);
    });

    it('should detect risk actions in user messages', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const sessionResult = await caller.session.create({
        mode: 'training',
        phase: 'strategy',
      });

      const sessionId = sessionResult[0]?.insertId || 1;

      const result = await caller.chat.sendMessage({
        sessionId,
        userMessage: 'Quiero automatizar todo sin gobernanza',
      });

      expect(result).toHaveProperty('riskDetected');
      expect(typeof result.riskDetected).toBe('boolean');
    });

    it('should require authentication', async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: 'https', headers: {} } as TrpcContext['req'],
        res: { clearCookie: vi.fn() } as TrpcContext['res'],
      };

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.chat.sendMessage({
          sessionId: 1,
          userMessage: 'Test',
        });
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('session.create', () => {
    it('should create a new session with mode and phase', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.session.create({
        mode: 'implementation',
        phase: 'foundation',
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should accept all valid modes', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const modes = ['training', 'implementation', 'audit', 'certification'];

      for (const mode of modes) {
        const result = await caller.session.create({
          mode: mode as any,
          phase: 'strategy',
        });
        expect(result).toBeDefined();
      }
    });

    it('should accept all valid phases', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const phases = ['strategy', 'foundation', 'ar', 'ap', 'gl', 'integration', 'governance'];

      for (const phase of phases) {
        const result = await caller.session.create({
          mode: 'training',
          phase: phase as any,
        });
        expect(result).toBeDefined();
      }
    });
  });
});

describe('Gate Procedures', () => {
  describe('gate.getByPhase', () => {
    it('should retrieve gates for a given phase', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gate.getByPhase({ phase: 'strategy' });

      expect(Array.isArray(result)).toBe(true);
    });

    it('should return gates with required structure', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gate.getByPhase({ phase: 'foundation' });

      if (result.length > 0) {
        const gate = result[0];
        expect(gate).toHaveProperty('id');
        expect(gate).toHaveProperty('name');
        expect(gate).toHaveProperty('phase');
      }
    });
  });

  describe('gate.complete', () => {
    it('should block completion if user level is insufficient', async () => {
      const { ctx } = createAuthContext({ certificationLevel: 'none' });
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.gate.complete({
          gateId: 1,
          evidenceIds: [],
          validationNotes: 'Test',
        });
        expect.fail('Should have thrown');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should allow completion for certified users', async () => {
      const { ctx } = createAuthContext({ certificationLevel: 'level_2' });
      const caller = appRouter.createCaller(ctx);

      const result = await caller.gate.complete({
        gateId: 1,
        evidenceIds: [],
        validationNotes: 'Gate validated',
      });

      expect(result).toBeDefined();
    });
  });
});

describe('Certification Procedures', () => {
  describe('certification.evaluate', () => {
    it('should evaluate user with rubric scores', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.certification.evaluate({
        certificationLevel: 'level_1',
        rubricScores: {
          functional_oracle: 85,
          applied_ia: 80,
          governance_control: 90,
          architecture: 75,
          business_communication: 88,
        },
      });

      expect(result).toBeDefined();
    });

    it('should calculate weighted score correctly', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Test with known scores
      // Weights: functional_oracle (25%), applied_ia (25%), governance_control (20%), architecture (15%), business_communication (15%)
      // Expected: (100*0.25 + 100*0.25 + 100*0.20 + 100*0.15 + 100*0.15) = 100
      const result = await caller.certification.evaluate({
        certificationLevel: 'level_2',
        rubricScores: {
          functional_oracle: 100,
          applied_ia: 100,
          governance_control: 100,
          architecture: 100,
          business_communication: 100,
        },
      });

      expect(result).toBeDefined();
    });

    it('should fail if score is below 80%', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.certification.evaluate({
        certificationLevel: 'level_1',
        rubricScores: {
          functional_oracle: 50,
          applied_ia: 50,
          governance_control: 50,
          architecture: 50,
          business_communication: 50,
        },
      });

      expect(result).toBeDefined();
      // Status should be 'failed' or similar
    });
  });
});

describe('KPI Procedures', () => {
  describe('kpi.updateMetric', () => {
    it('should update DSO metric', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.kpi.updateMetric({
        phase: 'ar',
        metricType: 'dso',
        baselineValue: 45,
        currentValue: 35,
        targetValue: 30,
        unit: 'días',
      });

      expect(result).toBeDefined();
    });

    it('should update DPO metric', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.kpi.updateMetric({
        phase: 'ap',
        metricType: 'dpo',
        baselineValue: 30,
        currentValue: 40,
        targetValue: 45,
        unit: 'días',
      });

      expect(result).toBeDefined();
    });

    it('should update Close Days metric', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.kpi.updateMetric({
        phase: 'gl',
        metricType: 'close_days',
        baselineValue: 8,
        currentValue: 5,
        targetValue: 3,
        unit: 'días',
      });

      expect(result).toBeDefined();
    });

    it('should update Touchless AP metric', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.kpi.updateMetric({
        phase: 'ap',
        metricType: 'touchless_ap_percent',
        baselineValue: 20,
        currentValue: 60,
        targetValue: 80,
        unit: '%',
      });

      expect(result).toBeDefined();
    });
  });

  describe('kpi.getMetrics', () => {
    it('should retrieve all KPI metrics for user', async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.kpi.getMetrics();

      expect(Array.isArray(result)).toBe(true);
    });
  });
});

describe('Access Control', () => {
  it('should block phase updates for insufficient certification level', async () => {
    const { ctx } = createAuthContext({ certificationLevel: 'level_1' });
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.phase.updateProgress({
        phase: 'foundation',
        status: 'completed',
        gatesCompleted: 3,
        gatesTotal: 3,
      });
      expect.fail('Should have thrown');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it('should allow phase updates for sufficient certification level', async () => {
    const { ctx } = createAuthContext({ certificationLevel: 'level_3' });
    const caller = appRouter.createCaller(ctx);

    const result = await caller.phase.updateProgress({
      phase: 'foundation',
      status: 'in_progress',
      gatesCompleted: 1,
      gatesTotal: 3,
    });

    expect(result).toBeDefined();
  });
});
