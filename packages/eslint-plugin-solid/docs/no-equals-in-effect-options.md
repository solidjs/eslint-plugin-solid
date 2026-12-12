<!-- doc-gen HEADER -->
# solid/no-equals-in-effect-options
Disallow an `equals` option on `createEffect`, `createRenderEffect`, or `createTrackedEffect`, which is silently ignored.
This rule is **off** by default.

[View source](../src/rules/no-equals-in-effect-options.ts) · [View tests](../test/rules/no-equals-in-effect-options.test.ts)
<!-- end-doc-gen -->

Solid 2.0 `EffectOptions` has no `equals` field. Passing one is silently ignored — the effect still re-runs whenever a tracked read changes. When you need equality gating, put a `createMemo` in front and pass that memo into the effect.

```js
// ❌ equals is ignored on effects
createEffect(
  () => n() > 0,
  (on) => startTimer(on),
  { equals: (a, b) => a === b }
);

// ✅ equality gating belongs on a memo
const positive = createMemo(() => n() > 0);
createEffect(positive, (on) => startTimer(on));
```

This rule is Solid 2-only (`settings.solid.version >= 2`) and is enabled as an error in the `v2` and `v2-strict` configs.

<!-- doc-gen OPTIONS -->
<!-- end-doc-gen -->

<!-- doc-gen CASES -->
## Tests

### Invalid Examples

These snippets cause lint errors.

```js
import { createEffect } from "solid-js";
createEffect(
  () => n() > 0,
  (on) => startTimer(on),
  { equals: (a, b) => a === b }
);

import { createRenderEffect } from "solid-js";
createRenderEffect(
  () => n(),
  (v) => update(v),
  { equals: false }
);

import { createTrackedEffect } from "solid-js";
createTrackedEffect(() => doWork(n()), { equals: (a, b) => a === b });

import { createEffect } from "solid-js";
const opts = { equals: (a, b) => a === b, name: "timer" };
createEffect(
  () => n() > 0,
  (on) => startTimer(on),
  opts
);

import { createEffect as effect } from "solid-js";
effect(
  () => n(),
  (v) => log(v),
  { equals: (a, b) => a === b }
);

import { createEffect } from "solid-js";
createEffect(
  () => n(),
  (v) => log(v),
  { equals: false } as any
);

import { createEffect } from "solid-js";
const opts = { equals: false } as const;
createEffect(
  () => n(),
  (v) => log(v),
  opts
);

```

### Valid Examples

These snippets don't cause lint errors.

```js
import { createEffect } from "solid-js";
createEffect(
  () => n() > 0,
  (on) => startTimer(on)
);

import { createEffect } from "solid-js";
createEffect(
  () => n() > 0,
  (on) => startTimer(on),
  { name: "timer" }
);

import { createMemo, createEffect } from "solid-js";
const positive = createMemo(() => n() > 0);
createEffect(positive, (on) => startTimer(on));

import { createMemo } from "solid-js";
createMemo(() => n(), undefined, { equals: (a, b) => a === b });

import { createTrackedEffect } from "solid-js";
createTrackedEffect(() => doWork(n()));

import { createEffect } from "solid-js";
createEffect(
  () => n() > 0,
  (on) => startTimer(on),
  { equals: (a, b) => a === b }
);

```
<!-- end-doc-gen -->
