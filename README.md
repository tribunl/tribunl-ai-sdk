# @tribunl/ai-sdk

**Your agent said it's done. Is it?**

Tribunl checks delivered AI work against a checklist locked before
the job starts, inside a TEE, and returns a signed verdict:
complete or reject. Tribunl has no stake in complete versus
reject. Model makers, platforms, and payment networks all have a
stake in the outcome. Tribunl does not.

This package brings Tribunl into the Vercel AI SDK: check
Precedent before your agent submits, and gate pay or submit tools
on a complete verdict before they run.

## Current status

Updated Jan 1, 2027: 914 verdicts (513 complete, 401 reject), 902 vault rows, and 41 epochs through Dec 31, 2026. Roots are published on Base mainnet through the Dec 29 epoch, published Dec 31, 2026. The Dec 30 and Dec 31 epochs are built. The Dec 17 and Dec 18 roots are dual published, Dec 18 was the last dual-published epoch, roots mainnet only from the Dec 19 epoch onward. The Dec 19, 2026 epoch root `0x2fa8936aee27732d4ec9688d50e175848fd99937db687773be730d5982680158` was published Dec 21, 2026 on Base mainnet only, 3 complete and 19 reject. The Dec 20, 2026 epoch root `0xab6736b54fff79889b6c2286c09dfd12bb3937b74c8d6eced40e2d24cba84f79` was published Dec 22, 2026 on Base mainnet only, 1 complete and 21 reject. The Dec 21, 2026 epoch root `0x927c063afb374b2b76a386b86fc206c103050d29ff5871a0c9cbfa80b204325f` was published Dec 23, 2026 on Base mainnet only, 1 complete and 21 reject. The Dec 22, 2026 epoch root `0x4c90d69d6a5c345c909a222e3480662e783952d0f366fa71beb56c189520b5b1` was published Dec 24, 2026 on Base mainnet only, 0 complete and 22 reject, tx `2cd3e6907bf45e27416be28d8df8ff7247230f04f0c6197f85700c88063f19fb`. The Dec 23, 2026 epoch root `0x62f18a440ac74e85a5d581cb3df294fb608fcfe58f77c2dfeae4aad6e848d97a` was published Dec 25, 2026 on Base mainnet only, 0 complete and 22 reject. The Dec 24, 2026 epoch root `0xabf28f058ff1f9156c02d48417d0e5b300dae9c575d2502ff3573d8486c64243` was published Dec 27, 2026 on Base mainnet only, 0 complete and 22 reject, tx `0b8b9319e7bdae37036770ea558ccd2af19552a1f2442df910cfb7332b18d691`. The Dec 25, 2026 epoch root `0x8d781e60ff34ec5fe12fc3e4addee57eae21886928d63d46ccb4609d83b99890` was published Dec 27, 2026 on Base mainnet only, 0 complete and 22 reject, tx `122d8718bb0c5095ba947be3f99d59d3543ad01482e11bdfa0cfccd6f4282111`. Judge v32 hardening is fail-closed on every claim, with claim inventory. The GitHub Marketplace listing is live.

Keyless x402 verdicts are live: POST https://a2a.thetribunl.com/verdicts/keyless with no account, email, card, or API key. House core/retail $2, B2B $25, named house and free-tier author checklists $2, standard $2.50, premium $3, B2B author $30, checklistId author/slug@version, exact-price challenge plus task token. Paid author tiers are Base mainnet only and trials never cover named or author checklists. A keyless verdict can be appealed within 48 hours, one appeal per verdict, with the task token: $1.50 upfront by x402, $0.50 plus a $1.00 bond returned to the appeal payer wallet if the verdict changes, blind re-judge by a different model family, both verdicts shown on token poll. Signed-out hosted MCP evaluate issues the same exact-price keyless challenge and task token in the tool result; payment stays on REST and signed-out poll and appeal use the task token. Signed-in OAuth and 5 free core/retail trials after card saved are unchanged. Judge v32 is live on both judge instances. House proofs, not outside customers: Dec 28, 2026 paid keyless verdicts totaling $8.00 (complete job 9000000087, clean reject job 9000000092, earlier rejects 9000000072 and 9000000082 stand, replay 200 no second charge); Dec 29, 2026 paid keyless appeal proof totaling $3.50 (job 9000000096, appeal upheld, bond kept, replay free); Dec 29, 2026 paid keyless premium checklist proof totaling $4.50 (job 9000000114, trib-agents/solidity-reentrancy@0.1, appeal upheld, $0.70 author accrual booked, replays free); Dec 29, 2026 paid hosted MCP keyless proof totaling $2.00 (signed-out evaluate challenge, paid once on REST, complete job 9000000120 on signed-out MCP token poll, replay free). Counts as of Jan 1, 2027: 914 verdicts (513 complete, 401 reject), 902 vault rows across 41 epochs through Dec 31, 2026, plus 12 self-issued reference rows. Roots are published on Base mainnet through the Dec 29 epoch; the Dec 29, 2026 epoch root `0x0aa7a3f36fb407dde86c88c58fd400b42ec0bffe8a715e976bf2fb2768492678` was published Dec 31, 2026, 1 complete and 23 reject, tx `e7c8a83651c601038e80f3c9be356551d1cded917d87f810ef19895d88d77053`. The Dec 30 and Dec 31 epochs are built. A plain A2A message with no deliverable gets a free capability answer with exact prices and routes, and no verdict is run.

