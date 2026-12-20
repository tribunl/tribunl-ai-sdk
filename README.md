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

`tribunlGate` is a `toolApproval` policy. Named tools run only
on a complete verdict. Reject, payment required, budget spent,
missing work, and every error deny. Fail closed.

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
  }),
  prompt: "Review the delivered memo, then release payment.",
});
```

The gate reads `brief`, `deliverable`, and `jobValueUsd` from
the gated tool input. Pass static `brief` and `deliverable`, or
an `extract` function, when your tool input uses other fields.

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
