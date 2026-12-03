// Workflow history of one generated offer version: which status it reached and the trail the
// app's routes would have left behind on the way (submit -> approve/reject -> send -> client
// decision). Mirrors app/api/offers/[id]/{submit,approve,reject,send,decision}/route.ts:
// the same columns are filled, with the same people, in the same order.

import type { OfferAssessment } from '@/lib/access/workflow';
import { canDecideLevel, type PlannedStep } from '@/lib/access/routing';
import { APPROVAL_COMMENTS, OTHER_LOST_NOTES, REJECTION_REASONS, WON_NOTES } from './catalog';
import type { Rng } from './random';
import { approverFor, snapshotAt, type WorkflowConfig } from './workflow';

export type OfferStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'sent';
export type ClientDecision = 'pending' | 'won' | 'lost';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
// Sends happen well inside the approval validity (app_settings.approval_validity_hours, 48h).
const MAX_SEND_AFTER_APPROVAL_H = 30;
// Lost reasons a salesperson would try to win back with a cheaper or faster new round.
export const RENEGOTIABLE_REASONS = new Set(['price', 'lead_time', 'payment_terms', 'competitor']);

export interface StepSpec {
  track: 'chain' | 'parallel';
  levelId: number;
  requiredLevelId: number;
  status: 'pending' | 'approved' | 'rejected' | 'superseded';
  decidedBy: number | null;
  decidedAt: Date | null;
  comment: string | null;
  createdAt: Date;
}

export interface LifecycleResult {
  status: OfferStatus;
  updatedAt: Date;
  reviewedBy: number | null;
  reviewedAt: Date | null;
  rejectionReason: string | null;
  sentAt: Date | null;
  sentBy: number | null;
  decision: ClientDecision;
  decisionAt: Date | null;
  decisionBy: number | null;
  decisionNote: string | null;
  decisionReason: string | null;
  validationSnapshot: Record<string, unknown> | null;
  steps: StepSpec[];
}

export interface LifecycleInput {
  cfg: WorkflowConfig;
  rng: Rng;
  flowId: number;
  ownerId: number;
  createdAt: Date;
  /** Exclusive upper bound for every event: the start of the anchor day. */
  anchor: Date;
  assessment: OfferAssessment;
  /** Average item margin, used to tilt the client's decision (cheaper offers win more). */
  avgMarginPct: number;
  lostReasons: readonly (readonly [string, number])[];
  /** Forces the final status (used for the draft a later version was edited from). */
  forceStatus?: OfferStatus;
}

/** Status mix by age of the version: fresh offers are still in progress, old ones were sent. */
function pickStatus(rng: Rng, ageDays: number, needsApproval: boolean): OfferStatus {
  const review = needsApproval ? 2.5 : 0;
  const directApproval = needsApproval ? 1 : 0.4;
  const weights: [OfferStatus, number][] =
    ageDays <= 2
      ? [['draft', 0.3], ['pending_review', 0.35 * review], ['approved', 0.12 * directApproval], ['rejected', 0.05 * review], ['sent', 0.18]]
      : ageDays <= 10
        ? [['draft', 0.12], ['pending_review', 0.1 * review], ['approved', 0.05 * directApproval], ['rejected', 0.1 * review], ['sent', 0.63]]
        : [['draft', 0.05], ['pending_review', 0.012 * review], ['approved', 0.01 * directApproval], ['rejected', 0.07 * review], ['sent', 0.85]];
  return rng.weighted(weights);
}

function makeClock(anchor: Date) {
  const limit = anchor.getTime() - 5 * 60 * 1000;
  return (from: Date, minHours: number, maxHours: number, rng: Rng): Date => {
    const target = from.getTime() + rng.range(minHours, maxHours) * HOUR_MS;
    return new Date(Math.max(from.getTime(), Math.min(target, limit)));
  };
}

function pendingSteps(plan: PlannedStep[], at: Date): StepSpec[] {
  return plan.map((s) => ({
    track: s.track,
    levelId: s.level.id,
    requiredLevelId: s.requiredLevel.id,
    status: 'pending',
    decidedBy: null,
    decidedAt: null,
    comment: null,
    createdAt: at,
  }));
}

/**
 * Approves steps the way approvers click: each approver approves every pending step they may
 * decide in one action (approve route: decidableSteps). Returns the last approval or null when
 * a step has nobody able to decide it.
 */
function approveSteps(
  input: LifecycleInput,
  plan: PlannedStep[],
  steps: StepSpec[],
  start: Date,
  stopAfter: number,
  clock: ReturnType<typeof makeClock>
): { by: number; at: Date } | null {
  let last: { by: number; at: Date } | null = null;
  let at = start;
  let actions = 0;
  for (let i = 0; i < plan.length && actions < stopAfter; i++) {
    if (steps[i].status !== 'pending') continue;
    const approver = approverFor(input.cfg, plan[i], input.flowId, input.ownerId);
    if (!approver) return null;
    at = clock(at, 1, 26, input.rng);
    const comment = input.rng.chance(0.3) ? input.rng.pick(APPROVAL_COMMENTS) : null;
    plan.forEach((step, j) => {
      if (steps[j].status === 'pending' && canDecideLevel(approver.flowRole.level, step.level)) {
        steps[j] = { ...steps[j], status: 'approved', decidedBy: approver.userId, decidedAt: at, comment };
      }
    });
    last = { by: approver.userId, at };
    actions++;
  }
  return last;
}