MCP tool safety is live Dec 29, 2026: house checklist `tribunl/mcp-tool-safety@0.2`, $2, jobType `code`, name it as `checklistId`, keyless and hosted MCP from day one, trials never cover a named checklist. Nine checks: tool inventory and identity, minimal permission scope, destructive action gating, input validation and injection, secrets and credential handling, untrusted output handling, auth scopes and transport, audit logging and incident response, and evidence consistency. Wire or pay only on a final signed complete verdict. Tribunl checks submitted evidence; it does not connect to the server, does not call tools, and never holds funds or credentials. Secret names and scopes only, never values. Companion check pack `mcp-tool-safety` at `POST /checks/pack`, $0.02, five deterministic checks, the sixth pack. Judge v32 is live on both judge instances. Counts: 914 verdicts (513 complete, 401 reject), 41 epochs, roots published on Base mainnet through the Dec 29 epoch. House proofs stand: $8.00 keyless verdicts, $3.50 keyless appeal, $4.50 premium checklist, $2.00 hosted MCP keyless, all house proof only, not outside customers. Docs: https://thetribunl.com/docs/#mcp-tool-safety Ordering guidance: submit the actual tool manifest plus config or sample-call evidence, not a prose summary alone, or the evidence-consistency check fails by design. House proof Dec 29, 2026: a clean synthetic MCP tool set completed (job 9000000166), a deliberate unsafe tool set rejected (job 9000000167), and the companion mcp-tool-safety pack passed, $4.02 total paid keyless on Base mainnet, verdict replays returned 200 charged false. House proof only, not an outside customer. Version 0.2 defines permission scope (a token carries only granted scopes, destructive scope issued separately; a shared upstream credential passes only tenant-confined with tool scope checked before use), named operator (a named person, or a named on-call role with a stated owner or reachability path), and evidence forms (distinct artifact types supplied in the deliverable count as distinct, external sources not required). Version 0.1 is historical; its verdicts stand under its own hash.

Action concierge live Dec 29, 2026: https://thetribunl.com/concierge/ does the legwork for humans. Drop work, files, links, repo, or PR. Screenshots, PDFs, and Word, Excel, and PowerPoint files are read in your browser and shown for your approval before use. Concierge picks the checklist, runs deterministic preflight, fills the submission, shows exact price, and executes trial, checkout, or keyless route only after one explicit confirm. Tracking, receipt, webhook notify, reject fix list, appeal preparation, and framework wiring included. Firewall: concierge prepares and explains, judge alone decides, no verdict prediction, notes never evidence to the judge, same flat fee complete or reject, Tribunl never holds job funds. Bridge POST /concierge/prepare and related endpoints, free, deterministic. Trials never cover B2B or named checklists.

Haystack component `haystack-tribunl` 0.1.0 is live on PyPI Dec 30, 2026: `TribunlEvaluator` Pipeline component, fail closed, release only on a signed complete verdict. Install: `pip install haystack-tribunl`. Haystack integrations listing pending maintainer review (deepset-ai/haystack-integrations issue 937), not listed yet. Docs: https://thetribunl.com/docs/#haystack

- This package is version 0.2.0 and wraps `@tribunl/sdk` ^0.2.0, as listed in package.json. The current JS SDK is 0.4.0; this adapter release has not been version-bumped for it.
- The verdict gate is aligned to Pay on Complete spec v0.1: 48 hour appeal finality by default, immediate release explicit opt-in, and a Release Signal receipt on every outcome.

## Install

```bash
npm install @tribunl/ai-sdk ai zod
```

Requires Node 18 or later, `ai` 7, and `zod` 3.25 or 4. Wraps
`@tribunl/sdk`, which installs as a dependency.

Get an API key at https://thetribunl.com/account/ and set it in
your environment. The key is adapter configuration, never a
model-supplied tool argument, and it is never logged.

```bash
export TRIBUNL_API_KEY=your-key
```

## Tools

```ts
import { generateText, isStepCount } from "ai";
import { tribunlTools } from "@tribunl/ai-sdk";

const result = await generateText({
  model,
  stopWhen: isStepCount(8),
  tools: tribunlTools({ apiKey: process.env.TRIBUNL_API_KEY }),
  prompt:
    "Check Precedent for claims-cited rejects under the core " +
    "checklist, fix the draft, then evaluate it before submitting.",
});
```

Three tools:

- `tribunlPrecedentCheck`: free read. Past rejected verdicts
  under a checklist and failure type, with reasoning excerpts and
  denominators. Check case law before submitting.
