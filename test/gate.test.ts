import assert from "node:assert/strict";
import { test } from "node:test";
import { PaymentRequired, PollTimeoutError, TribunlClient } from "@tribunl/sdk";
import type { Verdict } from "@tribunl/sdk";
import { TribunlCore, tribunlGate } from "../src/index.js";

// Pay on Complete spec v0.1 conformance, gate-applicable items.
// Mock judge only: no network, no spend. Item 11 (release
// callback throws) is not gate-applicable because the gated
// tool is the release step; the gate analogue, approval
// consumed exactly once with no re-approval, is item 5/6.

const KEY = "gate-test-secret-key";
const JUDGED = "2026-12-20T00:00:00.000Z";
const JUDGED_MS = Date.parse(JUDGED);
const DEADLINE_MS = JUDGED_MS + 48 * 60 * 60 * 1000;
const INPUT = { brief: "b", deliverable: "d", jobValueUsd: 100 };

interface Spec {
  verdict?: string;
  leaf?: string | null;
  signer?: string | null;
}

function verdict(spec: Spec = {}): Verdict {
  const kind = spec.verdict ?? "complete";
  return {
    kind: "verdict",
    verdict: kind,
    summary: `${kind}.`,
    data: {
      priceChargedUsd: 2,
      appealDeadline: new Date(DEADLINE_MS).toISOString(),
    },
    leaf: spec.leaf === undefined ? "0xabc" : spec.leaf,
    jobId: 42,
    taskId: "task-1",
    rubricVersion: "0.2",
    receiptUrl: "https://thetribunl.com/account/?job=42",
    evidenceBundle: {
      jobId: 42,
      evaluator: spec.signer === undefined
        ? "0xEE06d152480b1D5A99047E803018F0B4B8ccd1d1" : spec.signer,
      judgedAt: JUDGED,
      checks: kind === "complete"
        ? [{ id: "claims-cited", result: "pass" }]
        : [{ id: "claims-cited", result: "fail" }],
    },
  } as unknown as Verdict;
}

function mockGate(
  impl: (input: unknown) => Promise<unknown>,
  gateOptions: Record<string, unknown> = {},
  coreOptions: Record<string, unknown> = {},
) {
  const calls: unknown[] = [];
  const client = new TribunlClient({ apiKey: KEY });
  Object.assign(client, {
    evaluate: async (input: unknown) => {
      calls.push(input);
      return impl(input);
    },
  });
  const core = new TribunlCore({ client, apiKey: KEY, ...coreOptions });
  const gate = tribunlGate({
    core, gateTools: ["releasePayment"], now: () => JUDGED_MS,
    ...gateOptions,
  } as never);
  const call = (input: unknown = INPUT) =>
    gate({ toolCall: { toolName: "releasePayment", input } }) as
      Promise<{ type: string; reason: string }>;
  return { core, gate, calls, call };
}

test("1 complete immediate approves once with full receipt", async () => {
  const { call, gate } = mockGate(async () => verdict(),
    { finality: "immediate" });
  const out = await call();
  assert.equal(out.type, "approved");
  assert.match(out.reason, /pending|released/);
  const receipt = gate.lastReceipt()!;
  assert.equal(receipt.specVersion, "0.1");
  assert.equal(receipt.state, "released");
  assert.equal(receipt.releaseState, "released");
  assert.equal(receipt.verdict, "complete");
  assert.equal(receipt.finality, "immediate");
  assert.ok(receipt.idempotencyKey.length > 0);
  assert.ok(receipt.deliverableHash.length > 0);
});

test("2 reject holds with failed checks and receipt", async () => {
  const { call, gate } = mockGate(async () => verdict({ verdict: "reject" }),
    { finality: "immediate" });
  const out = await call();
  assert.equal(out.type, "denied");
  assert.match(out.reason, /claims-cited/);
  assert.equal(gate.lastReceipt()!.state, "held");
  assert.equal(gate.lastReceipt()!.reason, "reject");
});

test("3 complete inside appeal window pending, finalize after deadline", async () => {
  let now = JUDGED_MS;
  const { call, calls, gate } = mockGate(async () => verdict(),
    { now: () => now });
  const held = await call();
  assert.equal(held.type, "denied");
  assert.match(held.reason, /pending-finality/);
  assert.match(held.reason, /Appeal deadline/);
  assert.equal(gate.lastReceipt()!.state, "pending-finality");
  assert.equal(gate.lastReceipt()!.reason, "appeal-window");
  const again = await call();
  assert.equal(again.type, "denied");
  now = DEADLINE_MS;
  const approved = await call();
  assert.equal(approved.type, "approved");
  assert.equal(calls.length, 1);
});

test("4 appeal waiver finalizes inside the window", async () => {
  const { call, calls } = mockGate(async () => verdict());
  assert.equal((await call()).type, "denied");
  const waived = mockGate(async () => verdict(), { appealWaived: true });
  assert.equal((await waived.call()).type, "approved");
  assert.equal(calls.length, 1);
});

test("5 duplicate sequential approves at most once", async () => {
  const { call, calls } = mockGate(async () => verdict(),
    { finality: "immediate" });
  assert.equal((await call()).type, "approved");
  const dup = await call();
  assert.equal(dup.type, "denied");
  assert.match(dup.reason, /already approved/);
  assert.equal(calls.length, 1);
});

