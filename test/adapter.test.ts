import assert from "node:assert/strict";
import { test } from "node:test";
import { PaymentRequired, TribunlClient } from "@tribunl/sdk";
import type { Verdict } from "@tribunl/sdk";
import {
  BudgetExceededError,
  TribunlCore,
  tribunlGate,
  tribunlTools,
} from "../src/index.js";

function verdict(kind: "complete" | "reject"): Verdict {
  return {
    kind: "verdict",
    verdict: kind,
    summary: kind === "complete" ? "Complete." : "Reject: claim unsupported.",
    data: { priceChargedUsd: 2, appealDeadline: "2026-12-22T00:00:00Z" },
    leaf: "0xabc",
    jobId: 42,
    taskId: "task-1",
    rubricVersion: "0.2",
    receiptUrl: "https://thetribunl.com/account/?job=42",
    evidenceBundle: {
      jobId: 42,
      evaluator: "0xEE06d152480b1D5A99047E803018F0B4B8ccd1d1",
      judgedAt: "2026-12-20T00:00:00Z",
      checks: kind === "complete"
        ? [{ id: "claims-cited", result: "pass" }]
        : [{ id: "claims-cited", result: "fail" }],
    },
  };
}

function mockCore(
  evaluateImpl: (input: unknown) => Promise<unknown>,
  options: Record<string, unknown> = {},
) {
  const calls: unknown[] = [];
  const client = new TribunlClient({ apiKey: "test" });
  Object.assign(client, {
    evaluate: async (input: unknown) => {
      calls.push(input);
      return evaluateImpl(input);
    },
    precedent: async () => ({
      denominator: { searched: 628, matched: 120, complete: 0, reject: 120 },
      results: [{
        id: "v1", rubric: "core", outcome: "reject",
        checks: [{ id: "claims-cited", result: "fail" }],
        reason_excerpt: "Claim had no citation.",
        judged_at: "2026-12-19",
        receipt_url: "https://thetribunl.com/verdicts/",
      }],
    }),
    reputation: async (agentId: string) => ({ agentId, verdicts: 3 }),
  });
  return { core: new TribunlCore({ client, ...options }), calls };
}

const ARGS = {
  brief: "Write a cited memo.",
  deliverable: "Memo with citation [S1].",
  jobValueUsd: 100,
  checklist: "core",
};

test("tools exist and api key is not a tool argument", () => {
  const { core } = mockCore(async () => verdict("complete"));
  const tools = tribunlTools({ core });
  assert.deepEqual(Object.keys(tools).sort(), [
    "tribunlEvaluate", "tribunlPrecedentCheck", "tribunlReputation",
  ]);
  const schema = JSON.stringify(
    (tools.tribunlEvaluate as { inputSchema: unknown }).inputSchema,
  );
  assert.equal(schema.includes("apiKey"), false);
});

test("precedent check normalizes with denominator", async () => {
  const { core } = mockCore(async () => verdict("complete"));
  const tools = tribunlTools({ core });
  const out = await tools.tribunlPrecedentCheck.execute!(
    { checklist: "core", failureType: "claims-cited" },
    { toolCallId: "1", messages: [] } as never,
  ) as Record<string, unknown>;
  assert.equal((out["denominator"] as Record<string, unknown>)["searched"], 628);
  const results = out["results"] as Record<string, unknown>[];
  assert.deepEqual(results[0]?.["failed_checks"], ["claims-cited"]);
  assert.match(String(out["what_to_avoid"]), /evidence/);
});

test("complete releases, reject holds", async () => {
  const ok = mockCore(async () => verdict("complete"));
  const a = await ok.core.evaluate(ARGS);
  assert.equal(a["decision"], "release");
  assert.equal(a["receipt_url"], "https://thetribunl.com/account/?job=42");
  const bad = mockCore(async () => verdict("reject"));
  const b = await bad.core.evaluate(ARGS);
  assert.equal(b["decision"], "hold");
  assert.deepEqual(b["failed_checks"], ["claims-cited"]);
});

test("house checklist maps to job type, no rubric sent", async () => {
  const { core, calls } = mockCore(async () => verdict("complete"));
  await core.evaluate(ARGS);
  const input = calls[0] as Record<string, unknown>;
  assert.equal(input["jobType"], "research");
  assert.equal("rubric" in input, false);
});

test("author checklist sends rubric", async () => {
  const { core, calls } = mockCore(async () => verdict("complete"));
  await core.evaluate({ ...ARGS, checklist: "author/slug@1.0.0" });
  assert.equal((calls[0] as Record<string, unknown>)["rubric"],
    "author/slug@1.0.0");
});

test("payment required holds with checkout and task", async () => {
  const client = new TribunlClient({ apiKey: "test" });
  const { core } = mockCore(async () =>
    new PaymentRequired(client, "task-9", "https://checkout.example", "$2.00", {}));
  const out = await core.evaluate(ARGS);
  assert.equal(out["status"], "payment_required");
  assert.equal(out["decision"], "hold");
  assert.equal(out["task_id"], "task-9");
});

test("dedupe returns cached verdict without recharge", async () => {
  const { core, calls } = mockCore(async () => verdict("complete"));
  await core.evaluate(ARGS);
  const again = await core.evaluate(ARGS);
  assert.equal(calls.length, 1);
  assert.equal(again["cached"], true);
  assert.equal(core.verdictsUsed, 1);
});

test("budget and price cap block before any call", async () => {
  const { core, calls } = mockCore(async () => verdict("complete"),
    { maxVerdictsPerRun: 1 });
  await core.evaluate(ARGS);
  await assert.rejects(
    core.evaluate({ ...ARGS, deliverable: "Different work." }),
    BudgetExceededError,
  );
  assert.equal(calls.length, 1);
  const capped = mockCore(async () => verdict("complete"),
    { maxPriceUsd: 1 });
  await assert.rejects(capped.core.evaluate(ARGS), BudgetExceededError);
  assert.equal(capped.calls.length, 0);
});

test("reputation returns badge urls", async () => {
  const { core } = mockCore(async () => verdict("complete"));
  const out = await core.reputation("vault-007");
  assert.equal(out["badge_url"],
    "https://a2a.thetribunl.com/badge/vault-007.svg");
});

test("gate approves complete, denies reject and error, skips ungated", async () => {
  const input = { brief: "b", deliverable: "d", jobValueUsd: 100 };
  const ok = mockCore(async () => verdict("complete"));
  const gateOk = tribunlGate({
    core: ok.core, gateTools: ["releasePayment"], finality: "immediate",
  });
  const approved = await gateOk({
    toolCall: { toolName: "releasePayment", input },
  }) as { type: string };
  assert.equal(approved.type, "approved");
  assert.equal(await gateOk({
    toolCall: { toolName: "otherTool", input },
  }), "not-applicable");

  const bad = mockCore(async () => verdict("reject"));
  const gateBad = tribunlGate({ core: bad.core, gateTools: ["releasePayment"] });
  const denied = await gateBad({
    toolCall: { toolName: "releasePayment", input },
  }) as { type: string; reason: string };
  assert.equal(denied.type, "denied");
  assert.match(denied.reason, /claims-cited/);

  const err = mockCore(async () => { throw new Error("bridge down"); });
  const gateErr = tribunlGate({ core: err.core, gateTools: ["releasePayment"] });
  const held = await gateErr({
    toolCall: { toolName: "releasePayment", input },
  }) as { type: string };
  assert.equal(held.type, "denied");

  const missing = await gateOk({
    toolCall: { toolName: "releasePayment", input: {} },
  }) as { type: string };
  assert.equal(missing.type, "denied");
});