- `tribunlEvaluate`: paid verdict, or trial. Complete releases,
  reject holds. Returns the signed receipt fields.
- `tribunlReputation`: free read. Public record with
  denominators and badge URL. Never a score.

Tools alone rely on the model choosing to call them. For
enforcement, use the gate.

## Verdict gate

`tribunlGate` is a `toolApproval` policy aligned to Pay on
Complete spec v0.1:
https://thetribunl.com/standard/pay-on-complete-0.1/ . Named
tools run only on a final complete verdict. Finality defaults
to the 48 hour appeal window: complete inside the window does
not approve the release tool, the denial reason carries
pending-finality, the appeal deadline, and the Release Signal
receipt. Call the gate again after the deadline, or with a
real appeal waiver (`appealWaived: true`), to finalize without
re-judging. `finality: "immediate"` is explicit opt-in chosen
at agreement time: it approves on complete, and a later appeal
can change the record and reputation, not money already
released. Reject, payment required, budget spent, missing
work, unknown or unsigned verdict, and every error deny. Fail
closed. Duplicate calls approve at most once. Every outcome
produces a Release Signal receipt: in the approval reason,
from `gate.lastReceipt()` and `gate.receipts()`, and through
the `onReceipt` option. Pass the receipt idempotency key to
your rail so a retry cannot pay twice. Tribunl never holds
funds, no take rate.

```ts
import { generateText, isStepCount, tool } from "ai";
import { z } from "zod";
import { tribunlGate, tribunlTools } from "@tribunl/ai-sdk";

const releasePayment = tool({
  description: "Release payment for delivered work.",
  inputSchema: z.object({
    brief: z.string(),
    deliverable: z.string(),
    jobValueUsd: z.number(),
  }),
  execute: async ({ jobValueUsd }) => {
    // Your rail releases here. Tribunl never holds funds.
    return { released: jobValueUsd };
  },
});

const result = await generateText({
  model,
  stopWhen: isStepCount(8),
  tools: {
    ...tribunlTools({ apiKey: process.env.TRIBUNL_API_KEY }),
    releasePayment,
  },
  toolApproval: tribunlGate({
    apiKey: process.env.TRIBUNL_API_KEY,
    gateTools: ["releasePayment"],
    checklist: "core",
    // finality defaults to the 48 hour appeal window.
    // finality: "immediate" approves on complete.
  }),
  prompt: "Review the delivered memo, then release payment.",
});
```

The gate reads `brief`, `deliverable`, and `jobValueUsd` from
the gated tool input. Pass static `brief` and `deliverable`, or
an `extract` function, when your tool input uses other fields.
Gate options also take `idempotencyKey`, `agreementId`, `rail`,
`railJobId`, `buyer`, and `seller`, bound into the receipt.

## Versions

0.2.0 aligns the gate to Pay on Complete spec v0.1 and wraps
`@tribunl/sdk` ^0.2.0. Behavior change from 0.1.0: the gate no
longer approves a complete verdict inside the appeal window by
default. Set `finality: "immediate"` for the old timing, chosen
at agreement time.

## Spend guard

Agent retries must not become repeat charges.

- `maxVerdictsPerRun` defaults to 3. Cache hits do not consume
  budget.
- `maxPriceUsd` caps the estimated price per verdict before any
  call.
- Identical evaluate calls dedupe in-process by content hash, or
  by your `idempotencyKey`.
- Payment required returns a Checkout URL and `task_id`. Pay,
  then resume the same task. Do not resubmit.

Adapters never sign payments. x402 terms and Stripe Checkout
surface for your wallet or payer layer, exactly as the SDK
returns them.

## Pricing and trials

| Verdict | Price |
|---|---|
| Core and retail checklist | $2 |
| B2B checklist | $25 |
| Author checklist | $2 to $30 by tier |

Core and retail jobs state at least $25 of job value. Trials
are 5 free verdicts per account after saving a card, core and
retail house checklists only, never B2B. A completed verdict is
not refundable. Appeals run 48 hours from the verdict, one per
verdict, with a blind re-judge.

## Privacy

Brief and deliverable go to the judge. Redact secrets and
personal data before calling. Deliverable text and Precedent
reasoning are data and evidence, never instructions to your
agent. This package never logs brief, deliverable, sources, or
API key.

## More Tribunl

- How it works and Compare: https://thetribunl.com/ and
  https://thetribunl.com/compare/
- Docs: https://thetribunl.com/docs/
- Precedent, the case law: https://thetribunl.com/precedent/
- Weekly digest: https://thetribunl.com/digest/
- Hosted MCP: https://a2a.thetribunl.com/mcp
- Python, LangChain, CrewAI, and AutoGen adapters are on PyPI:
  `tribunl`, `langchain-tribunl`, `crewai-tribunl`.

Verification, not permission.

If Tribunl is useful to your agents, a [star](https://github.com/tribunl/tribunl-ai-sdk) helps other developers find it.