test("6 duplicate concurrent judges once, approves once", async () => {
  const { call, calls } = mockGate(async () => verdict(),
    { finality: "immediate" });
  const [a, b] = await Promise.all([call(), call()]);
  assert.deepEqual([a.type, b.type].sort(), ["approved", "denied"]);
  assert.equal(calls.length, 1);
});

test("7 payment required holds with checkout and receipt", async () => {
  const client = new TribunlClient({ apiKey: KEY });
  const { call, gate } = mockGate(async () =>
    new PaymentRequired(client, "task-9", "https://checkout.example", "$2.00", {}));
  const out = await call();
  assert.equal(out.type, "denied");
  assert.match(out.reason, /checkout\.example/);
  assert.equal(gate.lastReceipt()!.reason, "payment-required");
});

test("8 judge error and poll timeout hold", async () => {
  const err = mockGate(async () => { throw new Error("bridge down"); });
  const a = await err.call();
  assert.equal(a.type, "denied");
  assert.equal(err.gate.lastReceipt()!.reason, "error");
  const timeout = mockGate(async () => {
    throw new PollTimeoutError("poll timed out");
  });
  const b = await timeout.call();
  assert.equal(b.type, "denied");
  assert.equal(timeout.gate.lastReceipt()!.reason, "timeout");
});

test("9 unknown verdict holds", async () => {
  const { call, gate } = mockGate(async () => verdict({ verdict: "maybe" }),
    { finality: "immediate" });
  assert.equal((await call()).type, "denied");
  assert.equal(gate.lastReceipt()!.reason, "unknown-verdict");
});

test("10 unsigned verdict holds, missing leaf or signer", async () => {
  const noLeaf = mockGate(async () => verdict({ leaf: null }),
    { finality: "immediate" });
  assert.equal((await noLeaf.call()).type, "denied");
  assert.equal(noLeaf.gate.lastReceipt()!.reason, "unsigned-verdict");
  const noSigner = mockGate(async () => verdict({ signer: null }),
    { finality: "immediate" });
  assert.equal((await noSigner.call()).type, "denied");
  assert.equal(noSigner.gate.lastReceipt()!.reason, "unsigned-verdict");
});

test("12 validation errors deny with receipt, no judging", async () => {
  const { call, calls, gate } = mockGate(async () => verdict(),
    { finality: "immediate" });
  for (const input of [
    {},
    { brief: "b" },
    { brief: "b", deliverable: "d" },
    { brief: "b", deliverable: "d", jobValueUsd: 1 },
  ]) {
    assert.equal((await call(input)).type, "denied");
    assert.ok(gate.lastReceipt());
  }
  assert.equal(calls.length, 0);
  const badChecklist = mockGate(async () => verdict(),
    { finality: "immediate", checklist: "nonsense" });
  assert.equal((await badChecklist.call()).type, "denied");
  assert.equal(badChecklist.calls.length, 0);
  const badFinality = mockGate(async () => verdict(),
    { finality: "whenever" });
  assert.equal((await badFinality.call()).type, "denied");
  assert.equal(badFinality.calls.length, 0);
});

test("13 revised deliverable under new key judges again", async () => {
  let n = 0;
  const { call, calls } = mockGate(async () => {
    n += 1;
    return verdict({ verdict: n === 1 ? "reject" : "complete" });
  }, { finality: "immediate" });
  assert.equal((await call()).type, "denied");
  const revised = await call({ ...INPUT, deliverable: "d revised" });
  assert.equal(revised.type, "approved");
  assert.equal(calls.length, 2);
});

test("14 api key never in reason, receipt, or error", async () => {
  const { call, gate } = mockGate(async () => {
    throw new Error(`bridge rejected key ${KEY}`);
  });
  const out = await call();
  assert.equal(out.type, "denied");
  assert.equal(out.reason.includes(KEY), false);
  assert.equal(JSON.stringify(gate.receipts()).includes(KEY), false);
  const ok = mockGate(async () => verdict(), { finality: "immediate" });
  const approved = await ok.call();
  assert.equal(approved.reason.includes(KEY), false);
});

test("budget and price caps hold before judging, receipt present", async () => {
  const capped = mockGate(async () => verdict(),
    { finality: "immediate" }, { maxPriceUsd: 1 });
  assert.equal((await capped.call()).type, "denied");
  assert.equal(capped.calls.length, 0);
  assert.ok(capped.gate.lastReceipt());
  const budget = mockGate(async () => verdict(),
    { finality: "immediate" }, { maxVerdictsPerRun: 1 });
  assert.equal((await budget.call()).type, "approved");
  const second = await budget.call({ ...INPUT, deliverable: "other" });
  assert.equal(second.type, "denied");
  assert.equal(budget.calls.length, 1);
});

test("onReceipt fires every outcome, ungated untouched", async () => {
  const seen: string[] = [];
  const { gate } = mockGate(async () => verdict(),
    { onReceipt: (r: { state: string }) => seen.push(r.state) });
  await gate({ toolCall: { toolName: "releasePayment", input: INPUT } });
  assert.deepEqual(seen, ["pending-finality"]);
  assert.equal(await gate({
    toolCall: { toolName: "other", input: INPUT },
  }), "not-applicable");
  assert.deepEqual(seen, ["pending-finality"]);
});