function decide(input: LifecycleInput, sentAt: Date, clock: ReturnType<typeof makeClock>): Pick<
  LifecycleResult, 'decision' | 'decisionAt' | 'decisionBy' | 'decisionNote' | 'decisionReason'
> {
  const { rng } = input;
  const daysSinceSent = (input.anchor.getTime() - sentAt.getTime()) / DAY_MS;
  const pendingChance = daysSinceSent < 5 ? 0.8 : daysSinceSent < 30 ? 0.35 : 0.08;
  if (rng.chance(pendingChance)) {
    return { decision: 'pending', decisionAt: null, decisionBy: null, decisionNote: null, decisionReason: null };
  }
  const decisionAt = clock(sentAt, 12, Math.min(40, Math.max(1, daysSinceSent)) * 24, rng);
  const winChance = Math.min(0.7, Math.max(0.2, 0.37 + (8.5 - input.avgMarginPct) * 0.035));
  if (rng.chance(winChance)) {
    const note = rng.chance(0.4) ? rng.pick(WON_NOTES) : null;
    return { decision: 'won', decisionAt, decisionBy: input.ownerId, decisionNote: note, decisionReason: null };
  }
  const reason = rng.weighted(input.lostReasons);
  const note = reason === 'other' ? rng.pick(OTHER_LOST_NOTES) : null;
  return { decision: 'lost', decisionAt, decisionBy: input.ownerId, decisionNote: note, decisionReason: reason };
}

/** Plays one offer version through the workflow up to a status picked for its age. */
export function runLifecycle(input: LifecycleInput): LifecycleResult {
  const { rng, assessment, createdAt, anchor } = input;
  const clock = makeClock(anchor);
  const plan = assessment.plan.steps;
  const needsApproval = plan.length > 0;
  const ageDays = (anchor.getTime() - createdAt.getTime()) / DAY_MS;
  const status = assessment.plan.blocked ? 'draft' : input.forceStatus ?? pickStatus(rng, ageDays, needsApproval);

  const result: LifecycleResult = {
    status,
    updatedAt: createdAt,
    reviewedBy: null,
    reviewedAt: null,
    rejectionReason: null,
    sentAt: null,
    sentBy: null,
    decision: 'pending',
    decisionAt: null,
    decisionBy: null,
    decisionNote: null,
    decisionReason: null,
    validationSnapshot: null,
    steps: [],
  };
  if (status === 'draft') return result;

  // Sent straight from draft: no step was needed, the send route stores the evaluation.
  if (status === 'sent' && !needsApproval) {
    const sentAt = clock(createdAt, 0.2, 72, rng);
    const decision = decide(input, sentAt, clock);
    return {
      ...result,
      sentAt,
      sentBy: input.ownerId,
      validationSnapshot: snapshotAt(assessment, sentAt),
      updatedAt: decision.decisionAt ?? sentAt,
      ...decision,
    };
  }

  const submitAt = clock(createdAt, 0.3, 20, rng);
  const snapshot = snapshotAt(assessment, submitAt);
  if (!needsApproval) {
    // 'approved' without steps: submit approved it straight away (nothing to validate).
    return { ...result, status: 'approved', validationSnapshot: snapshot, updatedAt: submitAt };
  }

  const steps = pendingSteps(plan, submitAt);
  if (status === 'rejected') {
    const rejecter = approverFor(input.cfg, plan[0], input.flowId, input.ownerId);
    if (!rejecter) return { ...result, status: 'pending_review', validationSnapshot: snapshot, steps, updatedAt: submitAt };
    const at = clock(submitAt, 1, 30, rng);
    const reason = rng.pick(REJECTION_REASONS);
    const decided = steps.map((s, i) =>
      canDecideLevel(rejecter.flowRole.level, plan[i].level)
        ? { ...s, status: 'rejected' as const, decidedBy: rejecter.userId, decidedAt: at, comment: reason }
        : { ...s, status: 'superseded' as const }
    );
    return {
      ...result,
      validationSnapshot: snapshot,
      steps: decided,
      reviewedBy: rejecter.userId,
      reviewedAt: at,
      rejectionReason: reason,
      updatedAt: at,
    };
  }

  // In review, sometimes with the first of two approvers already done.
  const approvals = status === 'pending_review' ? (plan.length > 1 && rng.chance(0.35) ? 1 : 0) : plan.length;
  const last = approvals > 0 ? approveSteps(input, plan, steps, submitAt, approvals, clock) : null;
  const done = steps.every((s) => s.status === 'approved');
  if (status === 'pending_review' || !done || !last) {
    return {
      ...result,
      status: 'pending_review',
      validationSnapshot: snapshot,
      steps,
      reviewedBy: last?.by ?? null,
      reviewedAt: last?.at ?? null,
      updatedAt: last?.at ?? submitAt,
    };
  }

  const approved = { ...result, validationSnapshot: snapshot, steps, reviewedBy: last.by, reviewedAt: last.at, updatedAt: last.at };
  if (status === 'approved') return approved;

  const sentAt = clock(last.at, 0.5, MAX_SEND_AFTER_APPROVAL_H, rng);
  const decision = decide(input, sentAt, clock);
  return { ...approved, status: 'sent', sentAt, sentBy: input.ownerId, updatedAt: decision.decisionAt ?? sentAt, ...decision };
}
