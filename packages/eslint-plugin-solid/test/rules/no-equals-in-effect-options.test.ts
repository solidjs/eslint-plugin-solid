import { run } from "../ruleTester";
import rule from "../../src/rules/no-equals-in-effect-options";

const v2 = { settings: { solid: { version: 2 } } };

export const cases = run("no-equals-in-effect-options", rule, {
  valid: [
    {
      code: `import { createEffect } from "solid-js";
createEffect(() => n() > 0, (on) => startTimer(on));`,
      ...v2,
    },
    {
      code: `import { createEffect } from "solid-js";
createEffect(() => n() > 0, (on) => startTimer(on), { name: "timer" });`,
      ...v2,
    },
    {
      code: `import { createMemo, createEffect } from "solid-js";
const positive = createMemo(() => n() > 0);
createEffect(positive, (on) => startTimer(on));`,
      ...v2,
    },
    {
      code: `import { createMemo } from "solid-js";
createMemo(() => n(), undefined, { equals: (a, b) => a === b });`,
      ...v2,
    },
    {
      code: `import { createTrackedEffect } from "solid-js";
createTrackedEffect(() => doWork(n()));`,
      ...v2,
    },
    // Rule is Solid 2-only; without settings it stays quiet.
    `import { createEffect } from "solid-js";
createEffect(() => n() > 0, (on) => startTimer(on), { equals: (a, b) => a === b });`,
  ],
  invalid: [
    {
      code: `import { createEffect } from "solid-js";
createEffect(() => n() > 0, (on) => startTimer(on), { equals: (a, b) => a === b });`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createEffect" } }],
      ...v2,
    },
    {
      code: `import { createRenderEffect } from "solid-js";
createRenderEffect(() => n(), (v) => update(v), { equals: false });`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createRenderEffect" } }],
      ...v2,
    },
    {
      code: `import { createTrackedEffect } from "solid-js";
createTrackedEffect(() => doWork(n()), { equals: (a, b) => a === b });`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createTrackedEffect" } }],
      ...v2,
    },
    {
      code: `import { createEffect } from "solid-js";
const opts = { equals: (a, b) => a === b, name: "timer" };
createEffect(() => n() > 0, (on) => startTimer(on), opts);`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createEffect" } }],
      ...v2,
    },
    {
      code: `import { createEffect as effect } from "solid-js";
effect(() => n(), (v) => log(v), { "equals": (a, b) => a === b });`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createEffect" } }],
      ...v2,
    },
    {
      code: `import { createEffect } from "solid-js";
createEffect(() => n(), (v) => log(v), { equals: false } as any);`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createEffect" } }],
      ...v2,
    },
    {
      code: `import { createEffect } from "solid-js";
const opts = { equals: false } as const;
createEffect(() => n(), (v) => log(v), opts);`,
      errors: [{ messageId: "ignoredEquals", data: { name: "createEffect" } }],
      ...v2,
    },
  ],
});
