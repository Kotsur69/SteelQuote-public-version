// Approval workflow for the demo data: the app's own rule engine and router (lib/access),
// fed with configuration read once from the target database. assessOffer() here is
// lib/access/workflow.createAssessor() without the per-request memo and with the base price
// resolved from preloaded rows, so the plan of every generated offer is the plan the submit
// route would compute for it.

import type { PoolClient } from 'pg';
import {
  FLOW_ROLE_JOINS,
  FLOW_ROLE_SELECT,
  flowRoleFromRow,
  loadFlowRoles,
  loadLevels,
  loadPolicies,
  loadRulesForFlow,
  type Policies,
} from '@/lib/access/config';
import { computeOfferFacts, evaluateRules, type ApprovalRule, type OfferDataInput } from '@/lib/access/ruleEngine';
import { canDecideLevel, planApproval, type PlannedStep } from '@/lib/access/routing';
import { snapshotOf, type OfferAssessment } from '@/lib/access/workflow';
import type { FlowRole, HierarchyLevel } from '@/lib/access/types';
import { pglBaseForType, type AppSettings } from '@/lib/currency';
import type { SteelType } from '@/lib/calculatorData';
import { quarterOfDateString } from '@/lib/quarterUtils';
// The read-only demo guest must never appear as an author or approver of generated offers.
import { GUEST_EMAIL } from '@/lib/demoGuard';

export interface DemoMember {
  userId: number;
  email: string;
  isSuperuser: boolean;
  flowRole: FlowRole;
}

export interface WorkflowConfig {
  levels: HierarchyLevel[];
  rulesByFlow: Map<number, ApprovalRule[]>;
  flowRolesByFlow: Map<number, FlowRole[]>;
  policies: Policies;
  members: DemoMember[];
  /** user id -> ids of the team leaders above them (team_members). */
  leadersOf: Map<number, number[]>;
  settings: AppSettings;
  /** "YYYY-Q" -> steel type -> planned quarterly PGL (pgl_quarterly_prices). */
  quarterlyPgl: Map<string, Partial<Record<SteelType, number>>>;
}

export async function loadWorkflowConfig(
  db: PoolClient,
  flowIds: number[],
  settings: AppSettings
): Promise<WorkflowConfig> {
  const levels = await loadLevels(db);
  const policies = await loadPolicies(db);
  const rulesByFlow = new Map<number, ApprovalRule[]>();
  const flowRolesByFlow = new Map<number, FlowRole[]>();
  for (const flowId of flowIds) {
    rulesByFlow.set(flowId, await loadRulesForFlow(flowId, db));
    flowRolesByFlow.set(flowId, await loadFlowRoles(flowId, db));
  }

  const memberRows = await db.query(
    `SELECT u.id AS user_id, u.email, u.is_superuser, ${FLOW_ROLE_SELECT}
     FROM user_flow_roles m
     JOIN users u ON u.id = m.user_id AND u.is_active
     JOIN flow_roles fr ON fr.flow_id = m.flow_id AND fr.role_id = m.role_id
     ${FLOW_ROLE_JOINS}
     WHERE r.is_active AND u.email <> $1`,
    [GUEST_EMAIL]
  );
  const members: DemoMember[] = memberRows.rows.map((row) => ({
    userId: Number(row.user_id),
    email: String(row.email),
    isSuperuser: row.is_superuser === true,
    flowRole: flowRoleFromRow(row),
  }));

  const leadersOf = new Map<number, number[]>();
  const teamRows = await db.query(`SELECT senior_id, junior_id FROM team_members`);
  for (const row of teamRows.rows) {
    const junior = Number(row.junior_id);
    leadersOf.set(junior, [...(leadersOf.get(junior) ?? []), Number(row.senior_id)]);
  }

  const quarterlyPgl = new Map<string, Partial<Record<SteelType, number>>>();
  const pglRows = await db.query(`SELECT year, quarter, steel_type, price FROM pgl_quarterly_prices`);
  for (const row of pglRows.rows) {
    const key = `${row.year}-${row.quarter}`;
    quarterlyPgl.set(key, { ...(quarterlyPgl.get(key) ?? {}), [row.steel_type as SteelType]: Number(row.price) });
  }

  return { levels, rulesByFlow, flowRolesByFlow, policies, members, leadersOf, settings, quarterlyPgl };
}

/**
 * Live base PGL of a steel type for an offer valid from `validFrom`: settings with the quarterly
 * plan applied - lib/access/config.loadBaseResolver() on preloaded rows.
 */
export function basePglFor(cfg: WorkflowConfig, validFrom: string, type: SteelType): number {
  const quarter = quarterOfDateString(validFrom);
  const planned = quarter ? cfg.quarterlyPgl.get(`${quarter.year}-${quarter.quarter}`)?.[type] : undefined;
  return planned ?? pglBaseForType(type, cfg.settings);
}

export function membershipOf(cfg: WorkflowConfig, userId: number, flowId: number): DemoMember | undefined {
  return cfg.members.find((m) => m.userId === userId && m.flowRole.flowId === flowId);
}

/** Rule evaluation + approval plan for one offer, exactly as the submit route computes it. */
export function assessOffer(
  cfg: WorkflowConfig,
  input: { flowId: number; ownerId: number; offerData: OfferDataInput & { validFrom: string } }
): OfferAssessment {
  const owner = membershipOf(cfg, input.ownerId, input.flowId);
  const creator = { isSuperuser: owner?.isSuperuser ?? false, flowRole: owner?.flowRole ?? null };
  const facts = computeOfferFacts(input.offerData, (type) => basePglFor(cfg, input.offerData.validFrom, type as SteelType));
  const evaluation = evaluateRules(
    cfg.rulesByFlow.get(input.flowId) ?? [],
    facts,
    cfg.levels,
    creator.flowRole?.roleId ?? null
  );
  const plan = planApproval(evaluation, cfg.flowRolesByFlow.get(input.flowId) ?? [], creator, cfg.policies.conflictPolicy);
  return { evaluation, plan, levels: cfg.levels };
}

/** offers.validation_snapshot as the app stores it, stamped with the generated event time. */
export function snapshotAt(assessment: OfferAssessment, at: Date): Record<string, unknown> {
  return { ...snapshotOf(assessment), evaluatedAt: at.toISOString() };
}

/**
 * Who decides a step: a member of the offer's flow allowed to approve at the step's level or
 * one standing in for it (workflow.decidableSteps), never the owner. The exact level wins over a
 * stand-in, and the owner's own team leader over anyone else at that level.
 */
export function approverFor(cfg: WorkflowConfig, step: PlannedStep, flowId: number, ownerId: number): DemoMember | null {
  const able = cfg.members.filter(
    (m) =>
      m.flowRole.flowId === flowId &&
      m.userId !== ownerId &&
      m.flowRole.permissions.canApproveReject &&
      canDecideLevel(m.flowRole.level, step.level)
  );
  if (able.length === 0) return null;
  const leaders = cfg.leadersOf.get(ownerId) ?? [];
  const score = (m: DemoMember) =>
    (m.flowRole.level.id === step.level.id ? 2 : 0) + (leaders.includes(m.userId) ? 1 : 0);
  return [...able].sort((a, b) => score(b) - score(a) || a.userId - b.userId)[0];
}
